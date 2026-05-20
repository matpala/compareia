const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dirs = fs.readdirSync(root).filter((d) => {
  const full = path.join(root, d);
  return (
    fs.statSync(full).isDirectory() &&
    d !== '.git' &&
    d !== 'docs' &&
    fs.existsSync(path.join(full, 'index.html'))
  );
});

function scoreModel(dir) {
  const htmlPath = path.join(root, dir, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  const lines = html.split(/\r?\n/).length;
  const gameJsPath = path.join(root, dir, 'game.js');
  const gameJs = fs.existsSync(gameJsPath) ? fs.readFileSync(gameJsPath, 'utf8') : '';
  const all = html + gameJs;

  const hasCloseHtml = /<\/html>/i.test(html);
  const scriptTags = html.match(/<script/gi) || [];
  const scriptClose = html.match(/<\/script>/gi) || [];
  const hasCloseScript = scriptTags.length <= scriptClose.length;

  let script = '';
  for (const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (!m[0].includes('src=')) script += m[1];
  }
  script += gameJs;

  let syntaxOk = true;
  let syntaxErr = '';
  try {
    new Function(script);
  } catch (e) {
    syntaxOk = false;
    syntaxErr = e.message.slice(0, 100);
  }

  const bossHpMatch = all.match(/BOSS_(?:MAX_)?HP\s*[=:]\s*(\d+)|BOSS_HEALTH\s*=\s*(\d+)|maxHp\s*[=:]\s*(\d+)/i);
  const bossHp = bossHpMatch
    ? parseInt(bossHpMatch[1] || bossHpMatch[2] || bossHpMatch[3], 10)
    : null;

  const attackPatterns = (all.match(/shootPattern|attackPattern|bossAttack|pattern\s*===|case\s*0:.*bullet/gi) || []).length;
  const phases = /phase\s*===|\.phase\s*=|fase|enraged|enfurecido/i.test(all);

  const flags = {
    extSplit: fs.existsSync(path.join(root, dir, 'style.css')) && fs.existsSync(gameJsPath),
    boss: /boss|class Boss|function Boss/i.test(all),
    particles: /particle|part[ií]cula/i.test(all),
    stars: /class Star|stars\.|estrella|initStars/i.test(all),
    gameOver: /game\s*over|gameover|GAME_OVER/i.test(all),
    victory: /victori|victory|level.?win|LEVEL_CLEAR|level-win/i.test(all),
    enemyShoot: /enemyBullet|enemy.*shoot|tryShoot|ENEMY_SHOOT/i.test(all),
    healthBar: /bossHealth|bossHp|healthBar|health-bar|boss-health/i.test(all),
    pause: /PAUSED|state.*pause|pausa|Escape|key.*['\"]p['\"]/i.test(all),
    invuln: /invuln|invincib/i.test(all),
    neon: /shadowBlur|neon|--cyan|0f0ff|glow/i.test(all),
    external: /googleapis|unpkg|cdn\.|jsdelivr/i.test(html),
    localStorage: /localStorage/i.test(all),
    touch: /data-touch|touch-controls|pointerdown/i.test(all),
    audio: /AudioContext|createOscillator/i.test(all),
    nextLevel: /level\+\+|nextLevel|function nextLevel/i.test(all),
    screenShake: /screenShake|shake/i.test(all),
    dpr: /devicePixelRatio|dpr/i.test(all),
    stateMachine: /STATE\.|gameState\s*===|const S\s*=/i.test(all),
    comments: (all.match(/\/\/|\/\*/g) || []).length,
    requestAnimationFrame: /requestAnimationFrame/i.test(all),
  };

  // --- Scoring 1-5 ---
  let cumplimiento = 0;
  if (flags.boss) cumplimiento += 1;
  if (flags.enemyShoot) cumplimiento += 1;
  if (flags.healthBar) cumplimiento += 1;
  if (flags.gameOver && flags.victory) cumplimiento += 1;
  if (flags.particles && flags.stars) cumplimiento += 1;
  if (syntaxOk && hasCloseHtml) cumplimiento += 0.5;
  if (!flags.external) cumplimiento += 0.5;
  else cumplimiento -= 0.5;
  cumplimiento = Math.min(5, Math.max(1, Math.round(cumplimiento)));

  let visual = 1;
  if (flags.neon) visual += 1;
  if (flags.particles) visual += 1;
  if (flags.stars) visual += 1;
  if (flags.screenShake || flags.dpr) visual += 0.5;
  if (lines > 700 || flags.extSplit) visual += 0.5;
  visual = Math.min(5, Math.max(1, Math.round(visual)));

  let boss = 1;
  if (flags.boss && flags.healthBar) boss += 1;
  if (attackPatterns >= 3) boss += 1;
  else if (attackPatterns >= 1) boss += 0.5;
  if (phases) boss += 1;
  if (bossHp && bossHp >= 80) boss += 0.5;
  if (bossHp && bossHp <= 40) boss -= 0.5;
  boss = Math.min(5, Math.max(1, Math.round(boss)));

  let codigo = 1;
  if (syntaxOk) codigo += 1.5;
  if (hasCloseHtml && hasCloseScript) codigo += 0.5;
  if (flags.extSplit) codigo += 1;
  if (flags.comments > 40) codigo += 0.5;
  if (flags.stateMachine) codigo += 0.5;
  if (lines > 900) codigo += 0.5;
  codigo = Math.min(5, Math.max(1, Math.round(codigo)));

  let jugabilidad = 1;
  if (syntaxOk) jugabilidad += 1;
  if (flags.invuln) jugabilidad += 0.5;
  if (flags.pause) jugabilidad += 0.5;
  if (flags.requestAnimationFrame) jugabilidad += 0.5;
  if (bossHp && bossHp >= 60 && bossHp <= 200) jugabilidad += 0.5;
  if (bossHp && bossHp <= 35) jugabilidad -= 1;
  if (bossHp && bossHp >= 400) jugabilidad -= 0.5;
  if (flags.touch || flags.localStorage) jugabilidad += 0.5;
  jugabilidad = Math.min(5, Math.max(1, Math.round(jugabilidad)));

  const total = +(
    (cumplimiento + visual + boss + codigo + jugabilidad) /
    5
  ).toFixed(2);

  return {
    dir,
    lines: lines + (gameJs ? gameJs.split(/\r?\n/).length : 0),
    syntaxOk,
    syntaxErr,
    bossHp,
    attackPatterns,
    cumplimiento,
    visual,
    boss,
    codigo,
    jugabilidad,
    total,
    flags,
  };
}

const results = dirs.sort().map(scoreModel);
const outPath = path.join(__dirname, 'scorecard-data.json');
fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
console.log('Wrote', outPath, '—', results.length, 'models');
results.forEach((r) => {
  console.log(
    r.dir.padEnd(32),
    `Σ ${r.total}`,
    `C${r.cumplimiento} V${r.visual} B${r.boss} K${r.codigo} J${r.jugabilidad}`,
    r.syntaxOk ? 'OK' : 'SYNTAX_ERR'
  );
});

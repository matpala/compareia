/**
 * NEON INVADERS — Clon moderno de Space Invaders
 * Vanilla JS + Canvas 2D | Sin dependencias externas
 */

(function () {
  'use strict';

  // ==========================================================================
  // Referencias DOM
  // ==========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const levelEl = document.getElementById('level');
  const livesEl = document.getElementById('lives');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayMessage = document.getElementById('overlayMessage');
  const overlayBtn = document.getElementById('overlayBtn');

  const W = canvas.width;
  const H = canvas.height;

  // ==========================================================================
  // Constantes de juego
  // ==========================================================================
  const COLORS = {
    cyan: '#00f5ff',
    magenta: '#ff00aa',
    lime: '#39ff14',
    orange: '#ff6b00',
    yellow: '#ffe600',
    white: '#e8f0ff',
    enemy1: '#00f5ff',
    enemy2: '#ff00aa',
    enemy3: '#39ff14',
    boss: '#ff6b00',
  };

  const STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    BOSS: 'boss',
    LEVEL_WIN: 'levelWin',
    GAME_OVER: 'gameOver',
  };

  const ENEMY_ROWS = 5;
  const ENEMY_COLS = 11;
  const ENEMY_W = 36;
  const ENEMY_H = 28;
  const ENEMY_PAD_X = 12;
  const ENEMY_PAD_Y = 14;
  const ENEMY_START_Y = 80;

  // ==========================================================================
  // Estado global
  // ==========================================================================
  let gameState = STATE.MENU;
  let score = 0;
  let level = 1;
  let lives = 3;
  let frame = 0;
  let shake = 0;
  let stars = [];
  let particles = [];
  let playerBullets = [];
  let enemyBullets = [];
  let enemies = [];
  let boss = null;
  let player = null;
  let enemyDir = 1;
  let enemySpeed = 0.6;
  let enemyDrop = 18;
  let enemyShootTimer = 0;
  let animTick = 0;
  let keys = {};

  // ==========================================================================
  // Utilidades
  // ==========================================================================
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    levelEl.textContent = String(level);
    livesEl.textContent = '♥'.repeat(Math.max(0, lives)) || '—';
  }

  function showOverlay(title, message, btnText, className) {
    overlay.className = 'overlay ' + (className || '');
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlayBtn.textContent = btnText;
    overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  function isOverlayVisible() {
    return !overlay.classList.contains('hidden');
  }

  // ==========================================================================
  // Fondo estrellado
  // ==========================================================================
  function initStars(count) {
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: rand(0.2, 1.5),
        size: rand(0.5, 2.2),
        twinkle: rand(0, Math.PI * 2),
      });
    }
  }

  function drawStars() {
    for (const s of stars) {
      const alpha = 0.3 + 0.5 * Math.sin(frame * 0.05 + s.twinkle);
      ctx.fillStyle = `rgba(200, 220, 255, ${alpha * s.z})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * s.z, 0, Math.PI * 2);
      ctx.fill();
      s.y += s.z * 0.15;
      if (s.y > H) {
        s.y = 0;
        s.x = Math.random() * W;
      }
    }
  }

  // ==========================================================================
  // Sistema de partículas
  // ==========================================================================
  function spawnParticles(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const sp = rand(speed * 0.3, speed);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp,
        life: rand(20, 50),
        maxLife: 50,
        color,
        size: rand(2, 5),
      });
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  // ==========================================================================
  // Jugador
  // ==========================================================================
  function createPlayer() {
    return {
      x: W / 2 - 22,
      y: H - 70,
      w: 44,
      h: 32,
      speed: 5.5,
      cooldown: 0,
      invuln: 0,
    };
  }

  function drawPlayer(p) {
    if (p.invuln > 0 && Math.floor(frame / 6) % 2 === 0) return;

    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = COLORS.cyan;

    // Cuerpo principal (triángulo neón)
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.moveTo(cx, p.y);
    ctx.lineTo(p.x, p.y + p.h);
    ctx.lineTo(p.x + p.w, p.y + p.h);
    ctx.closePath();
    ctx.fill();

    // Cabina
    ctx.fillStyle = 'rgba(0, 245, 255, 0.4)';
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 8);
    ctx.lineTo(cx - 8, p.y + p.h - 6);
    ctx.lineTo(cx + 8, p.y + p.h - 6);
    ctx.closePath();
    ctx.fill();

    // Motores
    ctx.fillStyle = COLORS.magenta;
    ctx.fillRect(p.x + 4, p.y + p.h - 4, 10, 6);
    ctx.fillRect(p.x + p.w - 14, p.y + p.h - 4, 10, 6);

    // Propulsión si se mueve
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
      ctx.fillStyle = COLORS.orange;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(p.x + 6, p.y + p.h + 2, 6, rand(4, 12));
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
      ctx.fillStyle = COLORS.orange;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(p.x + p.w - 12, p.y + p.h + 2, 6, rand(4, 12));
    }

    ctx.restore();
  }

  function updatePlayer() {
    if (!player) return;

    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
      player.x -= player.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
      player.x += player.speed;
    }
    player.x = clamp(player.x, 10, W - player.w - 10);

    if (player.cooldown > 0) player.cooldown--;
    if (player.invuln > 0) player.invuln--;

    if ((keys[' '] || keys['Space']) && player.cooldown <= 0) {
      playerBullets.push({
        x: player.x + player.w / 2 - 2,
        y: player.y,
        w: 4,
        h: 14,
        vy: -10,
        color: COLORS.cyan,
      });
      player.cooldown = 12;
    }
  }

  // ==========================================================================
  // Balas
  // ==========================================================================
  function drawBullet(b) {
    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = b.color;
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  }

  function updateBullets() {
    for (let i = playerBullets.length - 1; i >= 0; i--) {
      const b = playerBullets[i];
      b.y += b.vy;
      if (b.y < -20) playerBullets.splice(i, 1);
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      if (b.vx) b.x += b.vx;
      b.y += b.vy || 0;
      if (b.y > H + 20 || b.x < -20 || b.x > W + 20) enemyBullets.splice(i, 1);
    }
  }

  // ==========================================================================
  // Formación de enemigos
  // ==========================================================================
  function createEnemyGrid() {
    enemies = [];
    const totalW = ENEMY_COLS * (ENEMY_W + ENEMY_PAD_X) - ENEMY_PAD_X;
    const startX = (W - totalW) / 2;

    const rowColors = [COLORS.enemy3, COLORS.enemy2, COLORS.enemy1, COLORS.enemy2, COLORS.enemy3];
    const rowPoints = [30, 20, 10, 20, 30];

    for (let row = 0; row < ENEMY_ROWS; row++) {
      for (let col = 0; col < ENEMY_COLS; col++) {
        enemies.push({
          x: startX + col * (ENEMY_W + ENEMY_PAD_X),
          y: ENEMY_START_Y + row * (ENEMY_H + ENEMY_PAD_Y),
          w: ENEMY_W,
          h: ENEMY_H,
          row,
          col,
          alive: true,
          color: rowColors[row],
          points: rowPoints[row],
          type: row < 2 ? 2 : row < 4 ? 1 : 0,
        });
      }
    }
    enemyDir = 1;
    enemySpeed = 0.5 + level * 0.05;
    enemyShootTimer = 90;
  }

  function drawEnemy(e) {
    if (!e.alive) return;

    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const wobble = Math.sin(animTick * 0.15 + e.col * 0.3) * 2;
    const frameAlt = Math.floor(animTick / 30) % 2;

    ctx.save();
    ctx.translate(cx, cy + wobble);
    ctx.shadowBlur = 16;
    ctx.shadowColor = e.color;
    ctx.fillStyle = e.color;
    ctx.strokeStyle = e.color;
    ctx.lineWidth = 2;

    // Tres diseños según tipo (estilo invader clásico modernizado)
    if (e.type === 2) {
      // Grande — "crab"
      const s = 1.1;
      ctx.scale(s, s);
      if (frameAlt) {
        ctx.fillRect(-14, -6, 28, 12);
        ctx.fillRect(-18, 2, 8, 8);
        ctx.fillRect(10, 2, 8, 8);
        ctx.fillRect(-6, -12, 4, 6);
        ctx.fillRect(2, -12, 4, 6);
      } else {
        ctx.fillRect(-12, -8, 24, 14);
        ctx.fillRect(-20, 0, 6, 10);
        ctx.fillRect(14, 0, 6, 10);
      }
    } else if (e.type === 1) {
      // Mediano — "squid"
      ctx.fillRect(-12, -8, 24, 10);
      ctx.fillRect(-8, 0, 16, 8);
      if (frameAlt) {
        ctx.fillRect(-14, 6, 6, 6);
        ctx.fillRect(8, 6, 6, 6);
      } else {
        ctx.fillRect(-10, 8, 4, 4);
        ctx.fillRect(6, 8, 4, 4);
      }
    } else {
      // Pequeño — "octopus"
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-12, 4, 6, 8);
      ctx.fillRect(6, 4, 6, 8);
      if (frameAlt) {
        ctx.fillRect(-4, -14, 8, 6);
      }
    }

    ctx.restore();
  }

  function updateEnemies() {
    const alive = enemies.filter((e) => e.alive);
    if (alive.length === 0) {
      startBossPhase();
      return;
    }

    let minX = W;
    let maxX = 0;
    for (const e of alive) {
      if (e.x < minX) minX = e.x;
      if (e.x + e.w > maxX) maxX = e.x + e.w;
    }

    let hitEdge = false;
    if (maxX >= W - 30 && enemyDir > 0) hitEdge = true;
    if (minX <= 30 && enemyDir < 0) hitEdge = true;

    if (hitEdge) {
      enemyDir *= -1;
      for (const e of alive) {
        e.y += enemyDrop;
        if (e.y + e.h >= player.y - 10) {
          triggerGameOver('¡Los invasores han aterrizado!');
          return;
        }
      }
      enemySpeed += 0.08;
    } else {
      for (const e of alive) {
        e.x += enemyDir * enemySpeed;
      }
    }

    // Disparos enemigos
    enemyShootTimer--;
    if (enemyShootTimer <= 0 && alive.length > 0) {
      const shooter = alive[Math.floor(Math.random() * alive.length)];
      enemyBullets.push({
        x: shooter.x + shooter.w / 2 - 3,
        y: shooter.y + shooter.h,
        w: 6,
        h: 12,
        vy: 4 + Math.random() * 2,
        color: shooter.color,
      });
      enemyShootTimer = Math.max(25, 90 - alive.length * 2);
    }
  }

  // ==========================================================================
  // Boss — Nivel 1
  // ==========================================================================
  function createBoss() {
    return {
      x: W / 2 - 70,
      y: 60,
      w: 140,
      h: 90,
      hp: 120,
      maxHp: 120,
      phase: 0,
      moveDir: 1,
      moveSpeed: 1.8,
      attackTimer: 0,
      pattern: 0,
      invulnFlash: 0,
    };
  }

  function startBossPhase() {
    gameState = STATE.BOSS;
    boss = createBoss();
    enemyBullets = [];
    showOverlay(
      '¡JEFE DETECTADO!',
      'Destruye el núcleo alienígena. Esquiva sus ráfagas.',
      '¡A LA BATALLA!',
      ''
    );
    overlayBtn.onclick = () => {
      hideOverlay();
    };
  }

  function drawBoss(b) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const pulse = 1 + Math.sin(frame * 0.08) * 0.05;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Aura
    ctx.shadowBlur = 40;
    ctx.shadowColor = COLORS.boss;

    // Cuerpo principal
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 70);
    grad.addColorStop(0, COLORS.orange);
    grad.addColorStop(0.5, COLORS.magenta);
    grad.addColorStop(1, 'rgba(80, 0, 60, 0.3)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 65, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ojos / núcleos
    ctx.fillStyle = COLORS.yellow;
    ctx.shadowColor = COLORS.yellow;
    ctx.beginPath();
    ctx.arc(-22, -8, 12, 0, Math.PI * 2);
    ctx.arc(22, -8, 12, 0, Math.PI * 2);
    ctx.fill();

    // Brazos mecánicos animados
    const armSwing = Math.sin(frame * 0.1) * 15;
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-50, 10);
    ctx.lineTo(-90 + armSwing, 35);
    ctx.moveTo(50, 10);
    ctx.lineTo(90 - armSwing, 35);
    ctx.stroke();

    // Daño flash
    if (b.invulnFlash > 0) {
      ctx.globalAlpha = 0.5 + Math.random() * 0.3;
      ctx.fillStyle = '#fff';
      ctx.fillRect(-70, -45, 140, 90);
    }

    ctx.restore();

    // Barra de vida
    drawBossHealthBar(b);
  }

  function drawBossHealthBar(b) {
    const barW = 280;
    const barH = 12;
    const x = (W - barW) / 2;
    const y = 24;
    const ratio = b.hp / b.maxHp;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x - 2, y - 2, barW + 4, barH + 4);

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x, y, barW, barH);

    const grad = ctx.createLinearGradient(x, 0, x + barW, 0);
    grad.addColorStop(0, COLORS.magenta);
    grad.addColorStop(0.5, COLORS.orange);
    grad.addColorStop(1, COLORS.lime);
    ctx.fillStyle = grad;
    ctx.shadowBlur = 10;
    ctx.shadowColor = COLORS.orange;
    ctx.fillRect(x, y, barW * ratio, barH);

    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`JEFE — ${Math.ceil(b.hp)} / ${b.maxHp}`, W / 2, y + barH + 14);
    ctx.restore();
  }

  function updateBoss() {
    if (!boss) return;

    boss.x += boss.moveDir * boss.moveSpeed;
    if (boss.x <= 40 || boss.x + boss.w >= W - 40) {
      boss.moveDir *= -1;
    }

    boss.attackTimer--;
    if (boss.invulnFlash > 0) boss.invulnFlash--;

    if (boss.attackTimer <= 0) {
      bossAttack();
      boss.attackTimer = Math.max(35, 80 - boss.phase * 8);
      boss.pattern = (boss.pattern + 1) % 4;
    }

    // Fases según vida
    const hpRatio = boss.hp / boss.maxHp;
    if (hpRatio < 0.66) boss.phase = 1;
    if (hpRatio < 0.33) boss.phase = 2;
    boss.moveSpeed = 1.8 + boss.phase * 0.6;
  }

  /** Ataques del jefe según patrón y fase */
  function bossAttack() {
    const cx = boss.x + boss.w / 2;
    const cy = boss.y + boss.h;

    switch (boss.pattern) {
      case 0:
        // Ráfaga triple descendente
        for (let i = -1; i <= 1; i++) {
          enemyBullets.push({
            x: cx + i * 20 - 3,
            y: cy,
            w: 6,
            h: 10,
            vy: 5 + boss.phase,
            vx: i * 0.8,
            color: COLORS.orange,
          });
        }
        break;

      case 1:
        // Abanico de 7 proyectiles
        for (let i = -3; i <= 3; i++) {
          const angle = Math.PI / 2 + i * 0.12;
          const speed = 4.5 + boss.phase * 0.5;
          enemyBullets.push({
            x: cx,
            y: cy,
            w: 8,
            h: 8,
            vx: Math.cos(angle) * speed * 0.5,
            vy: Math.sin(angle) * speed,
            color: COLORS.magenta,
          });
        }
        break;

      case 2:
        // Ráfaga rápida horizontal (fase 2: más densidad)
        const count = 3 + boss.phase * 2;
        for (let i = 0; i < count; i++) {
          enemyBullets.push({
            x: boss.x + (boss.w / (count + 1)) * (i + 1),
            y: cy + i * 8,
            w: 5,
            h: 14,
            vy: 6 + boss.phase * 0.5,
            color: COLORS.yellow,
          });
        }
        break;

      case 3:
        // Espiral / aimed at player
        if (player) {
          const px = player.x + player.w / 2;
          const py = player.y;
          const dx = px - cx;
          const dy = py - cy;
          const len = Math.hypot(dx, dy) || 1;
          const speed = 5;
          enemyBullets.push({
            x: cx,
            y: cy,
            w: 10,
            h: 10,
            vx: (dx / len) * speed,
            vy: (dy / len) * speed,
            color: COLORS.cyan,
          });
        }
        // Proyectiles orbitales en fase alta
        if (boss.phase >= 2) {
          for (let a = 0; a < 8; a++) {
            const ang = (frame * 0.05 + a * (Math.PI / 4));
            enemyBullets.push({
              x: cx + Math.cos(ang) * 30,
              y: cy + Math.sin(ang) * 20,
              w: 6,
              h: 6,
              vx: Math.cos(ang) * 3,
              vy: Math.sin(ang) * 3 + 2,
              color: COLORS.lime,
            });
          }
        }
        break;
    }
  }

  // ==========================================================================
  // Colisiones
  // ==========================================================================
  function checkCollisions() {
    if (!player || player.invuln > 0) return;

    // Balas jugador vs enemigos
    if (gameState === STATE.PLAYING) {
      for (let i = playerBullets.length - 1; i >= 0; i--) {
        const b = playerBullets[i];
        for (const e of enemies) {
          if (!e.alive) continue;
          if (rectsOverlap(b, e)) {
            e.alive = false;
            score += e.points;
            spawnParticles(e.x + e.w / 2, e.y + e.h / 2, e.color, 18, 5);
            playerBullets.splice(i, 1);
            shake = 4;
            updateHud();
            break;
          }
        }
      }
    }

    // Balas jugador vs boss
    if (gameState === STATE.BOSS && boss) {
      for (let i = playerBullets.length - 1; i >= 0; i--) {
        const b = playerBullets[i];
        if (rectsOverlap(b, boss)) {
          boss.hp -= 8;
          boss.invulnFlash = 4;
          spawnParticles(b.x, b.y, COLORS.orange, 8, 4);
          playerBullets.splice(i, 1);
          score += 15;
          updateHud();
          shake = 6;

          if (boss.hp <= 0) {
            spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, COLORS.boss, 60, 8);
            shake = 20;
            triggerLevelWin();
          }
        }
      }
    }

    // Balas enemigas vs jugador
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      if (rectsOverlap(b, player)) {
        enemyBullets.splice(i, 1);
        damagePlayer();
        break;
      }
    }
  }

  function damagePlayer() {
    if (player.invuln > 0) return;

    lives--;
    player.invuln = 120;
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, COLORS.magenta, 25, 6);
    shake = 12;
    updateHud();

    if (lives <= 0) {
      triggerGameOver('Tu nave ha sido destruida.');
    }
  }

  // ==========================================================================
  // Flujo de juego / estados
  // ==========================================================================
  function startGame() {
    score = 0;
    level = 1;
    lives = 3;
    gameState = STATE.PLAYING;
    player = createPlayer();
    playerBullets = [];
    enemyBullets = [];
    particles = [];
    boss = null;
    createEnemyGrid();
    updateHud();
    hideOverlay();
  }

  function triggerGameOver(reason) {
    gameState = STATE.GAME_OVER;
    showOverlay(
      'GAME OVER',
      `${reason}\nPuntuación final: ${score}`,
      'REINTENTAR',
      'gameover'
    );
    overlayBtn.onclick = startGame;
  }

  function triggerLevelWin() {
    gameState = STATE.LEVEL_WIN;
    score += 500;
    updateHud();
    showOverlay(
      '¡NIVEL COMPLETADO!',
      `¡Derrotaste al jefe!\nPuntuación: ${score}\nBonus de victoria: +500`,
      'JUGAR DE NUEVO',
      'victory'
    );
    overlayBtn.onclick = startGame;
  }

  // ==========================================================================
  // Renderizado principal
  // ==========================================================================
  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0a0a20');
    grad.addColorStop(0.5, '#050510');
    grad.addColorStop(1, '#020208');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Nebulosa sutil
    const ng = ctx.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.3, H * 0.2, 200);
    ng.addColorStop(0, 'rgba(0, 80, 120, 0.08)');
    ng.addColorStop(1, 'transparent');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);

    const ng2 = ctx.createRadialGradient(W * 0.8, H * 0.7, 0, W * 0.8, H * 0.7, 180);
    ng2.addColorStop(0, 'rgba(120, 0, 80, 0.06)');
    ng2.addColorStop(1, 'transparent');
    ctx.fillStyle = ng2;
    ctx.fillRect(0, 0, W, H);
  }

  function drawScanlines() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 2);
    }
  }

  function render() {
    ctx.save();
    if (shake > 0) {
      ctx.translate(rand(-shake, shake), rand(-shake, shake));
      shake *= 0.85;
      if (shake < 0.5) shake = 0;
    }

    drawBackground();
    drawStars();

    if (gameState === STATE.PLAYING || gameState === STATE.BOSS) {
      for (const e of enemies) drawEnemy(e);
      if (boss) drawBoss(boss);
      if (player) drawPlayer(player);

      for (const b of playerBullets) drawBullet(b);
      for (const b of enemyBullets) drawBullet(b);
    }

    updateParticles();
    drawParticles();
    drawScanlines();

    ctx.restore();

    // Indicador de pausa
    if (gameState === STATE.PAUSED) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = COLORS.cyan;
      ctx.font = 'bold 32px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 20;
      ctx.shadowColor = COLORS.cyan;
      ctx.fillText('PAUSA', W / 2, H / 2);
      ctx.shadowBlur = 0;
    }
  }

  // ==========================================================================
  // Bucle principal
  // ==========================================================================
  function update() {
    // Pausar lógica si hay diálogo encima (p. ej. aviso del jefe)
    if (isOverlayVisible() && gameState !== STATE.MENU) return;

    if (gameState === STATE.PLAYING) {
      updatePlayer();
      updateEnemies();
      updateBullets();
      checkCollisions();
      animTick++;
    } else if (gameState === STATE.BOSS) {
      updatePlayer();
      updateBoss();
      updateBullets();
      checkCollisions();
      animTick++;
    }
    frame++;
  }

  function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
  }

  // ==========================================================================
  // Entrada de teclado
  // ==========================================================================
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'p' || e.key === 'P') {
      if (gameState === STATE.PLAYING) gameState = STATE.PAUSED;
      else if (gameState === STATE.PAUSED) gameState = STATE.PLAYING;
      else if (gameState === STATE.BOSS) gameState = STATE.PAUSED;
    }
    if (e.key === ' ' && gameState === STATE.MENU) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
  });

  overlayBtn.addEventListener('click', () => {
    if (gameState === STATE.MENU) startGame();
  });

  // ==========================================================================
  // Inicialización
  // ==========================================================================
  initStars(120);
  player = createPlayer();
  createEnemyGrid();
  updateHud();

  showOverlay(
    'NEON INVADERS',
    'Defiende la Tierra. Destruye la formación y derrota al jefe del nivel.',
    'JUGAR',
    ''
  );
  gameState = STATE.MENU;

  gameLoop();
})();

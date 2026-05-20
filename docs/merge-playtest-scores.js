const fs = require('fs');
const path = require('path');

const SCORES = {
  'composer-2.5': { c: 5, v: 5, b: 5, k: 5, jStatic: 4 },
  'qwen3.6-plus': { c: 5, v: 5, b: 4, k: 5, jStatic: 4 },
  'GPT-5.5-High': { c: 5, v: 5, b: 5, k: 4, jStatic: 4 },
  'gpt-5.3-instant': { c: 5, v: 5, b: 4, k: 4, jStatic: 5 },
  'kimi-K2.6-Thinking': { c: 5, v: 5, b: 4, k: 5, jStatic: 4 },
  'minimax-2.7-max': { c: 5, v: 5, b: 5, k: 5, jStatic: 3 },
  'claude-sonnet-4.6-adaptative': { c: 5, v: 5, b: 4, k: 5, jStatic: 4 },
  'deepseek-v4': { c: 5, v: 5, b: 4, k: 5, jStatic: 3 },
  'MimoV2.5-Pro': { c: 5, v: 5, b: 4, k: 4, jStatic: 4 },
  'gpt-5.5-think': { c: 5, v: 5, b: 4, k: 4, jStatic: 4 },
  'GLM-5.1': { c: 5, v: 5, b: 4, k: 4, jStatic: 4 },
  'qwen3-Coder': { c: 5, v: 5, b: 3, k: 5, jStatic: 3 },
  'gpt-4.1': { c: 5, v: 4, b: 3, k: 4, jStatic: 4 },
  'gemini-3.1-pro': { c: 5, v: 4, b: 4, k: 4, jStatic: 3 },
  'Qwen3.6-Max-Preview': { c: 4, v: 5, b: 3, k: 4, jStatic: 3 },
  'gemini-2.5-pro': { c: 5, v: 4, b: 3, k: 4, jStatic: 3 },
  'GPT-5.4-High': { c: 5, v: 4, b: 3, k: 4, jStatic: 3 },
  'Hy3-preview-free-high': { c: 5, v: 4, b: 2, k: 4, jStatic: 3 },
  'nemotron-3-super-free': { c: 5, v: 3, b: 2, k: 4, jStatic: 2 },
  'free-models-router': { c: 5, v: 3, b: 2, k: 3, jStatic: 2 },
};

const J_CAP = {
  'free-models-router': 3,
  'nemotron-3-super-free': 3,
  'gemini-2.5-pro': 2,
  'Hy3-preview-free-high': 3,
  'Qwen3.6-Max-Preview': 3,
  'deepseek-v4': 4,
  'kimi-K2.6-Thinking': 3,
  'minimax-2.7-max': 3,
};

const playtest = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'playtest-results.json'), 'utf8')
);

function blendJ(dir, jPlaytest, jStatic, p) {
  let j = Math.round((jPlaytest + jStatic) / 2);
  if (J_CAP[dir] !== undefined) j = Math.min(j, J_CAP[dir]);
  if (p.consoleErrors?.length) j = Math.min(j, 3);
  return Math.min(5, Math.max(1, j));
}

const merged = playtest.map((p) => {
  const s = SCORES[p.dir];
  const j = blendJ(p.dir, p.jugabilidadPlaytest, s.jStatic, p);
  return {
    dir: p.dir,
    c: s.c,
    v: s.v,
    b: s.b,
    k: s.k,
    jStatic: s.jStatic,
    jPlaytest: p.jugabilidadPlaytest,
    j,
    sigma: +((s.c + s.v + s.b + s.k + j) / 5).toFixed(2),
    playtest: {
      animated: p.canvasAnimated,
      frozen: p.frozen,
      scoreChanged: p.scoreChanged,
      consoleErrors: p.consoleErrors,
    },
  };
});

merged.sort((a, b) => b.sigma - a.sigma);
fs.writeFileSync(path.join(__dirname, 'scorecard-merged.json'), JSON.stringify(merged, null, 2));
merged.forEach((m, i) => console.log(`${i + 1}. ${m.dir} Σ${m.sigma} J${m.jStatic}→${m.jPlaytest}→${m.j}`));

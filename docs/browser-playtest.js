/**
 * Playtest automatizado (~90s por modelo) con Playwright.
 * Afinar columna Jugabilidad del scorecard.
 *
 * Uso: node docs/browser-playtest.js
 * Requiere: npm install playwright (en docs/ o raíz)
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'playtest-results.json');
const DURATION_MS = 90000; // ~1.5 min por modelo (proxy de partida corta)
const TICK_MS = 400;

function getModelDirs() {
  return fs
    .readdirSync(ROOT)
    .filter((d) => {
      const full = path.join(ROOT, d);
      return (
        fs.statSync(full).isDirectory() &&
        d !== '.git' &&
        d !== 'docs' &&
        d !== 'node_modules' &&
        fs.existsSync(path.join(full, 'index.html'))
      );
    })
    .sort();
}

function startServer() {
  const mime = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split('?')[0]);
      if (urlPath === '/') urlPath = '/README.md';
      const filePath = path.join(ROOT, urlPath.replace(/^\//, ''));
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({ server, port, base: `http://127.0.0.1:${port}` });
    });
  });
}

function scoreJugabilidad(r) {
  let j = 1;
  if (r.loadOk) j += 1;
  if (r.consoleErrors.length === 0) j += 1;
  else if (r.consoleErrors.length <= 2) j += 0.5;
  if (r.canvasFound) j += 0.5;
  if (r.canvasAnimated) j += 1;
  if (r.startTriggered) j += 0.5;
  if (r.inputResponsive) j += 0.5;
  if (r.scoreChanged) j += 0.5;
  if (r.errors.length === 0) j += 0.5;
  if (r.frozen) j -= 2;
  if (!r.loadOk) j = 1;
  return Math.min(5, Math.max(1, Math.round(j)));
}

async function playtestModel(page, base, dir) {
  const url = `${base}/${dir}/index.html`;
  const result = {
    dir,
    url,
    loadOk: false,
    canvasFound: false,
    canvasAnimated: false,
    startTriggered: false,
    inputResponsive: false,
    scoreChanged: false,
    frozen: false,
    consoleErrors: [],
    errors: [],
    durationMs: DURATION_MS,
  };

  page.removeAllListeners('pageerror');
  page.removeAllListeners('console');

  page.on('pageerror', (e) => result.consoleErrors.push(String(e.message).slice(0, 200)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') result.consoleErrors.push(msg.text().slice(0, 200));
  });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    result.loadOk = true;

    const canvas = page.locator('canvas').first();
    result.canvasFound = (await canvas.count()) > 0;
    if (!result.canvasFound) {
      result.errors.push('Sin canvas');
      return result;
    }

    await canvas.waitFor({ state: 'visible', timeout: 5000 });

    const startTexts = [/jugar/i, /play/i, /start/i, /iniciar/i, /comenzar/i, /empezar/i, /batalla/i];
    for (const re of startTexts) {
      const btn = page.getByRole('button', { name: re });
      if ((await btn.count()) > 0) {
        try {
          await btn.first().click({ timeout: 800 });
          result.startTriggered = true;
          break;
        } catch (_) {}
      }
    }

    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    result.startTriggered = true;

    const hashCanvas = async () => {
      return canvas.evaluate((el) => {
        const c = el;
        const ctx = c.getContext('2d');
        if (!ctx || c.width < 4 || c.height < 4) return 'empty';
        const w = Math.min(32, c.width);
        const h = Math.min(32, c.height);
        const d = ctx.getImageData(0, 0, w, h).data;
        let s = 0;
        for (let i = 0; i < d.length; i += 16) s = (s + d[i] + d[i + 1] + d[i + 2]) | 0;
        return `${w}x${h}:${s}`;
      });
    };

    const readScore = async () => {
      return page.evaluate(() => {
        const ids = ['score', 'scoreDisplay', 'score-value', 'scoreVal'];
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && /\d/.test(el.textContent)) return parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
        }
        const spans = document.querySelectorAll('[class*="score"], .hud-value, .hud span');
        for (const el of spans) {
          const m = el.textContent.match(/\d+/);
          if (m) return parseInt(m[0], 10);
        }
        return null;
      });
    };

    const h0 = await hashCanvas();
    const score0 = await readScore();
    let hPrev = h0;
    let stagnant = 0;
    let changes = 0;
    const ticks = Math.floor(DURATION_MS / TICK_MS);

    for (let i = 0; i < ticks; i++) {
      if (i % 4 === 0) await page.keyboard.down('ArrowLeft');
      else if (i % 4 === 1) await page.keyboard.down('ArrowRight');
      else if (i % 4 === 2) {
        await page.keyboard.down('ArrowRight');
        await page.keyboard.press('Space');
      } else {
        await page.keyboard.press('Space');
      }
      await page.waitForTimeout(TICK_MS / 2);
      await page.keyboard.up('ArrowLeft').catch(() => {});
      await page.keyboard.up('ArrowRight').catch(() => {});
      await page.waitForTimeout(TICK_MS / 2);

      const h = await hashCanvas();
      if (h !== hPrev) {
        changes++;
        hPrev = h;
        stagnant = 0;
      } else {
        stagnant++;
      }
    }

    const h1 = await hashCanvas();
    const score1 = await readScore();

    result.canvasAnimated = h0 !== h1 && changes >= 3;
    result.frozen = stagnant > ticks * 0.85;
    result.inputResponsive = changes >= 8;
    result.scoreChanged =
      score0 !== null && score1 !== null ? score1 !== score0 : changes >= 15;
  } catch (e) {
    result.errors.push(String(e.message).slice(0, 300));
    result.loadOk = false;
  }

  result.jugabilidadPlaytest = scoreJugabilidad(result);
  return result;
}

async function main() {
  let playwright;
  try {
    playwright = require('playwright');
  } catch {
    console.error('Instala Playwright: npm install playwright && npx playwright install chromium');
    process.exit(1);
  }

  const dirs = getModelDirs();
  const { server, port, base } = await startServer();
  console.log(`Servidor en ${base} — ${dirs.length} modelos, ~${DURATION_MS / 1000}s c/u\n`);

  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 960, height: 720 },
    locale: 'es-ES',
  });
  const page = await context.newPage();

  const results = [];
  for (let i = 0; i < dirs.length; i++) {
    const dir = dirs[i];
    process.stdout.write(`[${i + 1}/${dirs.length}] ${dir} ... `);
    const r = await playtestModel(page, base, dir);
    results.push(r);
    console.log(
      `J=${r.jugabilidadPlaytest}`,
      r.loadOk ? 'load OK' : 'LOAD FAIL',
      r.canvasAnimated ? 'anim' : 'static',
      r.consoleErrors.length ? `err:${r.consoleErrors.length}` : ''
    );
  }

  await browser.close();
  server.close();

  fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
  console.log(`\nGuardado: ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

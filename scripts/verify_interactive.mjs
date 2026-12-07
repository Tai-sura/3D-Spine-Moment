import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const puppeteer = require('C:\\Users\\surat\\AppData\\Roaming\\npm\\node_modules\\hyperframes\\node_modules\\puppeteer-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const chromePath =
  'C:\\Users\\surat\\.cache\\hyperframes\\chrome\\chrome-headless-shell\\win64-158.0.8127.88\\chrome-headless-shell-win64\\chrome-headless-shell.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(rootDir, rel);
  if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/index.html?capture=1`;

let browser;
try {
  browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const reqUrl = req.url();
    if (reqUrl.startsWith(`http://127.0.0.1:${port}/`) || reqUrl.startsWith('data:')) {
      req.continue();
    } else {
      req.abort();
    }
  });

  const consoleErrors = [];
  const pageErrors = [];
  const failedLocal = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('fonts.googleapis') && !txt.includes('net::ERR_FAILED')) consoleErrors.push(txt);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.url().startsWith(`http://127.0.0.1:${port}/`) && res.status() >= 400) {
      failedLocal.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
  await page.waitForFunction(() => window.__interactiveReady === true, { timeout: 45000 });
  await new Promise((r) => setTimeout(r, 450));

  // 1. WebGL rendered pixels check
  const webglCheck = await page.evaluate(() => {
    const c = document.getElementById('canvas3d');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const px = new Uint8Array(4);
    gl.readPixels(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return { w: c.width, h: c.height, centerRGBA: Array.from(px) };
  });

  // 2. Verify Q32 exact math defaults
  const q32 = await page.evaluate(() => ({
    f: document.getElementById('valF').textContent,
    ralong: document.getElementById('valRalong').textContent,
    ratio: document.getElementById('valRatio').textContent,
    eqA: document.getElementById('liveEqA').textContent,
    phys: window.__spineDebug.getState().lastPhysics,
  }));

  await new Promise((r) => setTimeout(r, 250));
  await page.screenshot({ path: path.join(rootDir, 'renders', 'qc_interactive_desktop_zh.png') });

  // 3. Test Upright Fig y preset -> 500 N (1.0x), then Guess R preset, then restore Q32
  await page.click('[data-preset="upright"]');
  const upright = await page.evaluate(() => ({
    f: document.getElementById('valF').textContent,
    ralong: document.getElementById('valRalong').textContent,
    ratio: document.getElementById('valRatio').textContent,
  }));
  await page.click('[data-preset="guessR"]');
  const rHidden = await page.evaluate(() => window.__spineDebug.getState().showR);
  await page.click('[data-preset="q32"]');

  // 4. Switch to EN + Tab 2 (2D Fig x), capture & test localStorage persistence across reload
  await page.click('#btnLangEn');
  await page.click('[data-tab="diagram"]');
  await new Promise((r) => setTimeout(r, 300));
  const enState = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    tabDiagram: document.getElementById('tab-diagram').textContent,
  }));
  await page.screenshot({ path: path.join(rootDir, 'renders', 'qc_interactive_desktop_en.png') });

  await page.reload({ waitUntil: 'networkidle0', timeout: 45000 });
  await page.waitForFunction(() => window.__interactiveReady === true, { timeout: 45000 });
  const reloadedLang = await page.evaluate(() => document.documentElement.lang);

  // 5. Quiz Q1 -> Q5 -> Finish -> Summary card
  await page.click('[data-tab="quiz"]');
  for (let i = 0; i < 4; i++) await page.click('#btnQuizNext');
  const finishBtn = await page.$eval('#btnQuizNext', (el) => el.textContent);
  await page.click('#btnQuizNext');
  const summaryVisible = await page.evaluate(() => !document.getElementById('quizSummary').classList.contains('hidden'));

  // 6. Mobile screenshot check
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.click('#btnLangZh');
  await page.click('[data-tab="controls"]');
  await new Promise((r) => setTimeout(r, 300));
  await page.screenshot({ path: path.join(rootDir, 'renders', 'qc_interactive_mobile_zh.png') });

  const assertions = {
    q32ExactValues:
      q32.f === '3290 N' &&
      q32.ralong === '3240 N' &&
      q32.ratio === '6.5×' &&
      q32.phys.Ry > 0 &&
      q32.phys.Rx > 0 &&
      q32.eqA.includes('右上方'),
    uprightSafe: upright.f === '0 N' && upright.ralong === '500 N' && upright.ratio === '1.0×',
    hideRWorks: rHidden === false,
    i18nPersists: enState.lang === 'en' && enState.tabDiagram.includes('Fig x') && reloadedLang === 'en',
    quizSummaryWorks: finishBtn.includes('Finish') && summaryVisible === true,
  };

  const ok =
    consoleErrors.length === 0 &&
    pageErrors.length === 0 &&
    failedLocal.length === 0 &&
    webglCheck.centerRGBA.some((v) => v > 0) &&
    Object.values(assertions).every(Boolean);

  console.log(JSON.stringify({ ok, consoleErrors, pageErrors, failedLocal, webglCheck, assertions, q32Samples: { f: q32.f, ralong: q32.ralong, ratio: q32.ratio }, upright }, null, 2));
  if (!ok) process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.close();
}

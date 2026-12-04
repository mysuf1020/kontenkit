#!/usr/bin/env node
// Calibration sheet for image backgrounds (bg.json): draws each background exactly as the engine
// frames it (1080x1920, cover-fit, bottom-aligned) with the horizon line and grey "1.70 m adult"
// silhouettes at several foot lines (one figure per line, spread left to right), sized with the same formula the engine uses for puppets.
// Compare the silhouettes with the doors, tables and chairs next to their feet, then adjust
// `person` / `horizon` in bg.json and run again.
//
//   node bg-calib.mjs <background-folder> [name ...] [--y 1200,1350,1550] [--out <folder>]
//
// Writes <out>/<name>.calib.png (default out: <background-folder>/_calib). Backgrounds without a
// bg.json entry use horizon 1000 / person 560 and are reported.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

function findChrome() {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('Chrome/Edge not found. Set CHROME_PATH.');
  return hit;
}

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; };
const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const dir = positional[0];
if (!dir || !fs.existsSync(dir)) { console.error('Usage: node bg-calib.mjs <background-folder> [name ...] [--y 1200,1350,1550] [--out <folder>]'); process.exit(1); }
const ys = (opt('y') || '1200,1350,1550').split(',').map(Number);
const out = opt('out') || path.join(dir, '_calib');
const scaleFile = path.join(dir, 'bg.json');
const scales = fs.existsSync(scaleFile) ? JSON.parse(fs.readFileSync(scaleFile, 'utf8')) : {};
const IMG = /\.(png|jpe?g|webp)$/i;
const all = fs.readdirSync(dir).filter((f) => IMG.test(f));
const wanted = positional.slice(1);
const files = wanted.length ? all.filter((f) => wanted.includes(f.replace(IMG, ''))) : all;
if (!files.length) { console.error('No background images found in ' + dir); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
try {
  const page = await browser.newPage();
  for (const f of files) {
    const name = f.replace(IMG, '');
    const sc = scales[name] || { horizon: 1000, person: 560 };
    if (!scales[name]) console.warn(`${name}: no entry in bg.json, using horizon 1000 / person 560`);
    const mime = /\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
    const src = `data:${mime};base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}`;
    const url = await page.evaluate(async (src, sc, ys, name) => {
      const LW = 1080, LH = 1920, GY = 1350;
      const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const c = document.createElement('canvas'); c.width = LW; c.height = LH;
      const x = c.getContext('2d');
      const s = Math.max(LW / im.width, LH / im.height);
      x.drawImage(im, (LW - im.width * s) / 2, LH - im.height * s, im.width * s, im.height * s);
      const label = (t, px, py, col = '#fff') => { x.font = 'bold 30px sans-serif'; x.lineWidth = 6; x.strokeStyle = '#000'; x.strokeText(t, px, py); x.fillStyle = col; x.fillText(t, px, py); };
      // horizon
      x.setLineDash([18, 12]); x.lineWidth = 4; x.strokeStyle = '#00e5ff';
      x.beginPath(); x.moveTo(0, sc.horizon); x.lineTo(LW, sc.horizon); x.stroke(); x.setLineDash([]);
      label(`horizon ${sc.horizon}`, 16, sc.horizon - 12, '#00e5ff');
      // a simple standing adult, h px tall, feet at (cx, fy)
      const person = (cx, fy, h) => {
        const hw = h * 0.11, head = h * 0.065;
        x.fillStyle = 'rgba(40,40,40,0.72)'; x.strokeStyle = '#fff'; x.lineWidth = 2;
        x.beginPath(); x.arc(cx, fy - h + head, head, 0, 7); x.fill(); x.stroke();
        x.beginPath();
        x.moveTo(cx - hw, fy - h + head * 2.3); x.lineTo(cx + hw, fy - h + head * 2.3);
        x.lineTo(cx + hw * 0.8, fy - h * 0.47); x.lineTo(cx + hw * 0.55, fy); x.lineTo(cx + hw * 0.1, fy);
        x.lineTo(cx, fy - h * 0.42); x.lineTo(cx - hw * 0.1, fy); x.lineTo(cx - hw * 0.55, fy);
        x.lineTo(cx - hw * 0.8, fy - h * 0.47); x.closePath(); x.fill(); x.stroke();
      };
      const cols = ['#ffd400', '#ff5ad1', '#7dff5a', '#ff8c3a'];
      ys.forEach((fy, i) => {
        const h = Math.max(0, sc.person * (fy - sc.horizon) / (GY - sc.horizon));
        const col = cols[i % cols.length];
        x.lineWidth = 3; x.strokeStyle = col; x.beginPath(); x.moveTo(0, fy); x.lineTo(LW, fy); x.stroke();
        const fx = (ys.length === 1 ? 0.5 : 0.18 + 0.64 * i / (ys.length - 1)) * LW;
        if (h > 4) person(fx, fy, h);
        // 2.1 m door height and 0.75 m table height guides at the figure
        const door = h * 2.1 / 1.7, table = h * 0.75 / 1.7;
        x.lineWidth = 3; x.strokeStyle = col;
        x.beginPath(); x.moveTo(fx - h * 0.3, fy - door); x.lineTo(fx + h * 0.3, fy - door); x.stroke();
        x.beginPath(); x.moveTo(fx - h * 0.3, fy - table); x.lineTo(fx + h * 0.3, fy - table); x.stroke();
        label(`y ${fy}: 1,70 m = ${Math.round(h)} px`, 16, fy + 36, col);
      });
      label(`${name}  person ${sc.person}`, 16, 60);
      label('garis pendek: pintu 2,1 m / meja 0,75 m', 16, 104);
      return c.toDataURL('image/png');
    }, src, sc, ys, name);
    const file = path.join(out, name + '.calib.png');
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`${file}  horizon ${sc.horizon}, person ${sc.person}`);
  }
} finally {
  await browser.close();
}

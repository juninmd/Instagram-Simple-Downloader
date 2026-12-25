// Regenerates docs/readme/*.png: `node tests/readme-shots.js` (CHROMIUM_PATH picks another browser).
// The pages are local fixtures with drawn pictures and made-up names. No request leaves the machine,
// but the buttons are injected by the real content scripts, in the order manifest.json declares.
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const ROOT = path.join(__dirname, '..');
const SCRIPTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf-8')).content_scripts[0].js;
const SKIES = [['#f79d65', '#6b4e9b', '#3b2f5e'], ['#8ecae6', '#219ebc', '#1b4965'], ['#ffafcc', '#9d4edd', '#3c096c']];
const CDN = 'https://scontent.cdninstagram.com/';

const picture = ([top, bottom, hills]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 760" width="940" height="760" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
<rect width="940" height="760" fill="url(#g)"/><circle cx="600" cy="330" r="74" fill="#fff3c4"/>
<path d="M0 520 190 330 340 480 520 270 730 500 940 380V760H0z" fill="${hills}"/><path d="M0 640Q240 540 470 630T940 600V760H0z" fill="#1d1b2e"/></svg>`;
const image = (n) => `<img alt="" src="${CDN}${n}.svg" srcset="${CDN}${n}.svg 940w">`;
const icon = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;

const STYLE = `<style>
:root { color-scheme: light dark; --bg: #fff; --fg: #0c1014; --mut: #6a717a; --line: #dbdfe4 }
@media (prefers-color-scheme: dark) { :root { --bg: #0c1014; --fg: #f5f5f5; --mut: #a2aab4; --line: #25292e } }
body { margin: 0; background: var(--bg); color: var(--fg); font: 14px/1.45 system-ui, "Segoe UI", Roboto, sans-serif }
main { padding: 16px } article { border: 1px solid var(--line); border-radius: 12px; overflow: hidden }
header { display: flex; align-items: center; gap: 10px; padding: 12px 14px; font-weight: 600 }
i { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #f9a03f, #d6336c) }
time { color: var(--mut); font-weight: 400 } .media { display: flex; gap: 2px } .media img { display: block; width: 100%; min-width: 0 }
article section { padding: 6px 14px 0 } .row { display: flex; gap: 16px; padding: 8px 0 }
.row svg { width: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round }
p { margin: 0; padding: 2px 14px 16px }
</style>`;
const HEADER = '<header><i></i>estudio.exemplo <time>• 2 h</time></header>';
const post = (count) => `<main><article>${HEADER}<div class="media">${Array.from({ length: count }, (_, n) => image(n)).join('')}</div>
<section><div class="row">${icon('M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z')}${icon('M21 12a9 9 0 1 0-4 7l4 1-1-4a9 9 0 0 0 1-4z')}${icon('M22 3 9 11M22 3l-7 18-6-10L2 8z')}</div></section>
<p><b>estudio.exemplo</b> Fim de tarde na serra.</p></article></main>`;

const SHOTS = [
  { name: 'post', path: '/p/EXEMPLO1/', body: post(1), scheme: 'dark', width: 500 },
  { name: 'post-light', path: '/p/EXEMPLO1/', body: post(1), scheme: 'light', width: 500 },
  { name: 'carousel', path: '/', body: post(3), scheme: 'dark', width: 860 },
];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  fs.mkdirSync(path.join(ROOT, 'docs/readme'), { recursive: true });
  for (const shot of SHOTS) {
    const page = await browser.newPage({ viewport: { width: shot.width, height: 300 }, colorScheme: shot.scheme, deviceScaleFactor: 1.5 });
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(CDN)) return route.fulfill({ contentType: 'image/svg+xml', body: picture(SKIES[Number(url[CDN.length])]) });
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><title>Página de teste</title>${STYLE}${shot.body}` });
    });
    await page.goto(`https://www.instagram.com${shot.path}`);
    for (const file of SCRIPTS) await page.evaluate(fs.readFileSync(path.join(ROOT, file), 'utf-8'));
    await page.locator('.isd-btn').first().waitFor();
    await page.waitForTimeout(1000); // entrance animation
    await page.screenshot({ path: path.join(ROOT, `docs/readme/${shot.name}.png`), fullPage: true });
    console.log(`docs/readme/${shot.name}.png: ${await page.locator('.isd-btn').count()} buttons`);
    await page.close();
  }
  await browser.close();
})();

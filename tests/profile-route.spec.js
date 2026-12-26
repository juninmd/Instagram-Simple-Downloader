const { test, expect } = require('@playwright/test');
const { getScripts } = require('./test-helper');

async function countButtons(page, pathname, body) {
  const { utilsJs, uiBaseJs, uiJs, observerJs } = getScripts();
  await page.setContent(body);
  const js = observerJs.replace('const pathname = window.location.pathname;', `const pathname = '${pathname}';`);
  await page.evaluate([utilsJs, uiBaseJs, uiJs, js].join('\n'));
  return page.locator('.isd-btn').count();
}

const POST = '<article><img src="a.jpg" srcset="a.jpg 1x"></article>';

for (const pathname of ['/some.user_1/p/XY_Z-1/', '/some.user_1/reel/XYZ', '/p/XYZ/']) {
  test(`injects buttons in ${pathname}`, async ({ page }) => {
    expect(await countButtons(page, pathname, POST)).toBe(2);
  });
}

// These pages list thumbnails, so the logged-out fallback would pick an arbitrary one.
for (const pathname of ['/some.user_1/', '/some.user_1/reels/', '/explore/']) {
  test(`does not inject buttons in ${pathname}`, async ({ page }) => {
    expect(await countButtons(page, pathname, '<main><video src="a.mp4"></video></main>')).toBe(0);
  });
}

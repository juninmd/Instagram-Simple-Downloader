const { test, expect } = require('@playwright/test');
const { getScripts } = require('./test-helper');

const OLD = 'https://scontent.cdninstagram.com/old.jpg';
const NEW = 'https://scontent.cdninstagram.com/new.jpg';

test('observer updates button URLs when Instagram reuses an image node', async ({ page }) => {
  const { utilsJs, uiBaseJs, uiJs, observerJs } = getScripts();
  await page.setContent(`<article><img id="img" srcset="${OLD} 640w" src="${OLD}"></article>`);
  await page.evaluate(() => {
    window.browser = {
      runtime: {
        sendMessage: (msg, cb) => {
          window.lastSentMessage = msg;
          if (cb) cb({ success: true });
        }
      }
    };
  });
  const script = observerJs.replace(/const pathname = window\.location\.pathname;/s, "const pathname = '/p/123/';");
  await page.evaluate([utilsJs, uiBaseJs, uiJs, script].join('\n'));

  const btn = page.locator('.isd-btn').first();
  await expect(btn).toHaveCount(1);
  await btn.click();
  expect(await page.evaluate(() => window.lastSentMessage.url)).toBe(OLD);

  await page.evaluate((next) => {
    const img = document.getElementById('img');
    img.setAttribute('srcset', `${next} 1080w`);
    img.setAttribute('src', next);
  }, NEW);
  await page.waitForTimeout(250);

  await expect(page.locator('.isd-btn')).toHaveCount(2);
  await btn.click();
  expect(await page.evaluate(() => window.lastSentMessage.url)).toBe(NEW);
});

test('observer updates button URLs when a reused video source changes', async ({ page }) => {
  const { utilsJs, uiBaseJs, uiJs, observerJs } = getScripts();
  await page.setContent('<article><video id="vid"><source id="src" src="https://scontent.cdninstagram.com/old.mp4"></video></article>');
  await page.evaluate(() => {
    const video = document.getElementById('vid');
    Object.defineProperty(video, 'currentSrc', {
      configurable: true,
      get: () => document.getElementById('src').src
    });
    window.browser = {
      runtime: {
        sendMessage: (msg, cb) => {
          window.lastSentMessage = msg;
          if (cb) cb({ success: true });
        }
      }
    };
  });
  const script = observerJs.replace(/const pathname = window\.location\.pathname;/s, "const pathname = '/p/123/';");
  await page.evaluate([utilsJs, uiBaseJs, uiJs, script].join('\n'));

  const btn = page.locator('.isd-btn').first();
  await expect(btn).toHaveCount(1);
  await btn.click();
  expect(await page.evaluate(() => window.lastSentMessage.url)).toBe('https://scontent.cdninstagram.com/old.mp4');

  await page.evaluate(() => {
    document.getElementById('src').setAttribute('src', 'https://scontent.cdninstagram.com/new.mp4');
  });
  await page.waitForTimeout(250);

  await expect(page.locator('.isd-btn')).toHaveCount(2);
  await btn.click();
  expect(await page.evaluate(() => window.lastSentMessage.url)).toBe('https://scontent.cdninstagram.com/new.mp4');
});

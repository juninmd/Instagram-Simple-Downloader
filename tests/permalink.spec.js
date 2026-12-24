const { test, expect } = require('@playwright/test');
const { getScripts } = require('./test-helper');

const MEDIA = 'https://scontent.cdninstagram.com/v/photo.jpg?oe=66AA&oh=abc';

async function setup(page, articleHtml) {
  const { utilsJs, permalinkJs, uiBaseJs, uiJs } = getScripts();
  await page.setContent(`<body><article>${articleHtml}<section id="actions"></section></article></body>`);
  await page.evaluate(() => {
    window.copied = [];
    Object.assign(navigator, { clipboard: { writeText: async (text) => { window.copied.push(text); } } });
  });
  await page.evaluate([utilsJs, permalinkJs, uiBaseJs, uiJs].join('\n'));
  await page.evaluate((url) => document.getElementById('actions').append(window.ISD_UI.createCopyButton(url, 1)), MEDIA);
}

const resolve = (page, address) => page.evaluate(
  (href) => window.ISD_UTILS.getPermalink(document.querySelector('.isd-btn'), new URL(href)), address);

test('copies the post link from the feed instead of the expiring media URL', async ({ page }) => {
  await setup(page, '<a href="/some.user/">user</a><a href="/p/XY_Z-1/?igsh=foo&utm_source=x">1 h</a>');
  await page.locator('.isd-btn').click();
  await expect(page.locator('.isd-btn')).toHaveClass(/isd-success/);
  expect(await page.evaluate(() => window.copied)).toEqual(['https://www.instagram.com/p/XY_Z-1/']);
});

test('Shift+click copies the media URL', async ({ page }) => {
  await setup(page, '<a href="/p/XYZ/">1 h</a>');
  await page.locator('.isd-btn').click({ modifiers: ['Shift'] });
  await expect(page.locator('.isd-btn')).toHaveClass(/isd-success/);
  expect(await page.evaluate(() => window.copied)).toEqual([MEDIA]);
});

test('falls back to the media URL when the post has no link', async ({ page }) => {
  await setup(page, '<a href="/some.user/">user</a><a href="https://elsewhere.invalid/p/ABC/">ad</a>');
  await page.locator('.isd-btn').click();
  await expect(page.locator('.isd-btn')).toHaveClass(/isd-success/);
  expect(await page.evaluate(() => window.copied)).toEqual([MEDIA]);
});

test('the address wins on post pages and stories, the article wins on lists', async ({ page }) => {
  await setup(page, '<a href="/some.user/reel/LISTED/liked_by/">likes</a>');
  const ig = 'https://www.instagram.com';
  expect(await resolve(page, `${ig}/p/OPEN/?img_index=2`)).toBe(`${ig}/p/OPEN/`);
  expect(await resolve(page, `${ig}/some.user/p/OPEN/`)).toBe(`${ig}/p/OPEN/`);
  expect(await resolve(page, `${ig}/stories/some.user/123456/`)).toBe(`${ig}/stories/some.user/123456/`);
  expect(await resolve(page, `${ig}/`)).toBe(`${ig}/reel/LISTED/`);
  expect(await resolve(page, `${ig}/reels/PLAYING/`)).toBe(`${ig}/reel/LISTED/`);
});

test('uses the address in the Reels player when the post has no link', async ({ page }) => {
  await setup(page, '<a href="/reels/audio/999/">sound</a>');
  expect(await resolve(page, 'https://www.instagram.com/reels/PLAYING/')).toBe('https://www.instagram.com/reel/PLAYING/');
  expect(await resolve(page, 'https://www.instagram.com/')).toBeNull();
});

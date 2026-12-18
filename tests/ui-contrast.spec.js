const { test, expect } = require('@playwright/test');
const { getScripts } = require('./test-helper');

test('download and copy button colors meet WCAG AA contrast with white text', async ({ page }) => {
  const { utilsJs } = getScripts();
  await page.setContent('<!DOCTYPE html><html><body></body></html>');
  await page.evaluate(utilsJs);

  const colors = await page.evaluate(() => window.ISD_UTILS.CONSTANTS);
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (hex) => 1.05 / (luminance(hex) + 0.05);

  expect(contrast(colors.VIDEO_COLOR)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(colors.IMAGE_COLOR)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(colors.COPY_COLOR)).toBeGreaterThanOrEqual(4.5);
});

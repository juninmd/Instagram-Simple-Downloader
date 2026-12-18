const { test, expect } = require('@playwright/test');
const { getScripts } = require('./test-helper');

test('createConfetti batches all confetti insertions into a single DOM mutation', async ({ page }) => {
  const { utilsJs } = getScripts();
  await page.setContent('<!DOCTYPE html><html><body></body></html>');
  await page.evaluate(utilsJs);

  const result = await page.evaluate(async () => {
    let mutationCount = 0;
    let addedCount = 0;
    const mo = new MutationObserver((mutations) => {
      mutationCount += mutations.length;
      mutations.forEach((m) => { addedCount += m.addedNodes.length; });
    });
    mo.observe(document.body, { childList: true });
    window.ISD_UTILS.createConfetti({ left: 10, top: 10, width: 50, height: 50 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    mo.disconnect();
    return { mutationCount, addedCount };
  });

  expect(result.addedCount).toBe(12);
  expect(result.mutationCount).toBe(1);
});

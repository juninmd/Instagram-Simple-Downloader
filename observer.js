/**
 * Main Observer Logic.
 * @namespace ISD_OBSERVER
 */
(function() {
  const U = window.ISD_UTILS;
  const UI = window.ISD_UI;

  // Inject styles immediately
  U.injectStyles();
  if (U.injectAperture) U.injectAperture();

  const MEDIA_SELECTOR = 'img[srcset], video';

  // Picks the largest srcset candidate (`w` first, then `x`).
  const pickLargestFromSrcset = (srcset) => {
    const best = { w: null, x: null };
    for (const [, url, num, unit] of (srcset || '').matchAll(/(\S+?)\s+(\d+(?:\.\d+)?)([wx])(?:,|\s|$)/g)) {
      const size = parseFloat(num);
      if (!best[unit] || size > best[unit].size) best[unit] = { url, size };
    }
    return (best.w || best.x || {}).url || null;
  };

  // Extracts a downloadable media URL, ignoring non-downloadable blob: handles.
  const getMediaSource = (item) => {
    let src = (item.nodeName === 'IMG' && pickLargestFromSrcset(item.getAttribute('srcset'))) || item.currentSrc || item.src;
    if (!src && item.nodeName === 'VIDEO') {
      const source = item.querySelector('source[src]');
      if (source) src = source.src;
    }
    if (!src || /^blob:/i.test(src)) return null;
    return src;
  };

  // Injects buttons for new media nodes and refreshes URLs when Instagram reuses a node.
  const processItems = (container, items) => {
    if (!items || items.length === 0) return;
    let existingCount = container.querySelectorAll('[download-button="ok"]').length;
    items.forEach((item) => {
      const src = getMediaSource(item);
      if (!src) return;
      const processed = item.getAttribute('download-button') === 'ok';
      const previousSrc = item.getAttribute('download-button-src');
      if (processed && previousSrc === src) return;
      const type = item.nodeName === 'VIDEO' ? 'video' : 'image';
      if (processed) {
        const id = item.getAttribute('download-button-id');
        if (id) UI.updateButtons(container, id, src, type);
        item.setAttribute('download-button-src', src);
        return;
      }
      existingCount++;
      UI.appendButtons(container, src, type, existingCount);
      item.setAttribute('download-button', 'ok');
      item.setAttribute('download-button-src', src);
      item.setAttribute('download-button-id', String(existingCount));
    });
  };

  // Scans feed, Reels and profile post modals (<article> elements).
  const searchArticles = () => {
    const articles = document.querySelectorAll('article');
    articles.forEach((article) => processItems(article, article.querySelectorAll(MEDIA_SELECTOR)));
  };

  // Fallback for logged-out permalink layout (/p/<id>/): no <article>, no srcset.
  const searchMainPost = () => {
    if (document.querySelector('article')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const candidates = [...main.querySelectorAll('video, img[src*="cdninstagram"]')];
    const media = candidates.find((m) => m.nodeName === 'VIDEO' || m.naturalWidth >= 300);
    if (media) return processItems(main, [media]);
    // naturalWidth stays 0 until decode and a load is no childList mutation: rescan on load.
    candidates.forEach((m) => m.complete || m.addEventListener('load', observerCallback, { once: true }));
  };

  // Scans Instagram Stories (<section style> layout).
  const searchStories = () => {
    const section = document.querySelector('section[style]');
    if (!section) return;
    section.querySelectorAll(MEDIA_SELECTOR).forEach((item) => processItems(item.parentElement, [item]));
  };

  // Core route-aware scan, scheduled after DOM mutations.
  const observerCallback = () => {
    try {
      const pathname = window.location.pathname;

      // Posts opened from a profile use /<user>/p/<code>/. The profile's own /<user>/reels/ tab is not a post.
      const isArticleRoute = pathname === '/' || /^\/(reels?|p)(\/|$)/.test(pathname)
        || /^\/[\w.]+\/(p|reel)\/[\w-]+/.test(pathname);

      if (isArticleRoute) {
        searchArticles();
        searchMainPost();
      } else if (pathname.startsWith('/stories/')) {
        searchStories();
      }
    } catch {
      // Ignore URL parsing errors
    }
  };

  const debouncedObserverCallback = U.debounce(observerCallback, U.CONSTANTS.OBSERVER_DEBOUNCE_MS);

  const observer = new MutationObserver(debouncedObserverCallback);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'srcset']
  });

  // Initial run
  observerCallback();
})();

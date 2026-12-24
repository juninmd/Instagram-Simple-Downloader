/**
 * Resolves the stable link of the post a button belongs to.
 * @namespace ISD_UTILS
 */
(function() {
  window.ISD_UTILS = window.ISD_UTILS || {};
  const ORIGIN = 'https://www.instagram.com';

  // /p/<code>/, /<user>/p/<code>/, /reel/<code>/, /reels/<code>/ and /tv/<code>/.
  const POST = /^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)(?:\/|$)/;
  const STORY = /^\/stories\/([\w.]+)\/(\d+)(?:\/|$)/;

  // Builds the canonical link, without tracking parameters such as igsh or utm_*.
  const fromPath = (pathname) => {
    const post = POST.exec(pathname);
    // /reels/audio/<id>/ is a sound page, not a post.
    if (post && post[2] !== 'audio') return `${ORIGIN}/${post[1] === 'reels' ? 'reel' : post[1]}/${post[2]}/`;
    const story = STORY.exec(pathname);
    return story ? `${ORIGIN}/stories/${story[1]}/${story[2]}/` : null;
  };

  /**
   * Returns the canonical Instagram link of the post around the given element.
   * The feed and the Reels player list several posts, so their own link wins over the address bar.
   * @param {Element} node - Any element inside the post, typically the clicked button.
   * @param {Location|URL} [location] - Current address.
   * @returns {string|null} The post link, or null when none can be determined.
   */
  window.ISD_UTILS.getPermalink = (node, location = window.location) => {
    const current = fromPath(location.pathname);
    if (current && !location.pathname.startsWith('/reels/')) return current;
    const article = node.closest('article');
    for (const link of article ? article.querySelectorAll('a[href]') : []) {
      const url = new URL(link.getAttribute('href'), ORIGIN);
      const found = url.origin === ORIGIN && fromPath(url.pathname);
      if (found) return found;
    }
    return current;
  };
})();

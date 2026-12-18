/**
 * Utility functions and constants.
 * @namespace ISD_UTILS
 */
(function() {
  window.ISD_UTILS = window.ISD_UTILS || {};
  window.ISD_UTILS.CONSTANTS = {
    VIDEO_COLOR: '#d6336c',
    IMAGE_COLOR: '#087a68',
    COPY_COLOR: '#3b4268',
    CONFETTI_COLORS: ['#D32F2F', '#2E7D32', '#0095f6', '#FDD835', '#9C27B0'],
    STATE_RESET_TIMEOUT: 2000,
    OBSERVER_DEBOUNCE_MS: 100,
    CONFETTI_COUNT: 12,
    CONFETTI_DURATION_MS: 600,
    WRAPPER_MARGIN_BLOCK_END: '8px',
    WRAPPER_Z_INDEX: 1000,
    CONFETTI_Z_INDEX: 10000,
    ICON_DOWNLOAD: `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    ICON_COPY: `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    ICON_CHECK: `<svg aria-hidden="true" class="isd-hidden" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
  };
  /**
   * Creates a debounced function that delays invoking the provided function until after `wait` milliseconds
   * have elapsed since the last time the debounced function was invoked.
   * @param {Function} func - The function to debounce.
   * @param {number} wait - The number of milliseconds to delay.
   * @returns {Function} The new debounced function.
   */
  window.ISD_UTILS.debounce = (func, wait) => {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  };
  /**
   * Helper to create DOM elements.
   * @param {string} tag - Tag name.
   * @param {string} [cls] - Class name.
   * @param {Object} [attrs] - Attributes.
   * @param {Object} [style] - Styles.
   * @returns {HTMLElement}
   */
  window.ISD_UTILS.el = (tag, cls = '', attrs = {}, style = {}) => {
    const e = document.createElement(tag || 'div');
    if (cls) e.className = cls;
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) e.setAttribute(k, v);
    });
    Object.assign(e.style, style || {});
    return e;
  };
  /**
   * Injects the required CSS styles for the extension into the document head.
   * This includes animations, button styles, and interactive states.
   * @returns {void}
   */
  window.ISD_UTILS.injectStyles = () => {
    if (document.getElementById('isd-styles')) return;
    const style = document.createElement('style');
    style.id = 'isd-styles';
    style.textContent = `
      @keyframes isd-spin { to { transform: rotate(360deg); } }
      @keyframes isd-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-4px); }
        75% { transform: translateX(4px); }
      }
      @keyframes isd-pop {
        0% { transform: scale(0.8); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes isd-confetti-explode {
        0% { transform: translate(0,0) scale(1); opacity: 1; }
        100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
      }
      .isd-spinner {
        width: 14px; height: 14px;
        border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
        border-radius: 50%; animation: isd-spin 1s linear infinite;
        margin-inline-end: 6px; display: inline-block; box-sizing: border-box;
      }
      .isd-shake { animation: isd-shake 0.4s ease-in-out; }
      .isd-pop { animation: isd-pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
      .isd-confetti {
        position: fixed; width: 6px; height: 6px; border-radius: 50%;
        pointer-events: none; z-index: ${window.ISD_UTILS.CONSTANTS.CONFETTI_Z_INDEX};
        animation: isd-confetti-explode 0.6s ease-out forwards;
      }
      @media (prefers-reduced-motion: reduce) {
        .isd-spinner, .isd-shake, .isd-pop {
          animation: none !important; transition: none !important;
        }
        .isd-confetti {
          display: none !important;
        }
      }
      .isd-hidden { display: none !important; }
      .isd-btn {
        border: 1px solid transparent; color: #fff; padding: 8px 12px;
        border-radius: 4px; cursor: pointer;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-weight: 600; font-size: 14px;
        margin-block: 8px; margin-inline-end: 4px; margin-inline-start: 0;
        display: inline-flex; align-items: center; justify-content: center;
        transition: all 0.2s ease-in-out; text-decoration: none; line-height: 1;
      }
      .isd-btn:focus-visible { outline: 2px solid #0095f6; outline-offset: 2px; }
      .isd-btn:hover { opacity: 0.9; transform: translateY(-1px); }
      .isd-btn:active { transform: translateY(0); }
      .isd-btn[aria-disabled="true"] { cursor: not-allowed; opacity: 0.7; }
      .isd-btn.isd-loading { cursor: progress; opacity: 1; }
      .isd-btn.isd-success { cursor: default; opacity: 1; }
      .isd-btn.isd-error { cursor: pointer; }
      .isd-btn svg { margin-inline-end: 6px; }
    `;
    (document.head || document.documentElement).appendChild(style);
  };
  /**
   * Creates a brief confetti animation originating from the specified DOM element's rectangle.
   * Respects user preferences for reduced motion by aborting if enabled.
   * @param {DOMRect} rect - The bounding client rectangle of the element to originate from (e.g., button).
   * @returns {void}
   */
  window.ISD_UTILS.createConfetti = (rect) => {
    if (!document.body || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    if (!rect || typeof rect.left !== 'number' || typeof rect.width !== 'number' || typeof rect.top !== 'number' || typeof rect.height !== 'number') return;
    const { CONFETTI_COLORS: colors, CONFETTI_COUNT: count, CONFETTI_DURATION_MS: duration } = window.ISD_UTILS.CONSTANTS;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const fragment = document.createDocumentFragment();
    const pieces = [];
    for (let i = 0; i < count; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'isd-confetti';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.left = `${centerX}px`;
      confetti.style.top = `${centerY}px`;
      const angle = Math.random() * 2 * Math.PI;
      const velocity = 20 + Math.random() * 60;
      confetti.style.setProperty('--dx', Math.cos(angle) * velocity + 'px');
      confetti.style.setProperty('--dy', Math.sin(angle) * velocity + 'px');
      fragment.appendChild(confetti);
      pieces.push(confetti);
    }
    document.body.appendChild(fragment);
    setTimeout(() => pieces.forEach((c) => c.remove()), duration);
  };
})();

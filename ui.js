/**
 * UI Component Logic.
 * @namespace ISD_UI
 */
(function() {
  window.ISD_UI = window.ISD_UI || {};
  const U = window.ISD_UTILS, C = U.CONSTANTS, el = U.el;

  /** @type {Object} */
  const b = typeof browser !== 'undefined' ? browser : (typeof chrome !== 'undefined' ? chrome : {});

  /**
   * Creates a download button specific to the media type.
   * Integrates with the background script to trigger downloads.
   * @param {string} url - The URL of the media file to download.
   * @param {string} type - The media type, either 'video' or 'image'.
   * @param {number} index - The dynamic carousel index of the media item to ensure uniqueness.
   * @returns {HTMLButtonElement} The configured download button.
   */
  window.ISD_UI.createDownloadButton = (url, type, index) => {
    const label = `${type === 'video' ? 'Video' : 'Image'} #${index}`;
    let btn;
    btn = window.ISD_UI.createBaseButton({
      label,
      title: `${label} - Download full resolution ${type}`,
      icon: C.ICON_DOWNLOAD,
      background: type === 'video' ? C.VIDEO_COLOR : C.IMAGE_COLOR,
      loadingText: `${label} - Downloading...`,
      successText: `${label} - Started!`,
      errorText: `${label} - Error`,
      errorTitle: `${label} - Failed. Click to retry.`,
      onClick: () => new Promise((resolve, reject) => {
        try {
          const cb = (r) => {
            if (b.runtime.lastError) return reject(new Error(b.runtime.lastError.message || b.runtime.lastError));
            if (r && r.error) return reject(new Error(r.error));
            resolve(r);
          };
          const res = b.runtime.sendMessage({ url: btn.dataset.isdUrl || url, type: btn.dataset.isdType || type }, cb);
          if (res && typeof res.then === 'function') res.then(cb, reject);
        } catch (err) { reject(err); }
      })
    });
    btn.dataset.isdUrl = url;
    btn.dataset.isdType = type;
    return btn;
  };

  /**
   * Creates a copy link utility button.
   * Copies the post link, which stays valid. Media URLs are signed and expire, so they are only
   * the fallback when no post link is found, or an explicit choice through Shift+click.
   * @param {string} url - The media URL used as fallback.
   * @param {number} index - The dynamic carousel index of the media item to ensure uniqueness.
   * @returns {HTMLButtonElement} The configured copy button.
   */
  window.ISD_UI.createCopyButton = (url, index) => {
    const label = index ? `Copy Link #${index}` : 'Copy Link';
    let btn;
    btn = window.ISD_UI.createBaseButton({
      label,
      title: `${label} - Copy post link (Shift+click: media file URL)`,
      icon: C.ICON_COPY,
      background: C.COPY_COLOR,
      loadingText: `${label} - Processing...`,
      successText: `${label} - Copied!`,
      errorText: `${label} - Error`,
      errorTitle: `${label} - Failed. Click to retry.`,
      onClick: (event) => {
        const permalink = !event.shiftKey && U.getPermalink && U.getPermalink(btn);
        return navigator.clipboard.writeText(permalink || btn.dataset.isdUrl || url);
      },
      onSuccess: (b) => U.createConfetti(b.getBoundingClientRect())
    });
    btn.dataset.isdUrl = url;
    return btn;
  };

  /**
   * Appends the action buttons (download and copy) to a target DOM container.
   * Wraps buttons in a flexbox layout to ensure consistent styling.
   * @param {HTMLElement} container - The parent DOM element (typically an `<article>` or `<section>`) containing the media.
   * @param {string} src - The URL of the media to be manipulated by the buttons.
   * @param {string} type - The media type, either 'video' or 'image'.
   * @param {number} index - The calculated index of the item within the dynamic container.
   * @returns {void}
   */
  const resolveTarget = (container) => container.tagName === 'SECTION' ? container : (container.querySelector('section') || container);

  window.ISD_UI.appendButtons = (container, src, type, index) => {
    const target = resolveTarget(container);
    if (!target) return;
    let wrapper = target.querySelector('.isd-wrapper');
    if (!wrapper) {
      wrapper = el('div', 'isd-wrapper', {}, { display: 'flex', flexWrap: 'wrap', marginBlockEnd: C.WRAPPER_MARGIN_BLOCK_END, zIndex: C.WRAPPER_Z_INDEX, position: 'relative' });
      target.prepend(wrapper);
    }
    const downloadBtn = window.ISD_UI.createDownloadButton(src, type, index);
    const copyBtn = window.ISD_UI.createCopyButton(src, index);
    [downloadBtn, copyBtn].forEach((btn, i) => {
      btn.dataset.isdIndex = String(index);
      btn.dataset.isdKind = i === 0 ? 'download' : 'copy';
    });
    wrapper.append(downloadBtn, copyBtn);
  };

  /**
   * Updates the URL of the buttons already injected for a reused media node.
   * @returns {boolean} Whether matching buttons were found and updated.
   */
  window.ISD_UI.updateButtons = (container, index, src, type) => {
    const target = resolveTarget(container);
    const wrapper = target && target.querySelector('.isd-wrapper');
    if (!wrapper) return false;
    const key = String(index);
    let updated = false;
    wrapper.querySelectorAll('.isd-btn').forEach((btn) => {
      if (btn.dataset.isdIndex !== key) return;
      btn.dataset.isdUrl = src;
      if (btn.dataset.isdKind === 'download') btn.dataset.isdType = type;
      updated = true;
    });
    return updated;
  };
})();

// ===== Shared Utilities — TWO A =====

/**
 * Shortcut for document.getElementById.
 * @param {string} id
 * @returns {HTMLElement|null}
 */
function $(id) {
  return document.getElementById(id);
}

/**
 * Shortcut for document.querySelectorAll (returns real Array).
 * @param {string} selector
 * @param {Element|Document} [root=document]
 * @returns {HTMLElement[]}
 */
function $$(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

/**
 * Factory for creating an IntersectionObserver that calls `onIntersect`
 * for each intersecting entry.
 *
 * @param {(entry: IntersectionObserverEntry, observer: IntersectionObserver) => void} onIntersect
 * @param {IntersectionObserverInit} [options]
 * @returns {IntersectionObserver}
 */
function createObserver(onIntersect, options = {}) {
  return new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        onIntersect(entry, observer);
      }
    });
  }, options);
}

/**
 * Observe a list of elements with a given IntersectionObserver.
 * @param {IntersectionObserver} observer
 * @param {string} selector - CSS selector for targets
 */
function observeAll(observer, selector) {
  $$(selector).forEach((el) => observer.observe(el));
}

/**
 * Toggle a class on an element.
 * @param {HTMLElement} el
 * @param {string} cls
 * @param {boolean} [force]
 */
function toggleClass(el, cls, force) {
  el.classList.toggle(cls, force);
}

/**
 * Remove a class from one or more elements.
 * @param {string} cls
 * @param  {...HTMLElement} els
 */
function removeClass(cls, ...els) {
  els.forEach((el) => el.classList.remove(cls));
}

/**
 * Display a form feedback message (success or error).
 * @param {HTMLElement} msgEl - Element to show the message in
 * @param {string} text - Message text
 * @param {"success"|"error"} type
 */
function showFormMessage(msgEl, text, type) {
  msgEl.classList.remove("success", "error");
  msgEl.textContent = text;
  msgEl.classList.add(type);
}

// Export for unit testing under Node/CommonJS.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    $,
    $$,
    createObserver,
    observeAll,
    toggleClass,
    removeClass,
    showFormMessage,
  };
}

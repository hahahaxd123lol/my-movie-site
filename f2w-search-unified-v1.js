/* Flix2Watch unified movie search controller.
   Keep TV/IME text entry passive while typing; submit once from one shared path. */
(() => {
  'use strict';

  if (window.__f2wUnifiedMovieSearchV1) return;
  window.__f2wUnifiedMovieSearchV1 = true;

  const ua = String(navigator.userAgent || '');
  const tvUA = /(smart[- ]?tv|tizen|web0s|webos|netcast|hbbtv|bravia|android\s?tv|google\s?tv|aft[a-z0-9]*|appletv|roku|viera|vidaa|hisense|philips tv|flix2watchfiretv)/i.test(ua);
  const tvInput = !!(window.matchMedia &&
    window.matchMedia('(hover: none) and (pointer: coarse) and (min-width: 1000px)').matches);
  const isTV = tvUA || tvInput;

  if (isTV) document.documentElement.classList.add('f2w-tv-search-device');

  const getInput = () => document.getElementById('movie-search');
  let lastSubmittedQuery = '';
  let lastSubmittedAt = 0;

  function cleanQuery(value) {
    let query = String(value ?? '').trim().replace(/\s+/g, ' ');
    if (!query) return '';

    // Some TV IMEs commit the complete phrase more than once. Only repair an
    // exact repeated, unspaced commit, and only on a detected TV device.
    if (isTV && !/\s/.test(query)) {
      const lower = query.toLocaleLowerCase();
      for (let size = 3; size <= Math.floor(query.length / 2); size++) {
        if (query.length % size !== 0) continue;
        const count = query.length / size;
        if (count < 2) continue;
        const unit = query.slice(0, size);
        if (unit.repeat(count).toLocaleLowerCase() === lower) {
          query = unit;
          break;
        }
      }
    }
    return query.slice(0, 120);
  }

  function submitSearch() {
    const input = getInput();
    if (!input) return false;

    const query = cleanQuery(input.value);
    if (!query) return false;

    // Never rewrite the field during typing/composition; normalize only at submit.
    if (input.value !== query) input.value = query;

    const now = Date.now();
    if (query.toLocaleLowerCase() === lastSubmittedQuery.toLocaleLowerCase() &&
        now - lastSubmittedAt < 1400) {
      return false;
    }
    lastSubmittedQuery = query;
    lastSubmittedAt = now;

    const path = location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/movies/search') {
      const target = '/movies/search/?q=' + encodeURIComponent(query) + '&page=1';
      if (location.pathname + location.search !== target) location.assign(target);
      return false;
    }

    if ((path === '/home' || path === '/') && typeof window.searchMedia === 'function') {
      window.searchMedia(query);
      return false;
    }

    location.assign('/home/?search=' + encodeURIComponent(query));
    return false;
  }

  function isSubmitKey(event) {
    return event.key === 'Enter' ||
      event.key === 'Search' ||
      event.key === 'Go' ||
      event.code === 'NumpadEnter' ||
      event.keyCode === 13;
  }

  function install() {
    const input = getInput();
    if (!input) return false;

    // A text input avoids the native search event/clear behaviour that varies
    // between TV browsers and their on-screen keyboards.
    input.type = 'text';
    input.readOnly = false;
    input.removeAttribute('readonly');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('inputmode', 'search');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('role', 'searchbox');

    const container = input.closest('.search-container');
    if (container) {
      let button = container.querySelector('.movie-search-submit');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'movie-search-submit';
        button.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
        container.appendChild(button);
      }
      button.type = 'button';
      button.setAttribute('aria-label', 'Search movies and TV shows');
      button.setAttribute('title', 'Search movies and TV shows');
    }

    return true;
  }

  // Register at window capture so this single path runs before legacy target
  // and document handlers on older versions of the header.
  window.addEventListener('input', event => {
    if (event.target === getInput()) {
      // Do not let old live-normalizers interfere with IME composition.
      event.stopImmediatePropagation();
    }
  }, true);

  window.addEventListener('compositionend', event => {
    if (event.target === getInput()) event.stopImmediatePropagation();
  }, true);

  window.addEventListener('keydown', event => {
    const input = getInput();
    if (event.target !== input) return;
    if (event.isComposing || event.keyCode === 229) return;
    if (!isSubmitKey(event)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    submitSearch();
  }, true);

  // Suppress the matching key-up so TV remotes cannot submit a second time.
  window.addEventListener('keyup', event => {
    if (event.target !== getInput() || !isSubmitKey(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  window.addEventListener('keypress', event => {
    if (event.target !== getInput() || !isSubmitKey(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  window.addEventListener('search', event => {
    if (event.target !== getInput()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    submitSearch();
  }, true);

  window.addEventListener('click', event => {
    const button = event.target?.closest?.('.movie-search-submit');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    submitSearch();
  }, true);

  // Retire the old inline input normalizer if a page still references it.
  window.v18HeaderMovieSearch = () => {};

  const style = document.createElement('style');
  style.id = 'f2w-unified-search-v1-style';
  style.textContent = `
    body.f2w-main-page .search-container { position:relative!important; }
    body.f2w-main-page #movie-search { padding-right:50px!important; }
    body.f2w-main-page .search-container .movie-search-submit {
      position:absolute!important; right:6px!important; top:50%!important;
      transform:translateY(-50%)!important; z-index:8!important;
      display:grid!important; place-items:center!important;
      width:36px!important; height:36px!important; min-width:36px!important;
      min-height:36px!important; margin:0!important; padding:0!important;
      border:1px solid rgba(255,255,255,.16)!important; border-radius:9px!important;
      background:rgba(255,255,255,.08)!important; color:#fff!important;
      cursor:pointer!important; touch-action:manipulation!important;
    }
    body.f2w-main-page .search-container .movie-search-submit:focus-visible {
      outline:3px solid var(--accent,#e50914)!important; outline-offset:2px!important;
    }
    html.f2w-tv-search-device body.f2w-main-page #movie-search { padding-right:64px!important; }
    html.f2w-tv-search-device body.f2w-main-page .search-container .movie-search-submit {
      right:8px!important; width:48px!important; height:48px!important;
      min-width:48px!important; min-height:48px!important; font-size:18px!important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  if (!install()) {
    document.addEventListener('DOMContentLoaded', install, { once:true });
  }
  window.addEventListener('pageshow', install, { passive:true });
})();

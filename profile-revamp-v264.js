(() => {
  'use strict';
  if (window.__f2wProfileStudioV264) return;
  window.__f2wProfileStudioV264 = true;

  const root = document.getElementById('profile-root');
  if (!root) return;
  const $ = (selector, host = root) => host.querySelector(selector);
  const $$ = (selector, host = root) => Array.from(host.querySelectorAll(selector));
  const text = (value) => String(value || '').trim();

  function profileData() {
    try {
      return typeof viewedProfile !== 'undefined' && viewedProfile ? viewedProfile : {};
    } catch (_) { return {}; }
  }

  function username() {
    const p = profileData();
    return text(p.username || $('#profile-username-line')?.textContent).replace(/^@/, '');
  }

  function toast(message) {
    let node = document.getElementById('f2w-v264-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'f2w-v264-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      Object.assign(node.style, {
        position: 'fixed', zIndex: '2147483647', left: '50%', bottom: '24px',
        transform: 'translateX(-50%)', maxWidth: 'min(92vw,440px)', padding: '11px 16px',
        border: '1px solid rgba(255,255,255,.18)', borderRadius: '8px',
        background: '#101b29', color: '#f6f8fb', boxShadow: '0 14px 38px rgba(0,0,0,.42)',
        fontSize: '.72rem', fontWeight: '850', opacity: '0', transition: 'opacity .18s ease',
        pointerEvents: 'none'
      });
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.style.opacity = '1';
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { node.style.opacity = '0'; }, 2300);
  }

  function favoriteItems() {
    return $$('.profile-fav-card', $('#profile-favorites-grid') || root).map((card) => {
      const title = text($('.profile-fav-title', card)?.textContent) || 'Untitled';
      const typeText = text($('.profile-fav-type', card)?.textContent);
      const image = $('.profile-fav-poster', card) || $('img', card);
      return {
        card,
        title,
        type: /tv|series|episode/i.test(typeText) ? 'TV series' : 'Movie',
        image: image?.currentSrc || image?.src || image?.getAttribute('src') || ''
      };
    });
  }

  function getCoverUrl(items) {
    const p = profileData();
    const fromList = items.find((item) => item.image)?.image;
    let source = fromList || '';
    if (!source && p.favorite_movie_poster_path) {
      source = 'https://image.tmdb.org/t/p/w780' + String(p.favorite_movie_poster_path);
    }
    try {
      const url = new URL(source, location.origin);
      return url.protocol === 'https:' || url.origin === location.origin ? url.href : '';
    } catch (_) { return ''; }
  }

  function addHeroCover(items) {
    const hero = $('#profile-hero');
    const url = getCoverUrl(items);
    if (!hero || !url) return;
    hero.style.setProperty('--f2w-v264-cover', 'url("' + url.replace(/["\\\n\r]/g, '') + '")');
  }

  async function writeClipboard(value) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (_) {}
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    area.remove();
    return copied;
  }

  function buildWatchlistText(items) {
    const name = text($('#profile-name')?.textContent) || username() || 'Flix2Watch member';
    return [
      name + (username() ? ' (@' + username() + ')' : '') + ' — Flix2Watch watchlist',
      '',
      ...items.map((item, index) => (index + 1) + '. ' + item.title + ' [' + item.type + ']'),
      '',
      location.origin + '/profile/@' + encodeURIComponent(username())
    ].join('\n');
  }

  function exportWatchlist(items) {
    if (!items.length) { toast('There are no watchlist titles to export.'); return; }
    const rows = [['Title', 'Type'], ...items.map((item) => [item.title, item.type])];
    const csv = '\ufeff' + rows.map((row) => row.map((cell) =>
      '"' + String(cell).replace(/"/g, '""') + '"'
    ).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'flix2watch-' + (username() || 'member') + '-watchlist.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Watchlist CSV exported.');
  }

  function addTools() {
    if (document.getElementById('f2w-v264-tools')) return;
    const nav = $('#f2w-v263-profile-nav') || $('#f2w-profile-quicknav');
    const hero = $('#profile-hero');
    if (!hero) return;
    const bar = document.createElement('section');
    bar.id = 'f2w-v264-tools';
    bar.className = 'f2w-v264-tools';
    bar.innerHTML =
      '<div class="f2w-v264-tools-label"><strong>YOUR PROFILE HUB</strong><span>Share, save or discover the community</span></div>' +
      '<div class="f2w-v264-tools-actions">' +
        '<button class="f2w-v264-tool-btn primary" type="button" id="f2w-v264-share"><i class="fa-solid fa-arrow-up-from-bracket"></i> Share profile</button>' +
        '<button class="f2w-v264-tool-btn" type="button" id="f2w-v264-export"><i class="fa-solid fa-file-arrow-down"></i> Export watchlist</button>' +
        '<button class="f2w-v264-tool-btn" type="button" id="f2w-v264-copy"><i class="fa-regular fa-copy"></i> Copy watchlist</button>' +
        '<a class="f2w-v264-tool-btn" href="/users/search/"><i class="fa-solid fa-users"></i> Discover members</a>' +
      '</div>';
    (nav || hero).insertAdjacentElement('afterend', bar);

    $('#f2w-v264-share', bar).addEventListener('click', async () => {
      const url = location.origin + '/profile/@' + encodeURIComponent(username());
      const shareData = {
        title: (text($('#profile-name')?.textContent) || username()) + ' on Flix2Watch',
        text: 'Check out this Flix2Watch profile.',
        url
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; }
        catch (error) { if (error?.name === 'AbortError') return; }
      }
      toast(await writeClipboard(url) ? 'Profile link copied.' : 'Could not share the profile link.');
    });
    $('#f2w-v264-export', bar).addEventListener('click', () => exportWatchlist(favoriteItems()));
    $('#f2w-v264-copy', bar).addEventListener('click', async () => {
      const items = favoriteItems();
      if (!items.length) { toast('There are no watchlist titles to copy.'); return; }
      toast(await writeClipboard(buildWatchlistText(items)) ? 'Watchlist copied.' : 'Could not copy the watchlist.');
    });
  }

  function addFeaturedShelf() {
    const main = $('#f2w-v263-main-column');
    const favorites = $('#profile-favorites-section');
    if (!main || !favorites || document.getElementById('f2w-v264-featured')) return;
    const section = document.createElement('section');
    section.id = 'f2w-v264-featured';
    section.setAttribute('aria-label', 'Featured titles from this watchlist');
    section.innerHTML =
      '<div class="f2w-v264-section-head"><div><span class="f2w-v264-section-kicker">THE COLLECTION</span><h2>Featured titles</h2><p>A quick shelf from this member’s watchlist.</p></div></div>' +
      '<div class="f2w-v264-featured-row" id="f2w-v264-featured-row"></div>';
    favorites.insertAdjacentElement('beforebegin', section);
  }

  function renderFeatured(items) {
    const host = document.getElementById('f2w-v264-featured-row');
    if (!host) return;
    const selected = items.slice(0, 5);
    host.replaceChildren();
    if (!selected.length) {
      const empty = document.createElement('div');
      empty.className = 'f2w-v264-empty';
      empty.textContent = 'This member has not added any favorites yet.';
      host.append(empty);
      return;
    }
    selected.forEach((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'f2w-v264-featured-item';
      button.setAttribute('aria-label', 'Open ' + item.title);
      const poster = document.createElement('span');
      poster.className = 'f2w-v264-featured-poster';
      if (item.image) {
        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.title + ' poster';
        img.loading = 'lazy';
        img.decoding = 'async';
        poster.append(img);
      }
      const title = document.createElement('span');
      title.className = 'f2w-v264-featured-title';
      title.textContent = item.title;
      const type = document.createElement('span');
      type.className = 'f2w-v264-featured-type';
      type.textContent = item.type;
      button.append(poster, title, type);
      button.addEventListener('click', () => item.card.click());
      host.append(button);
    });
  }

  function addRoulette() {
    const side = $('#f2w-v263-side-column');
    if (!side || document.getElementById('f2w-v264-roulette')) return;
    const panel = document.createElement('section');
    panel.id = 'f2w-v264-roulette';
    panel.className = 'f2w-v264-widget';
    panel.innerHTML =
      '<div class="f2w-v264-widget-head"><div><span class="f2w-v264-widget-kicker">DECISION ENGINE</span><h3>What should I watch?</h3></div><i class="fa-solid fa-dice" style="color:var(--accent);font-size:1.2rem"></i></div>' +
      '<div class="f2w-v264-roulette-result" id="f2w-v264-roulette-result"><div class="f2w-v264-roulette-poster"></div><div class="f2w-v264-roulette-copy"><small>YOUR NEXT PICK</small><strong>Let the list decide.</strong><span>Choose a random title from this watchlist.</span></div></div>' +
      '<div class="f2w-v264-widget-actions"><button class="f2w-v264-tool-btn primary" type="button" id="f2w-v264-roll"><i class="fa-solid fa-shuffle"></i> Pick for me</button><button class="f2w-v264-tool-btn" type="button" id="f2w-v264-open-pick" hidden>Open title</button></div>';
    side.prepend(panel);
    let chosen = null;
    $('#f2w-v264-roll', panel).addEventListener('click', () => {
      const items = favoriteItems();
      if (!items.length) { toast('There are no titles in this watchlist yet.'); return; }
      chosen = items[Math.floor(Math.random() * items.length)];
      const result = $('#f2w-v264-roulette-result', panel);
      result.replaceChildren();
      const poster = document.createElement('div');
      poster.className = 'f2w-v264-roulette-poster';
      if (chosen.image) {
        const img = document.createElement('img');
        img.src = chosen.image;
        img.alt = '';
        img.loading = 'lazy';
        poster.append(img);
      }
      const copy = document.createElement('div');
      copy.className = 'f2w-v264-roulette-copy';
      const kicker = document.createElement('small');
      kicker.textContent = 'TONIGHT’S PICK';
      const title = document.createElement('strong');
      title.textContent = chosen.title;
      const type = document.createElement('span');
      type.textContent = chosen.type + ' · selected from this watchlist';
      copy.append(kicker, title, type);
      result.append(poster, copy);
      $('#f2w-v264-open-pick', panel).hidden = false;
      toast('Your next watch has been picked.');
    });
    $('#f2w-v264-open-pick', panel).addEventListener('click', () => chosen?.card?.click());
  }

  function addBreakdown() {
    const side = $('#f2w-v263-side-column');
    if (!side || document.getElementById('f2w-v264-breakdown')) return;
    const panel = document.createElement('section');
    panel.id = 'f2w-v264-breakdown';
    panel.className = 'f2w-v264-widget';
    panel.innerHTML =
      '<div class="f2w-v264-widget-head"><div><span class="f2w-v264-widget-kicker">COLLECTION INSIGHTS</span><h3>Watchlist breakdown</h3></div><i class="fa-solid fa-chart-pie" style="color:var(--accent);font-size:1.1rem"></i></div>' +
      '<div id="f2w-v264-breakdown-content"></div>' +
      '<p class="f2w-v264-breakdown-note">Calculated from the titles already displayed on this profile. No extra database lookup.</p>';
    side.append(panel);
  }

  function renderBreakdown(items) {
    const host = document.getElementById('f2w-v264-breakdown-content');
    if (!host) return;
    const tv = items.filter((item) => item.type === 'TV series').length;
    const movies = items.length - tv;
    const total = Math.max(1, items.length);
    const rows = [
      { label: 'Movies', count: movies, percent: Math.round(movies / total * 100) },
      { label: 'TV series', count: tv, percent: Math.round(tv / total * 100) }
    ];
    host.replaceChildren();
    rows.forEach((row) => {
      const line = document.createElement('div');
      line.className = 'f2w-v264-breakdown-row';
      const label = document.createElement('span');
      label.textContent = row.label;
      const track = document.createElement('div');
      track.className = 'f2w-v264-track';
      const fill = document.createElement('i');
      fill.style.width = row.percent + '%';
      track.append(fill);
      const count = document.createElement('strong');
      count.textContent = String(row.count);
      line.append(label, track, count);
      host.append(line);
    });
    const totalLabel = document.createElement('div');
    totalLabel.className = 'f2w-v264-breakdown-note';
    totalLabel.textContent = items.length + ' title' + (items.length === 1 ? '' : 's') + ' in this collection.';
    host.append(totalLabel);
  }

  function addCompletion() {
    const side = $('#f2w-v263-side-column');
    const edit = $('#v199-edit-profile-btn');
    const owner = Boolean(edit && !edit.hidden && getComputedStyle(edit).display !== 'none');
    if (!side || !owner || document.getElementById('f2w-v264-completion')) return;
    const panel = document.createElement('section');
    panel.id = 'f2w-v264-completion';
    panel.className = 'f2w-v264-widget';
    panel.innerHTML =
      '<div class="f2w-v264-widget-head"><div><span class="f2w-v264-widget-kicker">YOUR ACCOUNT</span><h3>Profile checklist</h3></div><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--accent);font-size:1.1rem"></i></div>' +
      '<div class="f2w-v264-completion-summary"><span>Profile setup</span><strong id="f2w-v264-completion-percent">0%</strong></div>' +
      '<div class="f2w-v264-completion-progress"><i id="f2w-v264-completion-fill"></i></div>' +
      '<div class="f2w-v264-completion-list" id="f2w-v264-completion-list"></div>' +
      '<button class="f2w-v264-tool-btn primary" type="button" id="f2w-v264-edit-profile"><i class="fa-solid fa-pen-to-square"></i> Complete profile</button>';
    side.append(panel);
    $('#f2w-v264-edit-profile', panel).addEventListener('click', () => edit.click());
  }

  function renderCompletion() {
    const panel = document.getElementById('f2w-v264-completion');
    if (!panel) return;
    const p = profileData();
    const avatar = $('#profile-avatar');
    const avatarOk = Boolean((p.avatar_url && String(p.avatar_url).trim()) || (avatar && avatar.getAttribute('src') && avatar.style.display !== 'none'));
    const bioOk = text($('#profile-bio')?.textContent) && !/loading profile/i.test(text($('#profile-bio')?.textContent));
    const genres = Array.isArray(p.favorite_genres) ? p.favorite_genres.filter(Boolean).length : $$('#v202-public-genres .v202-genre-chip').length;
    const checks = [
      { label: 'Add a profile picture', done: avatarOk },
      { label: 'Write a short bio', done: Boolean(bioOk) },
      { label: 'Choose favourite genres', done: genres > 0 },
      { label: 'Set your favourite film or series', done: Boolean(text(p.favorite_movie_text || p.favorite_tv_text)) }
    ];
    const complete = checks.filter((item) => item.done).length;
    const percent = Math.round(complete / checks.length * 100);
    $('#f2w-v264-completion-percent', panel).textContent = percent + '%';
    $('#f2w-v264-completion-fill', panel).style.width = percent + '%';
    const list = $('#f2w-v264-completion-list', panel);
    list.replaceChildren();
    checks.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'f2w-v264-completion-item' + (item.done ? '' : ' missing');
      const icon = document.createElement('i');
      icon.className = item.done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
      const label = document.createElement('span');
      label.textContent = item.label;
      row.append(icon, label);
      list.append(row);
    });
  }

  function sync() {
    const items = favoriteItems();
    root.classList.add('f2w-v264-ready');
    addHeroCover(items);
    renderFeatured(items);
    renderBreakdown(items);
    renderCompletion();
  }

  function boot() {
    addTools();
    addFeaturedShelf();
    addRoulette();
    addBreakdown();
    addCompletion();
    const memberLink = document.getElementById('f2w-v261-directory');
    if (memberLink) memberLink.href = '/users/search/';
    sync();
    const grid = $('#profile-favorites-grid');
    if (grid) {
      const observer = new MutationObserver(() => {
        if (sync.queued) return;
        sync.queued = true;
        requestAnimationFrame(() => { sync.queued = false; sync(); });
      });
      observer.observe(grid, { childList: true, subtree: true });
    }
    ['#profile-bio', '#profile-name', '#profile-username-line', '#v202-public-genres'].forEach((selector) => {
      const node = $(selector);
      if (node) new MutationObserver(sync).observe(node, { childList: true, characterData: true, subtree: true });
    });
    window.addEventListener('pageshow', sync, { passive: true });
  }

  boot();
})();
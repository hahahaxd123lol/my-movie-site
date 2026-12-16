(() => {
  'use strict';
  if (window.__f2wProfileRevampV263) return;
  window.__f2wProfileRevampV263 = true;

  const root = document.getElementById('profile-root');
  if (!root) return;
  const $ = (selector, host = root) => host.querySelector(selector);
  const $$ = (selector, host = root) => Array.from(host.querySelectorAll(selector));

  function toast(message) {
    let node = document.getElementById('f2w-v263-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'f2w-v263-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove('show'), 2500);
  }

  async function copyText(value) {
    const text = String(value || '').trim();
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    field.style.pointerEvents = 'none';
    document.body.appendChild(field);
    field.select();
    let success = false;
    try { success = document.execCommand('copy'); } catch {}
    field.remove();
    return success;
  }

  function profileData() {
    try {
      return typeof viewedProfile !== 'undefined' && viewedProfile ? viewedProfile : null;
    } catch { return null; }
  }

  function addSectionNavigation() {
    if (document.getElementById('f2w-v263-profile-nav')) return;
    const hero = $('#profile-hero');
    if (!hero) return;

    const nav = document.createElement('nav');
    nav.id = 'f2w-v263-profile-nav';
    nav.className = 'f2w-v263-profile-nav';
    nav.setAttribute('aria-label', 'Profile sections');
    const items = [
      ['Overview', '#f2w-profile-dashboard', 'fa-house'],
      ['Watchlist', '#profile-favorites-section', 'fa-clapperboard'],
      ['Reviews', '#f2w-v217-ratings-panel', 'fa-star'],
      ['Now watching', '#f2w-current-watching-panel', 'fa-circle-play'],
      ['Badges', '#v16-profile-badges-panel', 'fa-award']
    ];
    nav.innerHTML = items.map(([label, href, icon], index) =>
      '<a class="f2w-v263-nav-link' + (index === 0 ? ' active' : '') +
      '" href="' + href + '" data-target="' + href.slice(1) + '">' +
      '<i class="fa-solid ' + icon + '" aria-hidden="true"></i><span>' + label + '</span></a>'
    ).join('');
    hero.insertAdjacentElement('afterend', nav);

    nav.addEventListener('click', event => {
      const link = event.target.closest('a[data-target]');
      if (!link) return;
      const target = document.getElementById(link.dataset.target);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', location.pathname + location.search + '#' + link.dataset.target);
    });

    const targets = items.map(item => document.getElementById(item[1].slice(1))).filter(Boolean);
    if ('IntersectionObserver' in window && targets.length) {
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        $$('.f2w-v263-nav-link', nav).forEach(link =>
          link.classList.toggle('active', link.dataset.target === visible.target.id)
        );
      }, { rootMargin: '-110px 0px -62% 0px', threshold: [0, .12, .35, .6] });
      targets.forEach(target => observer.observe(target));
    }
  }

  function buildDashboard() {
    if (document.getElementById('f2w-profile-dashboard')) return;
    const overview = $('.profile-v16-overview');
    const favorites = $('#profile-favorites-section');
    const ratings = $('#f2w-v217-ratings-panel');
    const watching = $('#f2w-current-watching-panel');
    const badges = $('#v16-profile-badges-panel');
    const lab = $('#f2w-profile-lab');
    const insertionPoint = overview || $('#profile-hero');
    if (!insertionPoint || !favorites) return;

    const dashboard = document.createElement('div');
    dashboard.id = 'f2w-profile-dashboard';
    dashboard.className = 'f2w-v263-dashboard';

    const main = document.createElement('div');
    main.className = 'f2w-v263-main-column';
    main.id = 'f2w-v263-main-column';

    const side = document.createElement('aside');
    side.className = 'f2w-v263-side-column';
    side.id = 'f2w-v263-side-column';
    side.setAttribute('aria-label', 'Profile highlights');

    insertionPoint.insertAdjacentElement('afterend', dashboard);
    dashboard.append(main, side);
    main.append(favorites);
    if (ratings) main.append(ratings);
    [watching, badges, lab].filter(Boolean).forEach(section => side.append(section));

    root.classList.add('f2w-v263-ready');
  }

  function createSpotlight() {
    if (document.getElementById('f2w-v263-spotlight')) return;
    const side = $('#f2w-v263-side-column');
    if (!side) return;

    const card = document.createElement('section');
    card.id = 'f2w-v263-spotlight';
    card.className = 'f2w-v263-spotlight';
    card.innerHTML =
      '<div class="f2w-v263-spotlight-head">' +
        '<div><span class="f2w-v263-eyebrow">THE WATCH PROFILE</span><h2>Personal picks</h2></div>' +
        '<button type="button" id="f2w-v263-copy-taste" title="Copy profile taste snapshot"><i class="fa-regular fa-copy" aria-hidden="true"></i></button>' +
      '</div>' +
      '<div id="f2w-v263-status" class="f2w-v263-status" hidden></div>' +
      '<blockquote id="f2w-v263-quote" class="f2w-v263-quote" hidden></blockquote>' +
      '<div class="f2w-v263-picks">' +
        '<div class="f2w-v263-pick" id="f2w-v263-movie-pick"><span class="f2w-v263-pick-label">FAVOURITE MOVIE</span><strong id="f2w-v263-movie-title">Not set</strong></div>' +
        '<div class="f2w-v263-pick" id="f2w-v263-tv-pick"><span class="f2w-v263-pick-label">FAVOURITE SERIES</span><strong id="f2w-v263-tv-title">Not set</strong></div>' +
      '</div>' +
      '<div class="f2w-v263-profile-facts" id="f2w-v263-profile-facts"></div>' +
      '<div class="f2w-v263-genres-wrap"><span class="f2w-v263-pick-label">GENRE DNA</span><div id="f2w-v263-genres" class="f2w-v263-genres"></div></div>';
    side.prepend(card);

    $('#f2w-v263-copy-taste', card).addEventListener('click', async () => {
      const p = profileData() || {};
      const username = String(p.username || $('#profile-username-line')?.textContent || '').replace(/^@/, '').trim();
      const genres = Array.isArray(p.favorite_genres) ? p.favorite_genres : [];
      const summary = [
        (p.display_name || username || 'Flix2Watch member') + (username ? ' (@' + username + ')' : ''),
        p.profile_quote ? '"' + p.profile_quote + '"' : '',
        p.favorite_movie_text ? 'Favourite movie: ' + p.favorite_movie_text : '',
        p.favorite_tv_text ? 'Favourite series: ' + p.favorite_tv_text : '',
        genres.length ? 'Favourite genres: ' + genres.join(', ') : '',
        p.location ? 'Location: ' + p.location : '',
        p.status_text ? 'Status: ' + p.status_text : '',
        location.origin + '/profile/@' + encodeURIComponent(username)
      ].filter(Boolean).join('\n');
      toast(await copyText(summary) ? 'Taste snapshot copied.' : 'Could not copy the taste snapshot.');
    });
  }

  function safePosterPath(path) {
    const value = String(path || '').trim();
    if (!/^\/[A-Za-z0-9_./-]+$/.test(value)) return '';
    return 'https://image.tmdb.org/t/p/w342' + value;
  }

  function updateSpotlight() {
    const card = document.getElementById('f2w-v263-spotlight');
    if (!card) return;
    const p = profileData();
    const status = $('#f2w-v263-status', card);
    const quote = $('#f2w-v263-quote', card);
    const movieTitle = $('#f2w-v263-movie-title', card);
    const tvTitle = $('#f2w-v263-tv-title', card);
    const moviePick = $('#f2w-v263-movie-pick', card);
    const facts = $('#f2w-v263-profile-facts', card);
    const genreHost = $('#f2w-v263-genres', card);

    const statusText = String(p?.status_text || '').trim();
    status.hidden = !statusText;
    status.textContent = statusText;
    const quoteText = String(p?.profile_quote || '').trim();
    quote.hidden = !quoteText;
    quote.textContent = quoteText ? '“' + quoteText + '”' : '';

    const movie = String(p?.favorite_movie_text || '').trim();
    const tv = String(p?.favorite_tv_text || '').trim();
    movieTitle.textContent = movie || 'Not set';
    tvTitle.textContent = tv || 'Not set';
    const poster = safePosterPath(p?.favorite_movie_poster_path);
    moviePick.classList.toggle('has-poster', Boolean(poster));
    if (poster) moviePick.style.setProperty('--f2w-v263-poster', 'url("' + poster + '")');
    else moviePick.style.removeProperty('--f2w-v263-poster');

    facts.innerHTML = '';
    const details = [
      ['PRONOUNS', p?.pronouns],
      ['LOCATION', p?.location]
    ].filter(item => String(item[1] || '').trim());
    details.forEach(([label, value]) => {
      const line = document.createElement('div');
      line.className = 'f2w-v263-fact';
      const small = document.createElement('span');
      small.textContent = label;
      const strong = document.createElement('strong');
      strong.textContent = String(value).trim();
      line.append(small, strong);
      facts.append(line);
    });

    genreHost.innerHTML = '';
    const genres = Array.isArray(p?.favorite_genres) ? p.favorite_genres.filter(Boolean).slice(0, 8) : [];
    genres.forEach(genre => {
      const chip = document.createElement('span');
      chip.className = 'f2w-v263-genre-chip';
      chip.textContent = genre;
      genreHost.append(chip);
    });
    if (!genres.length) {
      const empty = document.createElement('span');
      empty.className = 'f2w-v263-muted';
      empty.textContent = 'No genres added yet.';
      genreHost.append(empty);
    }
  }

  function addCollectionActions() {
    const host = document.querySelector('#f2w-v261-collection-tools .f2w-v261-tools-actions');
    if (!host || document.getElementById('f2w-v263-copy-watchlist')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'f2w-v263-copy-watchlist';
    button.className = 'f2w-v261-icon-btn f2w-v263-copy-list';
    button.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy list';
    button.addEventListener('click', async () => {
      const grid = $('#profile-favorites-grid');
      const cards = $$('.profile-fav-card', grid).filter(card => !card.classList.contains('f2w-v261-hidden'));
      const lines = cards.map(card => {
        const title = $('.profile-fav-title', card)?.textContent?.trim() || 'Untitled';
        const type = $('.profile-fav-type', card)?.textContent?.trim() || 'Title';
        return '- ' + title + ' (' + type + ')';
      });
      if (!lines.length) { toast('There are no visible titles to copy.'); return; }
      const username = String(profileData()?.username || '').trim();
      const text = ['Flix2Watch watchlist' + (username ? ' — @' + username : ''), ...lines].join('\n');
      toast(await copyText(text) ? 'Visible watchlist copied.' : 'Could not copy the watchlist.');
    });
    host.append(button);
  }

  function updateMembersLink() {
    const link = document.getElementById('f2w-v261-directory');
    if (link) link.href = '/users/search/';
  }

  function observeProfileData() {
    const refresh = () => updateSpotlight();
    ['#profile-name', '#profile-bio', '#profile-username-line', '#v202-public-genres'].forEach(selector => {
      const node = $(selector);
      if (!node || node.dataset.f2wV263Observed) return;
      node.dataset.f2wV263Observed = '1';
      new MutationObserver(() => refresh()).observe(node, { childList: true, characterData: true, subtree: true, attributes: true });
    });
    refresh();
    window.addEventListener('pageshow', refresh, { passive: true });
  }

  function boot() {
    addSectionNavigation();
    buildDashboard();
    createSpotlight();
    addCollectionActions();
    updateMembersLink();
    observeProfileData();
    if (typeof viewedProfile !== 'undefined' && viewedProfile) updateSpotlight();
    // Sections may render after the profile data arrives; the observers above
    // refresh only the local readout and do not issue any database requests.
  }

  boot();
})();
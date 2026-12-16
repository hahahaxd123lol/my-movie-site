(() => {
  'use strict';
  if (window.__f2wProfileOwnerGuardV267) return;
  window.__f2wProfileOwnerGuardV267 = true;

  const $ = (selector) => document.querySelector(selector);
  const getProfile = () => {
    try {
      return typeof viewedProfile !== 'undefined' && viewedProfile ? viewedProfile : null;
    } catch (_) { return null; }
  };
  const profileId = () => String(getProfile()?.user_id || '').trim();
  const client = () => window.chatSupabase || window.f2wSupabase || window.supabaseClient || null;

  // The main profile page hydrates this from Supabase's persisted session.
  // Use it for button visibility; writes still perform fresh Auth/RLS checks.
  function knownSignedInUser() {
    try {
      if (typeof currentUser !== 'undefined' && currentUser?.id) return currentUser;
    } catch (_) {}
    return null;
  }

  let authorised = false;
  let activeProfileId = '';
  let verificationRun = 0;
  let lastVerifiedProfileId = null;
  let scheduleQueued = false;

  function hideOwnerControls() {
    authorised = false;
    document.body.classList.remove('f2w-v267-profile-owner');
    document.body.classList.remove('profile-authenticated-owner');

    const edit = $('#v199-edit-profile-btn');
    if (edit) edit.hidden = true;

    [
      '.avatar-edit-label',
      '.profile-edit-panel',
      '.profile-private-control',
      '.avatar-upload-button',
      '#profile-avatar-upload',
      '#profile-avatar-input',
      '#profile-edit-controls'
    ].forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => {
        if ('hidden' in node) node.hidden = true;
      });
    });

    $('#f2w-v264-completion')?.remove();

    const modal = $('#v199-profile-editor');
    if (modal && !modal.hidden) {
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  function showOwnerControls() {
    authorised = true;
    document.body.classList.add('f2w-v267-profile-owner');
    document.body.classList.add('profile-authenticated-owner');

    const edit = $('#v199-edit-profile-btn');
    if (edit) edit.hidden = false;

    [
      '.avatar-edit-label',
      '.profile-edit-panel',
      '.profile-private-control'
    ].forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => {
        node.hidden = false;
      });
    });
  }

  async function verifyOwner(sessionUserHint = null) {
    const run = ++verificationRun;
    const wantedProfileId = profileId();

    if (!wantedProfileId) {
      activeProfileId = '';
      lastVerifiedProfileId = null;
      hideOwnerControls();
      return false;
    }

    if (activeProfileId !== wantedProfileId) {
      activeProfileId = wantedProfileId;
      lastVerifiedProfileId = null;
      hideOwnerControls();
    }

    if (lastVerifiedProfileId === wantedProfileId) return authorised;

    const auth = client()?.auth;
    if (!auth?.getSession) {
      lastVerifiedProfileId = wantedProfileId;
      hideOwnerControls();
      return false;
    }

    try {
      // Prefer the in-memory identity already hydrated by the profile page.
      // Fall back to getSession(), which reads the persisted session without
      // the extra Auth-server round trip made by getUser().
      let sessionUser = sessionUserHint?.id ? sessionUserHint : knownSignedInUser();
      if (!sessionUser?.id) {
        const { data, error } = await auth.getSession();
        if (run !== verificationRun) return false;
        if (error) throw error;
        sessionUser = data?.session?.user || null;
      }
      if (run !== verificationRun) return false;

      const latestProfileId = profileId();
      if (latestProfileId !== wantedProfileId) {
        scheduleSync();
        return false;
      }

      const sessionUserId = String(sessionUser?.id || '').trim();
      const ok = Boolean(sessionUserId) && sessionUserId === wantedProfileId;
      lastVerifiedProfileId = wantedProfileId;

      if (ok) showOwnerControls();
      else hideOwnerControls();

      return ok;
    } catch (error) {
      if (run === verificationRun) {
        lastVerifiedProfileId = wantedProfileId;
        hideOwnerControls();
      }
      console.warn('Profile owner guard blocked edit controls:', error?.message || error);
      return false;
    }
  }

  function scheduleSync() {
    if (scheduleQueued) return;
    scheduleQueued = true;
    queueMicrotask(() => {
      scheduleQueued = false;
      const current = profileId();
      if (current !== activeProfileId) void verifyOwner();
      else if (!lastVerifiedProfileId && current) void verifyOwner();
    });
  }

  // CSS also blocks controls when a stale or older script tries to reveal them.
  const style = document.createElement('style');
  style.id = 'f2w-profile-owner-guard-v267-css';
  style.textContent = `
    body:not(.f2w-v267-profile-owner) #v199-edit-profile-btn,
    body:not(.f2w-v267-profile-owner) .avatar-edit-label,
    body:not(.f2w-v267-profile-owner) .profile-edit-panel,
    body:not(.f2w-v267-profile-owner) .profile-private-control,
    body:not(.f2w-v267-profile-owner) #profile-avatar-upload,
    body:not(.f2w-v267-profile-owner) #profile-avatar-input,
    body:not(.f2w-v267-profile-owner) #profile-edit-controls,
    body:not(.f2w-v267-profile-owner) #f2w-v264-completion,
    body:not(.f2w-v267-profile-owner) #v199-profile-editor {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
    body.f2w-v267-profile-owner #v199-profile-editor:not([hidden]) {
      display: flex !important;
      visibility: visible !important;
      pointer-events: auto !important;
    }
  `;
  document.head.appendChild(style);

  // Reject editor actions unless this exact profile was verified against Auth.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const protectedControl = target.closest(
      '#v199-edit-profile-btn, #f2w-v264-edit-profile, .avatar-edit-label, #profile-avatar-upload, #profile-private-toggle, #v199-editor-save'
    );
    if (!protectedControl) return;
    const currentProfileId = profileId();
    const stillVerified = Boolean(
      authorised &&
      currentProfileId &&
      currentProfileId === activeProfileId &&
      lastVerifiedProfileId === currentProfileId &&
      document.body.classList.contains('f2w-v267-profile-owner')
    );
    if (stillVerified) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    hideOwnerControls();
    if (currentProfileId && currentProfileId !== activeProfileId) {
      activeProfileId = currentProfileId;
      lastVerifiedProfileId = null;
      void verifyOwner();
    }
  }, true);

  const profileRoot = $('#profile-root');
  if (profileRoot && 'MutationObserver' in window) {
    const observer = new MutationObserver(scheduleSync);
    observer.observe(profileRoot, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-username', 'class']
    });
  }

  const auth = client()?.auth;
  auth?.onAuthStateChange?.((_event, session) => {
    lastVerifiedProfileId = null;
    hideOwnerControls();
    if (!session?.user) return;
    void verifyOwner(session.user);
  });

  window.addEventListener('pageshow', () => {
    lastVerifiedProfileId = null;
    hideOwnerControls();
    void verifyOwner();
  });
  window.addEventListener('focus', () => {
    lastVerifiedProfileId = null;
    void verifyOwner();
  }, { passive: true });

  hideOwnerControls();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void verifyOwner(), { once: true });
  } else {
    void verifyOwner();
  }
})();

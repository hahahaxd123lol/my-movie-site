/* F2W public chat permanently retired. */
(()=>{
  'use strict';
  const selectors=[
    '.chat-button','[data-open-chat]','a[href="/chat/"]','a[href="/chat"]',
    '#chat-modal','.chat-modal','.global-chat','.global-chat-box','#global-chat',
    '#global-chat-box','[data-public-chat]','.public-chat','.public-chat-box',
    '.chat-widget','.chat-launcher','.v17-chat-hub','[data-chat-panel]',
    '#dm-modal','.dm-modal','.direct-message-modal','#panel-chat',
    '.owner-chat-auth','.chat-online-dot','.chat-status-dot'
  ];
  function removeRetiredChat(){
    try{document.querySelectorAll(selectors.join(',')).forEach(el=>el.remove())}catch{}
    try{
      document.querySelectorAll('a[href],button').forEach(el=>{
        const href=el.getAttribute('href')||'';
        const label=(el.textContent||'').trim().toLowerCase();
        if(href==='/chat/'||href==='/chat'||label==='chat')el.remove();
      });
    }catch{}
  }
  for(const name of ['openChat','openGlobalChat','goChat','sendChatMessage','switchChatMode','closeChat']){
    try{window[name]=()=>false}catch{}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',removeRetiredChat,{once:true});
  else removeRetiredChat();
  try{new MutationObserver(removeRetiredChat).observe(document.documentElement,{subtree:true,childList:true})}catch{}
})();

/* F2W responsive navigation stability v9 */
(()=>{
  'use strict';
  function tools(){return document.querySelector('body.f2w-main-page > header > .header-tools')||document.querySelector('header > .header-tools');}
  function toggle(){
    const el=tools(); if(!el)return;
    const on=!el.classList.contains('mobile-open');
    el.classList.toggle('mobile-open',on);
    const b=document.querySelector('.f2w-mobile-nav-toggle');
    if(b)b.setAttribute('aria-expanded',on?'true':'false');
  }
  function close(){
    const el=tools(); if(el)el.classList.remove('mobile-open');
    const b=document.querySelector('.f2w-mobile-nav-toggle');
    if(b)b.setAttribute('aria-expanded','false');
  }
  window.toggleF2WMobileMenu=toggle;
  window.closeF2WMobileMenu=close;
  let lastWide=innerWidth>1180;
  const settle=()=>{
    const wide=innerWidth>1180;
    if(wide!==lastWide || wide) close();
    lastWide=wide;
  };
  addEventListener('orientationchange',()=>{close();setTimeout(settle,80);setTimeout(settle,350);},{passive:true});
  addEventListener('resize',settle,{passive:true});
  document.addEventListener('click',e=>{
    if(innerWidth>1180)return;
    const el=tools(); if(!el?.classList.contains('mobile-open'))return;
    if(e.target.closest('.f2w-mobile-nav-toggle'))return;
    if(e.target.closest('.header-tools a')) close();
  },true);
})();

// f2w-force-save:device-stability-v9:20260831-205349
 

/* F2W v13 — mobile auth handoff
   Close hamburger dropdown immediately before the site's existing auth handler runs. */
(() => {
  'use strict';

  function isAuthTrigger(el) {
    if (!el) return false;
    if (el.matches('#header-login-btn,#header-signup-btn')) return true;
    const oc = el.getAttribute?.('onclick') || '';
    return /openHeaderAuth\s*\(\s*['"](?:login|signup)['"]\s*\)/i.test(oc);
  }

  function closeMenuNow() {
    try {
      if (typeof window.closeF2WMobileMenu === 'function') {
        window.closeF2WMobileMenu();
      } else {
        document.querySelectorAll('.header-tools.mobile-open').forEach(el => el.classList.remove('mobile-open'));
        document.querySelectorAll('.f2w-mobile-nav-toggle').forEach(btn => btn.setAttribute('aria-expanded','false'));
      }
    } catch (_) {}
  }

  // Capture phase = dropdown disappears before the existing button onclick opens the modal.
  document.addEventListener('pointerdown', e => {
    const trigger = e.target.closest?.('button,a');
    if (isAuthTrigger(trigger)) closeMenuNow();
  }, true);

  document.addEventListener('click', e => {
    const trigger = e.target.closest?.('button,a');
    if (isAuthTrigger(trigger)) closeMenuNow();
  }, true);
})();

// f2w-force-save:mobile-auth-handoff-v13:1788211530
// f2w-force-save:remove-nettools-v14:1788211808:global-header-chat-v1.js
 

/* F2W v15 — universal bottom legal navigation */
(() => {
  'use strict';
  const links = [
    ['/privacy/','Privacy'],
    ['/terms/','Terms & Conditions'],
    ['/removal-requests/','Removal Requests'],
    ['/law-enforcement/','Law Enforcement'],
    ['/copyright/','Copyright / DMCA'],
    ['/support/','Support']
  ];
  function mountLegalFooter() {
    if (document.getElementById('f2w-legal-footer')) return;
    const footer=document.createElement('footer');
    footer.id='f2w-legal-footer';
    footer.className='f2w-legal-footer';
    footer.innerHTML=`<div class="f2w-legal-footer-inner">
      <div class="f2w-legal-footer-brand">
        <img src="/flix2watch-logo-red-v34.png" alt="">
        <span>© ${new Date().getFullYear()} Flix2Watch</span>
      </div>
      <nav class="f2w-legal-footer-links" aria-label="Legal and policy links">
        ${links.map(([href,label])=>`<a href="${href}">${label}</a>`).join('')}
      </nav>
    </div>`;
    document.body.appendChild(footer);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountLegalFooter,{once:true});
  else mountLegalFooter();
})();
// f2w-force-save:universal-legal-footer-v15:1788212347
// f2w-force-save:chat-route-v16:1788212934
 

 

/* F2W v19 — non-mutating header stability */
(() => {
  'use strict';
  document.addEventListener('pointerdown',e=>{
    const control=e.target.closest?.('body.f2w-main-page > header a, body.f2w-main-page > header button');
    if(!control)return;
    control.style.transform='none';
  },true);
})();
// f2w-force-save:header-stability-v19:1788214305
 

/* F2W v23 — guarantee Chat pulse exists on every header instance */
(() => {
  'use strict';
  function ensureChatDot() {
    document.querySelectorAll('body.f2w-main-page > header .chat-button').forEach(button=>{
      if(button.querySelector('.chat-online-dot'))return;
      const dot=document.createElement('span');
      dot.className='chat-online-dot';
      dot.setAttribute('aria-hidden','true');
      button.appendChild(dot);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureChatDot,{once:true});
  else ensureChatDot();
  new MutationObserver(ensureChatDot).observe(document.documentElement,{childList:true,subtree:true});
})();
// f2w-force-save:chat-dot-guard-v23:178821-v23-dot-guard
 

/* F2W v24 — instant top-navigation prefetch */
(() => {
  'use strict';
  const prefetched=new Set();

  function prefetch(url) {
    try {
      const u=new URL(url,location.href);
      if(u.origin!==location.origin||u.href===location.href||prefetched.has(u.href))return;
      prefetched.add(u.href);
      const link=document.createElement('link');
      link.rel='prefetch';
      link.href=u.href;
      link.as='document';
      document.head.appendChild(link);
    } catch {}
  }

  function headerTargets() {
    document.querySelectorAll('body.f2w-main-page > header a[href]').forEach(a=>prefetch(a.href));
    ['/home/','/favorites/','/support/','/profile/','/chat/','/leaderboard/'].forEach(prefetch);
    try {
      const username=localStorage.getItem('f2w_profile_username_v24');
      if(username)prefetch(`/profile/@${encodeURIComponent(username)}`);
    } catch {}
  }

  document.addEventListener('pointerover',e=>{
    const link=e.target.closest?.('body.f2w-main-page > header a[href]');
    if(link)prefetch(link.href);
  },{passive:true});

  document.addEventListener('pointerdown',e=>{
    const btn=e.target.closest?.('#favorites-nav-btn,#support-nav-btn,#profile-nav-btn');
    if(!btn)return;
    if(btn.id==='favorites-nav-btn')prefetch('/favorites/');
    if(btn.id==='support-nav-btn')prefetch('/support/');
    if(btn.id==='profile-nav-btn'){
      try {
        const username=localStorage.getItem('f2w_profile_username_v24');
        if(username)prefetch(`/profile/@${encodeURIComponent(username)}`);
      } catch {}
    }
  },{passive:true,capture:true});

  if('requestIdleCallback' in window)requestIdleCallback(headerTargets,{timeout:900});
  else setTimeout(headerTargets,250);
})();

// f2w-force-save:fast-nav-prefetch-v24:1788215534
 

/* F2W v26 — page fade state recovery */
(() => {
  'use strict';
  const ready=()=>{
    const root=document.documentElement;
    root.classList.remove('f2w-page-enter');
    root.classList.add('f2w-page-ready');
  };
  window.addEventListener('pageshow',ready,{passive:true});
  if(document.readyState!=='loading')ready();
})();
// f2w-force-save:fade-state-v26:1788216027
 

/* F2W v33 — navigation warmup + low-overhead performance */
(() => {
  'use strict';

  const warmed=new Set();
  function warm(href){
    try{
      const u=new URL(href,location.href);
      if(u.origin!==location.origin || warmed.has(u.pathname+u.search) || u.href===location.href)return;
      warmed.add(u.pathname+u.search);

      const link=document.createElement('link');
      link.rel='prefetch';
      link.href=u.href;
      link.fetchPriority='low';
      document.head.appendChild(link);
    }catch{}
  }

  const common=[
    '/home/','/watch/','/favorites/','/profile/','/support/',
    '/chat/','/leaderboard/','/users/'
  ];

  const run=()=>{
    common.forEach(warm);
    document.querySelectorAll('body.f2w-main-page > header a[href]').forEach(a=>warm(a.href));
  };

  if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:800});
  else setTimeout(run,180);

  document.addEventListener('pointerover',e=>{
    const a=e.target.closest?.('a[href]');
    if(a)warm(a.href);
  },{passive:true});

  // Let the browser reuse already-loaded documents/resources when navigating back/forward.
  window.addEventListener('pageshow',()=>{
    document.documentElement.classList.remove('f2w-page-enter');
    document.documentElement.classList.add('f2w-page-ready');
  },{passive:true});
})();
// f2w-force-save:navigation-warmup-v33:1788217440
 

/* F2W unified sitewide service worker registration */
(() => {
  'use strict';
  if(!('serviceWorker' in navigator))return;
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('/sw.js',{scope:'/'})
      .catch(error=>console.warn('F2W service worker registration failed:',error));
  },{once:true,passive:true});
})();
// f2w-force-save:service-worker-register-v34:1788217565
 

/* F2W v44 — useful logged-out header buttons */
(() => {
  'use strict';

  function guestHeaderActions(){
    const body=document.body;
    if(!body||body.classList.contains('f2w-authenticated'))return;

    const login=document.getElementById('header-login-btn');
    const signup=document.getElementById('header-signup-btn');
    const fav=document.getElementById('favorites-nav-btn');
    const profile=document.getElementById('profile-nav-btn');
    const support=document.getElementById('support-nav-btn');

    // Guest controls occupy the same fixed slots as Favorites and Profile
    // when signed in. Never show both pairs at once.
    [login,signup].forEach(el=>{
      if(el){el.hidden=false;el.style.display='flex';}
    });
    [fav,profile].forEach(el=>{
      if(el){el.hidden=false;el.style.display='none';}
    });

    if(support){
      support.hidden=false;
      support.style.display='flex';
      support.onclick=()=>{ location.href='/support/'; };
    }
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',guestHeaderActions,{once:true});
  }else{
    guestHeaderActions();
  }

  window.addEventListener('pageshow',guestHeaderActions,{passive:true});
})();
// f2w-force-save:guest-header-actions-v44:1788219651
 

/* ============================================================
   F2W v50 — SITEWIDE CHAT PRELOAD / CONNECTION WARMUP
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wChatWarmupV50)return;
  window.__f2wChatWarmupV50=true;

  const addLink=(rel,href,extra={})=>{
    try{
      if(document.head.querySelector(`link[rel="${rel}"][href="${href}"]`))return;
      const l=document.createElement('link');
      l.rel=rel;l.href=href;
      Object.assign(l,extra);
      document.head.appendChild(l);
    }catch{}
  };

  function warmChat(){
    // Warm the chat page HTML + shared same-origin resources.
    addLink('prefetch','/chat/');
    addLink('prefetch','/chat/index.html');

    // Warm Supabase DNS/TLS early.
    addLink('preconnect','https://viqufxlcxwgboyxbdhjb.supabase.co',{crossOrigin:'anonymous'});
    addLink('dns-prefetch','//viqufxlcxwgboyxbdhjb.supabase.co');

    // Resolve auth session early so /chat/ doesn't spend the first seconds discovering auth.
    try{
      const client=window.chatSupabase||window.supabaseClient||window.f2wSupabase;
      client?.auth?.getSession?.().catch?.(()=>{});
    }catch{}

    // v160: no REST HEAD warmup; preconnect is enough and costs no database request.
  }

  if('requestIdleCallback' in window)requestIdleCallback(warmChat,{timeout:700});
  else setTimeout(warmChat,120);

  // Hover/touch on Chat forces another warm pass immediately.
  document.addEventListener('pointerover',e=>{
    if(e.target.closest?.('.chat-button,[href="/chat/"],[href="/chat"]'))warmChat();
  },{passive:true});

  document.addEventListener('pointerdown',e=>{
    if(e.target.closest?.('.chat-button,[href="/chat/"],[href="/chat"]'))warmChat();
  },{capture:true,passive:true});
})();
// f2w-force-save:chat-preload-v50:1788220357

/* ============================================================
   F2W v56 — SITE-WIDE AUTH RESTORE
   One working Login/Create Account flow on every page.
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wAuthRestoreV56)return;
  window.__f2wAuthRestoreV56=true;

  const SUPABASE_URL='https://viqufxlcxwgboyxbdhjb.supabase.co';
  const SUPABASE_KEY='sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge';
  let fallbackClient=null;
  let mode='login';
  let swipeStartX=null;

  function client(){
    try{if(window.chatSupabase?.auth)return window.chatSupabase;}catch{}
    try{if(window.f2wSupabase?.auth)return window.f2wSupabase;}catch{}
    try{if(window.supabaseClient?.auth)return window.supabaseClient;}catch{}
    try{
      if(!fallbackClient && window.supabase?.createClient){
        fallbackClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      }
    }catch{}
    return fallbackClient;
  }

  function ensureModal(){
    let modal=document.getElementById('account-modal');
    if(modal)return modal;

    modal=document.createElement('div');
    modal.className='account-modal f2w-auth-modal-v56';
    modal.id='account-modal';
    modal.innerHTML=`
      <div class="account-card f2w-auth-card-v56" role="dialog" aria-modal="true" aria-labelledby="f2w-auth-title-v56">
        <div class="account-header">
          <div>
            <div class="account-title" id="f2w-auth-title-v56"><i class="fa-solid fa-user"></i> Account</div>
            <div class="account-subtitle">FLIX2WATCH ACCOUNT</div>
          </div>
          <button class="chat-close f2w-auth-close-v56" type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="account-body">
          <div id="account-logged-out">
            <div class="account-tabs f2w-auth-tabs-v56">
              <button class="account-tab active" id="account-login-tab" type="button">Log In</button>
              <button class="account-tab" id="account-signup-tab" type="button">Create Account</button>
            </div>
            <div class="f2w-auth-slider-v56">
              <div class="f2w-auth-pane-v56" id="f2w-auth-pane-v56">
                <div id="account-username-wrap" style="display:none">
                  <label class="account-label">USERNAME</label>
                  <input class="account-input" id="account-username" maxlength="30" autocomplete="username" placeholder="Choose your username">
                  <div class="f2w-auth-hint-v56">2–30 letters or numbers only.</div>
                </div>
                <label class="account-label" id="account-email-label">USERNAME OR EMAIL</label>
                <input class="account-input" id="account-email" type="text" autocomplete="username" placeholder="Username or email">
                <label class="account-label">PASSWORD</label>
                <input class="account-input" id="account-password" type="password" autocomplete="current-password" placeholder="Password">
                <div id="account-confirm-wrap" style="display:none">
                  <label class="account-label">CONFIRM PASSWORD</label>
                  <input class="account-input" id="account-confirm" type="password" autocomplete="new-password" placeholder="Repeat password">
                </div>
                <button class="account-primary" id="account-submit" type="button">Log In</button>
                <div class="f2w-oauth-block">
                  <div class="f2w-oauth-divider"><span>or continue with</span></div>
                  <div class="f2w-oauth-grid">
                    <button class="f2w-oauth-btn google" type="button" data-provider="google"><i class="fa-brands fa-google"></i> <span class="f2w-oauth-label">Sign in with Google</span></button>
                    <button class="f2w-oauth-btn discord" type="button" data-provider="discord"><i class="fa-brands fa-discord"></i> <span class="f2w-oauth-label">Sign in with Discord</span></button>
                  </div>
                </div>
                <div class="account-message" id="account-message"></div>
              </div>
            </div>
          </div>
          <div id="account-logged-in" style="display:none"></div>
        </div>
      </div>`;
    document.body.appendChild(modal);
    bindModal(modal);
    return modal;
  }

  function setMessage(message,error=false){
    const el=document.getElementById('account-message');
    if(!el)return;
    el.textContent=String(message||'');
    el.style.color=error?'#ff7782':'#94a3b8';
  }

  window.f2wSetAuthMessage=setMessage;

  function setMode(next){
    mode=next==='signup'?'signup':'login';
    const login=document.getElementById('account-login-tab');
    const signup=document.getElementById('account-signup-tab');
    const userWrap=document.getElementById('account-username-wrap');
    const confirmWrap=document.getElementById('account-confirm-wrap');
    const emailLabel=document.getElementById('account-email-label');
    const submit=document.getElementById('account-submit');
    const password=document.getElementById('account-password');

    login?.classList.toggle('active',mode==='login');
    signup?.classList.toggle('active',mode==='signup');
    if(userWrap)userWrap.style.display=mode==='signup'?'block':'none';
    if(confirmWrap)confirmWrap.style.display=mode==='signup'?'block':'none';
    if(emailLabel)emailLabel.textContent=mode==='signup'?'EMAIL':'USERNAME OR EMAIL';
    if(submit)submit.textContent=mode==='signup'?'Create Account':'Log In';
    if(password)password.autocomplete=mode==='signup'?'new-password':'current-password';

    document.querySelectorAll('#account-modal .f2w-oauth-btn.google .f2w-oauth-label')
      .forEach(el=>el.textContent=mode==='signup'?'Sign up with Google':'Sign in with Google');
    document.querySelectorAll('#account-modal .f2w-oauth-btn.discord .f2w-oauth-label')
      .forEach(el=>el.textContent=mode==='signup'?'Sign up with Discord':'Sign in with Discord');

    const pane=document.getElementById('f2w-auth-pane-v56');
    if(pane){
      pane.classList.remove('swipe-left','swipe-right');
      pane.classList.add(mode==='signup'?'swipe-left':'swipe-right');
      setTimeout(()=>pane.classList.remove('swipe-left','swipe-right'),220);
    }
    setMessage('');
  }

  function openAuth(next='login'){
    const modal=ensureModal();
    setMode(next);
    modal.classList.add('open');
    modal.removeAttribute('hidden');
    modal.style.display='flex';
    document.documentElement.classList.add('f2w-auth-open-v56');
    setTimeout(()=>{
      const id=mode==='signup'?'account-username':'account-email';
      document.getElementById(id)?.focus();
    },60);
  }

  function closeAuth(){
    const modal=document.getElementById('account-modal');

    if(modal){
      modal.classList.remove(
        'open',
        'f2w-auth-v67',
        'f2w-auth-hard-open-v58',
        'f2w-auth-modal-open-v60'
      );
      modal.style.removeProperty('display');
      modal.setAttribute('aria-hidden','true');
      modal.setAttribute('inert','');
    }

    // Clean every historical auth scroll/backdrop lock.
    document.documentElement.classList.remove(
      'f2w-auth-open-v56',
      'f2w-auth-v67-open'
    );
    document.body?.classList.remove(
      'f2w-auth-v67-open'
    );

    document.documentElement.style.removeProperty('overflow');
    document.documentElement.style.removeProperty('height');

    if(document.body){
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('position');
      document.body.style.removeProperty('top');
      document.body.style.removeProperty('left');
      document.body.style.removeProperty('right');
      document.body.style.removeProperty('width');
      document.body.style.removeProperty('min-height');
    }

    // /users/ can place the account modal in a native top-layer dialog.
    const dialog=document.getElementById('f2w-users-auth-dialog-v73');
    if(dialog){
      try{ if(dialog.open) dialog.close(); }catch{}
      dialog.removeAttribute('open');
    }
  }

  async function submit(){
    const c=client();
    if(!c?.auth){
      setMessage('Authentication is still loading. Try again in a moment.',true);
      return;
    }

    const identifier=String(document.getElementById('account-email')?.value||'').trim();
    const password=String(document.getElementById('account-password')?.value||'');
    const confirm=String(document.getElementById('account-confirm')?.value||'');
    const username=String(document.getElementById('account-username')?.value||'').trim();
    const button=document.getElementById('account-submit');

    if(mode==='signup'){
      if(!/^[A-Za-z0-9]{2,30}$/.test(username)){
        setMessage('Username must be 2–30 letters or numbers.',true);return;
      }
      if(!identifier.includes('@')){
        setMessage('Enter a valid email address.',true);return;
      }
      if(password.length<6){
        setMessage('Password must be at least 6 characters.',true);return;
      }
      if(password!==confirm){
        setMessage('Passwords do not match.',true);return;
      }
    }else{
      if(!identifier||!password){
        setMessage('Enter your username/email and password.',true);return;
      }
    }

    if(button){
      button.disabled=true;
      button.dataset.f2wBusy='1';
      button.dataset.f2wOriginalText=button.textContent||'';
      button.innerHTML=mode==='signup'
        ? '<i class="fa-solid fa-circle-notch fa-spin"></i> Creating account…'
        : '<i class="fa-solid fa-circle-notch fa-spin"></i> Logging in…';
    }

    setMessage(mode==='signup'?'Creating your account…':'Logging you in…');

    try{
      let authenticatedUser=null;
      let authenticatedSession=null;

      if(mode==='login'){
        let result;
        if(typeof window.f2wLoginIdentifier==='function'){
          result=await window.f2wLoginIdentifier(identifier,password);
        }else{
          result=await c.auth.signInWithPassword({email:identifier,password});
        }

        if(result?.error)throw result.error;

        authenticatedUser=result?.data?.user||null;
        authenticatedSession=result?.data?.session||null;

        if(!authenticatedUser){
          const sessionResult=await c.auth.getSession();
          authenticatedSession=authenticatedSession||sessionResult?.data?.session||null;
          authenticatedUser=authenticatedSession?.user||null;
        }

        if(!authenticatedUser){
          throw new Error('Login succeeded but the account session could not be loaded.');
        }

        setMessage('Logged in successfully.');
      }else{
        const guard=window.__f2wAbuseGuard;
        if(guard?.preflight)await guard.preflight();

        const {data,error}=await c.auth.signUp({
          email:identifier,
          password,
          options:{data:{username,chat_alias:username}}
        });
        if(error)throw error;

        authenticatedUser=data?.user||null;
        authenticatedSession=data?.session||null;

        if(data?.session){
          try{
            await c.from('profiles').upsert({
              user_id:data.user.id,
              username,
              display_name:username
            },{onConflict:'user_id'});
          }catch{}

          setMessage('Account created and signed in.');
        }else{
          setMessage('Account created. Check your email if confirmation is required.');
          return;
        }
      }

      // Sync every site-wide auth UI BEFORE closing the modal.
      try{ window.currentUser=authenticatedUser||authenticatedSession?.user||null; }catch{}
      try{ await window.f2wRefreshAccountV70?.(); }catch{}
      try{ window.refreshAccountUI?.(); }catch{}

      // Notify page-specific gates (Watch, Chat, Favorites, etc.).
      window.dispatchEvent(new CustomEvent('f2w:auth-success',{
        detail:{
          mode,
          user:authenticatedUser||authenticatedSession?.user||null,
          session:authenticatedSession||null
        }
      }));

      // Do not reload the page. Reloading was racing the Watch overlay/player.
      closeAuth();

      // A second session read after close keeps auth state deterministic.
      try{
        const {data}=await c.auth.getSession();
        if(data?.session?.user){
          window.currentUser=data.session.user;
          window.dispatchEvent(new CustomEvent('f2w:auth-session-ready',{
            detail:{user:data.session.user,session:data.session}
          }));
        }
      }catch{}
    }catch(error){
      console.error('Flix2Watch authentication error:',error);

      const raw=String(error?.message||'').trim();
      let message=raw||'Authentication failed.';

      if(/invalid login credentials|invalid credentials|email or password/i.test(raw)){
        message='Incorrect username/email or password.';
      }else if(/email not confirmed/i.test(raw)){
        message='Confirm your email address before logging in.';
      }else if(/user already registered|already been registered/i.test(raw)){
        message='An account with that email already exists.';
      }else if(/rate limit|too many requests/i.test(raw)){
        message='Too many attempts. Wait a moment and try again.';
      }

      setMessage(message,true);
    }finally{
      if(button){
        button.disabled=false;
        delete button.dataset.f2wBusy;
        button.textContent=mode==='signup'?'Create Account':'Log In';
      }
    }
  }
  window.submitAccountAuth=submit;

  async function oauth(provider){
    const c=client();
    if(!c?.auth){setMessage('Authentication is still loading.',true);return;}
    try{
      const guard=window.__f2wAbuseGuard;
      if(guard?.preflight)await guard.preflight();
      const {error}=await c.auth.signInWithOAuth({
        provider,
        options:{redirectTo:location.href}
      });
      if(error)throw error;
    }catch(error){
      setMessage(error?.message||`${provider} login failed.`,true);
    }
  }

  function bindModal(modal){
    if(!modal||modal.dataset.f2wAuthBoundV56)return;
    modal.dataset.f2wAuthBoundV56='1';

    modal.addEventListener('click',e=>{
      if(e.target===modal)closeAuth();
    });
    modal.querySelector('.f2w-auth-close-v56,.chat-close')?.addEventListener('click',e=>{e.preventDefault();closeAuth();});
    modal.querySelector('#account-login-tab')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();setMode('login');},true);
    modal.querySelector('#account-signup-tab')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();setMode('signup');},true);
    modal.querySelector('#account-submit')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();submit();},true);

    modal.querySelectorAll('.f2w-oauth-btn').forEach(btn=>{
      btn.addEventListener('click',e=>{
        e.preventDefault();e.stopImmediatePropagation();
        const provider=btn.dataset.provider || (btn.classList.contains('discord')?'discord':'google');
        oauth(provider);
      },true);
    });

    const card=modal.querySelector('.account-card');
    card?.addEventListener('touchstart',e=>{swipeStartX=e.touches?.[0]?.clientX??null;},{passive:true});
    card?.addEventListener('touchend',e=>{
      if(swipeStartX==null)return;
      const end=e.changedTouches?.[0]?.clientX??swipeStartX;
      const dx=end-swipeStartX;swipeStartX=null;
      if(Math.abs(dx)<55)return;
      setMode(dx<0?'signup':'login');
    },{passive:true});
  }

  // This is the missing global function all header buttons already call.
  window.openHeaderAuth=openAuth;
  window.openAccountModal=window.openAccountModal || (()=>openAuth('login'));
  window.showAccountMode=window.showAccountMode || setMode;
  window.closeAccountModal=window.closeAccountModal || closeAuth;

  function bindSitewide(){
    const existing=document.getElementById('account-modal');
    if(existing)bindModal(existing);

    document.querySelectorAll('#header-login-btn').forEach(btn=>{
      btn.onclick=null;
      btn.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openAuth('login');},true);
    });
    document.querySelectorAll('#header-signup-btn').forEach(btn=>{
      btn.onclick=null;
      btn.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openAuth('signup');},true);
    });
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindSitewide,{once:true});
  else bindSitewide();

  window.addEventListener('pageshow',bindSitewide,{passive:true});
})();
// f2w-force-save:sitewide-auth-restore-v56:1788221054

/* ============================================================
   F2W v57 — SITE-WIDE USER SEARCH AUTOCOMPLETE
   Independent of page-local search functions.
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wUserAutocompleteV57)return;
  window.__f2wUserAutocompleteV57=true;

  const SUPABASE_URL='https://viqufxlcxwgboyxbdhjb.supabase.co';
  const SUPABASE_KEY='sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge';
  let fallbackClient=null;
  let timer=null;
  let requestSeq=0;
  const userSearchCache=new Map();

  function client(){
    try{if(window.chatSupabase?.from)return window.chatSupabase;}catch{}
    try{if(window.f2wSupabase?.from)return window.f2wSupabase;}catch{}
    try{if(window.supabaseClient?.from)return window.supabaseClient;}catch{}
    try{
      if(!fallbackClient && window.supabase?.createClient){
        fallbackClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      }
    }catch{}
    return fallbackClient;
  }

  function esc(value=''){
    return String(value).replace(/[&<>"']/g,ch=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    })[ch]);
  }

  function initials(value=''){
    const clean=String(value||'?').trim();
    return clean.slice(0,2).toUpperCase();
  }

  function ensureResults(input){
    const container=input.closest('.user-search-container') || input.parentElement;
    if(!container)return null;

    let results=container.querySelector('.user-search-results');
    if(!results){
      results=document.createElement('div');
      results.className='user-search-results f2w-user-search-results-v57';
      results.id=input.id==='user-search'?'user-search-results':'';
      results.setAttribute('role','listbox');
      results.setAttribute('aria-label','User search suggestions');
      container.appendChild(results);
    }
    return results;
  }

  function hideResults(input){
    const results=ensureResults(input);
    if(!results)return;
    results.classList.remove('show');
    results.innerHTML='';
  }

  function openProfile(username){
    const clean=String(username||'').trim().replace(/^@/,'');
    if(clean)location.href=`/profile/@${encodeURIComponent(clean)}`;
  }

  async function runSearch(input){
    const results=ensureResults(input);
    if(!results)return;

    const query=String(input.value||'').replace(/[^A-Za-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().slice(0,30);
    if(input.value!==query)input.value=query;

    const seq=++requestSeq;
    if(query.length<2){
      if(!query)hideResults(input);
      else {results.classList.add('show');results.innerHTML='<div class="user-search-empty">Type 2+ characters…</div>';}
      return;
    }

    results.classList.add('show');
    results.innerHTML='<div class="user-search-empty">Searching users…</div>';

    const c=client();
    if(!c?.from){
      results.innerHTML='<div class="user-search-empty">User search is loading…</div>';
      return;
    }

    try{
      const ck=query.toLowerCase();
      const hot=userSearchCache.get(ck);
      let data,error;
      if(hot&&Date.now()-hot.at<60000){data=hot.data;error=null}
      else{
        const res=await c.rpc('search_public_members_v264',{p_query:query,p_page:1,p_page_size:8,p_sort:'recent'});
        data=res.data;error=res.error;if(!error)userSearchCache.set(ck,{at:Date.now(),data:data||[]});
      }
      if(seq!==requestSeq)return;
      if(error)throw error;

      if(!data?.length){
        results.innerHTML='<div class="user-search-empty">No users found.</div>';
        return;
      }

      results.innerHTML=data.map(profile=>{
        const username=String(profile.username||'').trim();
        const safe=esc(username);
        const avatar=profile.avatar_url
          ? `<img class="user-search-avatar" src="${esc(profile.avatar_url)}" alt="" loading="lazy" decoding="async">`
          : `<span class="user-search-avatar fallback">${esc(initials(username))}</span>`;
        const displayName=String(profile.display_name||username||'Member').trim();
        return `<button class="user-search-result" type="button" role="option" data-username="${safe}">
          ${avatar}
          <span class="user-search-copy">
            <strong class="user-search-name" data-f2w-username="${safe}">${esc(displayName)}</strong>
            <span class="user-search-handle">@${safe}</span>
            <span class="user-search-sub">View public profile</span>
          </span>
          <i class="fa-solid fa-arrow-right"></i>
        </button>`;
      }).join('');

      try{window.f2wDecorateAutocompleteRolesV112?.(results);}catch{}

      results.querySelectorAll('.user-search-result').forEach(button=>{
        button.addEventListener('pointerdown',e=>{
          e.preventDefault();
          openProfile(button.dataset.username);
        });
      });

      // v64: role users get their role colour/particles; everyone else stays white.
      try{
        if(typeof window.decorateNames==='function')window.decorateNames();
      }catch{}
    }catch(error){
      console.warn('User autocomplete failed:',error?.message||error);
      if(seq===requestSeq){
        results.innerHTML='<div class="user-search-empty">Could not search users right now.</div>';
      }
    }
  }

  function schedule(input){
    clearTimeout(timer);
    timer=setTimeout(()=>runSearch(input),300);
  }

  function activateInput(input){
    if(!input || input.dataset.f2wAutocompleteV57)return;
    input.dataset.f2wAutocompleteV57='1';

    // The old password-manager protection left these readonly on some pages.
    input.removeAttribute('readonly');
    input.setAttribute('autocomplete','off');
    input.setAttribute('aria-autocomplete','list');

    ensureResults(input);

    input.addEventListener('input',()=>schedule(input),{passive:true});
    input.addEventListener('focus',()=>{
      input.removeAttribute('readonly');
      if(input.value.trim())schedule(input);
    },{passive:true});

    input.addEventListener('keydown',e=>{
      if(e.key==='Escape')hideResults(input);
      if(e.key==='Enter'&&!e.isComposing){
        e.preventDefault();
        window.submitUserDirectorySearch?.();
      }
    });

    input.addEventListener('blur',()=>setTimeout(()=>hideResults(input),160),{passive:true});
  }

  function bindAll(){
    document.querySelectorAll('.user-search-container input[type="search"],#user-search')
      .forEach(activateInput);
  }

  // Capture input before any stale page-local no-op handler can interfere.
  document.addEventListener('input',e=>{
    const input=e.target.closest?.('.user-search-container input,#user-search');
    if(input)schedule(input);
  },true);

  document.addEventListener('pointerdown',e=>{
    const input=e.target.closest?.('.user-search-container input,#user-search');
    if(input)input.removeAttribute('readonly');
  },{capture:true,passive:true});

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',bindAll,{once:true});
  }else{
    bindAll();
  }

  new MutationObserver(bindAll).observe(document.documentElement,{childList:true,subtree:true});
})();
// f2w-force-save:user-autocomplete-v57:1788221142
// f2w-force-save:sw-v58-register:1788221340
// f2w-force-save:user-search-role-hook-v59:1788221542
// f2w-force-save:auth-modal-lock-register-v60:1788221799

/* ============================================================
   F2W v62 — NORMAL TEXT INPUTS / NO PASSWORD-MANAGER MISCLASSIFICATION
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wTextInputGuardV62)return;
  window.__f2wTextInputGuardV62=true;

  const NON_AUTH_SELECTORS = [
    '#movie-search',
    '#user-search',
    '#forum-search',
    '#forum-search-input',
    '#v35-dm-user-search',
    '.movie-search-container input',
    '.user-search-container input',
    '.forum-search input',
    'input[data-f2w-search]',
    'input[type="search"]'
  ].join(',');

  function harden(input){
    if(!input || input.closest?.('#account-modal'))return;
    if(input.matches?.('input[type="password"],input[type="email"]'))return;

    // These are ordinary search/text fields, not credentials.
    input.type = 'search';
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize','none');
    input.setAttribute('spellcheck','false');
    input.setAttribute('data-lpignore','true');
    input.setAttribute('data-1p-ignore','true');
    input.setAttribute('data-bwignore','true');
    input.setAttribute('data-form-type','other');
    input.setAttribute('aria-autocomplete', input.id==='user-search' ? 'list' : 'none');

    // Remove credential-ish names that trigger browser password managers.
    const name=String(input.getAttribute('name')||'').toLowerCase();
    if(/user|email|login|pass|account/.test(name)){
      input.setAttribute('name',`f2w_search_${input.id||'field'}`);
    }
  }

  function hardenAll(){
    document.querySelectorAll(NON_AUTH_SELECTORS).forEach(harden);
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',hardenAll,{once:true});
  } else {
    hardenAll();
  }

  new MutationObserver(hardenAll).observe(document.documentElement,{childList:true,subtree:true});

  document.addEventListener('focusin',e=>{
    const input=e.target.closest?.(NON_AUTH_SELECTORS);
    if(input)harden(input);
  },true);
})();
// f2w-force-save:text-input-guard-v62:1788221977

/* ============================================================
   F2W v63 — HARD SEARCH / PASSWORD-MANAGER ISOLATION
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wSearchPasswordIsolationV63)return;
  window.__f2wSearchPasswordIsolationV63=true;

  const SEARCH_SELECTOR = [
    '#movie-search',
    '#user-search',
    '#forum-search',
    '#forum-search-input',
    '#v35-dm-user-search',
    '.movie-search-container input',
    '.user-search-container input',
    '.forum-v30-toolbar input',
    '.forum-search input',
    'input[data-f2w-search]',
    'input[type="search"]'
  ].join(',');

  function ensureIsolationForm(){
    let form=document.getElementById('f2w-search-isolation-form-v63');
    if(form)return form;

    form=document.createElement('form');
    form.id='f2w-search-isolation-form-v63';
    form.autocomplete='off';
    form.setAttribute('aria-hidden','true');
    form.style.display='none';
    document.body.appendChild(form);
    return form;
  }

  function isolateSearch(input,index=0){
    if(!input || input.closest?.('#account-modal'))return;
    if(input.matches?.('input[type="password"],input[type="email"]'))return;

    const form=ensureIsolationForm();

    input.type='search';
    input.setAttribute('role','searchbox');
    input.setAttribute('inputmode','search');
    input.setAttribute('autocomplete','one-time-code');
    input.setAttribute('autocapitalize','none');
    input.setAttribute('spellcheck','false');
    input.setAttribute('enterkeyhint','search');

    // Strong hints for common password managers.
    input.setAttribute('data-lpignore','true');
    input.setAttribute('data-1p-ignore','true');
    input.setAttribute('data-bwignore','true');
    input.setAttribute('data-form-type','other');
    input.setAttribute('data-protonpass-ignore','true');

    // Isolate search controls from any auth form present elsewhere in the DOM.
    input.setAttribute('form',form.id);

    // Credential-looking names are a common reason browsers attach password UI.
    input.setAttribute(
      'name',
      `f2w_query_${String(input.id||index).replace(/[^A-Za-z0-9]/g,'_')}_v63`
    );

    // Ensure this never inherits username/email semantics from older markup.
    input.removeAttribute('aria-haspopup');
    input.dataset.f2wSearchIsolatedV63='1';
  }

  function isolateAll(){
    [...document.querySelectorAll(SEARCH_SELECTOR)].forEach(isolateSearch);
    dehydrateClosedAuth();
  }

  /*
   * When the auth modal is closed, disable its credential controls.
   * This keeps hidden login/password fields from causing Chrome/Brave password
   * manager heuristics to associate unrelated search boxes with the login form.
   * They are re-enabled immediately when the auth popup opens.
   */
  function authFields(){
    return [...document.querySelectorAll(
      '#account-modal #account-username,'+
      '#account-modal #account-email,'+
      '#account-modal #account-password,'+
      '#account-modal #account-confirm'
    )];
  }

  function dehydrateClosedAuth(){
    const modal=document.getElementById('account-modal');
    if(!modal)return;
    const open=modal.classList.contains('open') ||
      modal.classList.contains('f2w-auth-modal-open-v60') ||
      modal.classList.contains('f2w-auth-hard-open-v58');

    authFields().forEach(field=>{
      if(open){
        field.disabled=false;
        field.removeAttribute('data-f2w-auth-disabled-v63');
      }else{
        field.disabled=true;
        field.setAttribute('data-f2w-auth-disabled-v63','1');
      }
    });
  }

  function enableAuthFields(){
    authFields().forEach(field=>{
      field.disabled=false;
      field.removeAttribute('data-f2w-auth-disabled-v63');
    });
  }

  // Wrap the existing auth opener so fields are enabled only when actually needed.
  const installAuthWrapper=()=>{
    if(typeof window.openHeaderAuth==='function' && !window.openHeaderAuth.__f2wV63Wrapped){
      const original=window.openHeaderAuth;
      const wrapped=function(...args){
        enableAuthFields();
        return original.apply(this,args);
      };
      wrapped.__f2wV63Wrapped=true;
      window.openHeaderAuth=wrapped;
      window.f2wOpenAuth=wrapped;
    }
  };

  document.addEventListener('pointerdown',e=>{
    const input=e.target.closest?.(SEARCH_SELECTOR);
    if(input)isolateSearch(input);
  },{capture:true,passive:true});

  document.addEventListener('focusin',e=>{
    const input=e.target.closest?.(SEARCH_SELECTOR);
    if(input)isolateSearch(input);
  },true);

  document.addEventListener('click',e=>{
    if(e.target.closest?.('#header-login-btn,#header-signup-btn,#watch-login-overlay .watch-login-actions button')){
      enableAuthFields();
    }
  },true);

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',()=>{
      isolateAll();
      installAuthWrapper();
    },{once:true});
  }else{
    isolateAll();
    installAuthWrapper();
  }

  new MutationObserver(()=>{
    isolateAll();
    installAuthWrapper();
  }).observe(document.documentElement,{childList:true,subtree:true});

  window.addEventListener('pageshow',()=>{
    isolateAll();
    installAuthWrapper();
  },{passive:true});
})();
// f2w-force-save:search-password-isolation-v63:1788222324
// f2w-force-save:user-search-role-decoration-v64:1788222358

/* ============================================================
   F2W v65 — SEARCH FIELDS MUST NEVER ACT LIKE LOGIN FIELDS
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wSearchNoPasswordV65)return;
  window.__f2wSearchNoPasswordV65=true;

  const SEARCH_SELECTOR = [
    '#movie-search',
    '#user-search',
    '#forum-search',
    '#forum-search-input',
    '#v35-dm-user-search',
    '.movie-search-container input',
    '.user-search-container input',
    '.forum-v30-toolbar input',
    '.forum-search input',
    'input[type="search"]'
  ].join(',');

  function randomName(input){
    if(input.dataset.f2wRandomSearchNameV65)return;
    input.dataset.f2wRandomSearchNameV65='1';
    const seed=Math.random().toString(36).slice(2,10);
    input.name=`f2w_q_${seed}`;
  }

  function harden(input){
    if(!input || input.closest?.('#account-modal'))return;
    if(input.matches?.('input[type="password"],input[type="email"]'))return;

    input.type='search';
    input.autocomplete='off';
    input.setAttribute('role','searchbox');
    input.setAttribute('inputmode','search');
    input.setAttribute('autocapitalize','none');
    input.setAttribute('spellcheck','false');
    input.setAttribute('enterkeyhint','search');

    input.setAttribute('data-lpignore','true');
    input.setAttribute('data-1p-ignore','true');
    input.setAttribute('data-bwignore','true');
    input.setAttribute('data-form-type','other');
    input.setAttribute('data-protonpass-ignore','true');

    randomName(input);

    // Keep readonly until the real pointer interaction. This prevents Chromium
    // from pre-classifying the field as a username/login autofill target.
    if(document.activeElement!==input && !input.dataset.f2wSearchActivatedV65){
      input.readOnly=true;
    }
  }

  function activate(input,e){
    if(!input)return;
    e?.preventDefault?.();
    input.dataset.f2wSearchActivatedV65='1';
    input.readOnly=false;
    randomName(input);
    try{input.focus({preventScroll:true})}catch{input.focus()}
    const len=String(input.value||'').length;
    try{input.setSelectionRange(len,len)}catch{}
  }

  function lockClosedAuth(){
    const modal=document.getElementById('account-modal');
    if(!modal)return;
    const isOpen=modal.classList.contains('open') ||
      modal.classList.contains('f2w-auth-modal-open-v60') ||
      modal.classList.contains('f2w-auth-hard-open-v58');

    if(!isOpen){
      modal.setAttribute('inert','');
      modal.setAttribute('aria-hidden','true');
    }else{
      modal.removeAttribute('inert');
      modal.setAttribute('aria-hidden','false');
    }
  }

  function scan(){
    document.querySelectorAll(SEARCH_SELECTOR).forEach(harden);
    lockClosedAuth();
  }

  document.addEventListener('pointerdown',e=>{
    const input=e.target.closest?.(SEARCH_SELECTOR);
    if(input && !input.closest('#account-modal'))activate(input,e);
  },true);

  document.addEventListener('keydown',e=>{
    const input=e.target.closest?.(SEARCH_SELECTOR);
    if(input && input.readOnly){
      input.readOnly=false;
      input.dataset.f2wSearchActivatedV65='1';
    }
  },true);

  document.addEventListener('blur',e=>{
    const input=e.target.closest?.(SEARCH_SELECTOR);
    if(input){
      input.dataset.f2wSearchActivatedV65='';
      setTimeout(()=>{ if(document.activeElement!==input) input.readOnly=true; },0);
    }
  },true);

  document.addEventListener('click',e=>{
    if(e.target.closest?.('#header-login-btn,#header-signup-btn,#watch-login-overlay .watch-login-actions button')){
      document.getElementById('account-modal')?.removeAttribute('inert');
    }
  },true);

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});
  else scan();

  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('pageshow',scan,{passive:true});
})();
// f2w-force-save:search-no-password-v65:1788222474

/* ============================================================
   F2W v66 — REMOVE LEGACY FLOATING USER SEARCH ARROWS
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wUserSearchArrowFixV66)return;
  window.__f2wUserSearchArrowFixV66=true;

  function fixArrow(){
    document.querySelectorAll('.f2w-search-pair').forEach(pair=>{
      const container=pair.querySelector('.user-search-container');
      if(!container)return;

      // Any submit control intended for user search must live inside the container.
      [...pair.querySelectorAll(
        '.user-search-submit,[data-user-search-submit],button[onclick*="submitUserDirectorySearch"]'
      )].forEach(btn=>{
        if(container.contains(btn))return;

        // If the container has no in-box submit button, move the legacy one in.
        const inBox=container.querySelector(
          '.user-search-submit,[data-user-search-submit],button[onclick*="submitUserDirectorySearch"]'
        );
        if(!inBox){
          container.appendChild(btn);
        }else{
          btn.remove();
        }
      });
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',fixArrow,{once:true});
  }else{
    fixArrow();
  }

  new MutationObserver(fixArrow).observe(document.documentElement,{childList:true,subtree:true});
})();
// f2w-force-save:user-search-arrow-js-v66:1788222669

/* ============================================================
   F2W v70 — SITE-WIDE REAL ACCOUNT STATE
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wAccountStateV70)return;
  window.__f2wAccountStateV70=true;

  const SUPABASE_URL='https://viqufxlcxwgboyxbdhjb.supabase.co';
  const SUPABASE_KEY='sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge';
  const OWNER_ID='f5454804-a2a6-4602-9086-51cf51f11c77';
  let client=null;
  let lastUser=null;

  function db(){
    try{if(window.chatSupabase?.auth)return window.chatSupabase;}catch{}
    try{if(window.f2wSupabase?.auth)return window.f2wSupabase;}catch{}
    try{if(window.supabaseClient?.auth)return window.supabaseClient;}catch{}
    try{
      if(!client && window.supabase?.createClient){
        client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      }
    }catch{}
    return client;
  }

  function ensureLoggedInMarkup(){
    const host=document.getElementById('account-logged-in');
    if(!host)return null;

    // Keep the richer canonical account box if it already exists.
    if(document.getElementById('account-user-email') &&
       document.getElementById('account-user-username') &&
       document.getElementById('account-user-role')) return host;

    host.innerHTML=`
      <div class="account-user-box">
        <div class="account-user-avatar"><i class="fa-solid fa-user"></i></div>
        <div>
          <div class="account-user-email" id="account-user-email">Signed-in user</div>
          <div class="account-user-username" id="account-user-username">@username</div>
          <div class="account-role" id="account-user-role">MEMBER</div>
        </div>
      </div>

      <div class="account-username-change" id="account-username-change-box">
        <div class="account-username-change-head">
          <div>
            <strong><i class="fa-solid fa-at"></i> CHANGE USERNAME</strong>
            <span>You can change it whenever you want.</span>
          </div>
        </div>
        <div class="account-username-change-row">
          <input class="account-input" id="account-change-username" type="text"
            inputmode="text" pattern="[A-Za-z0-9]+" minlength="2" maxlength="30"
            autocomplete="off" placeholder="New username">
          <button class="account-secondary account-change-username-btn" type="button"
            onclick="changeFlix2WatchUsername()">Update Username</button>
        </div>
        <div class="account-username-change-note">
          2–30 English letters or numbers only. Your old usernames may stay reserved,
          and account restrictions follow your account.
        </div>
      </div>

      <button class="account-secondary" id="account-support-btn" type="button"
        onclick="window.location.href='/support/'">
        <i class="fa-solid fa-life-ring"></i> Support
      </button>
      <button class="account-secondary" id="account-staff-control" type="button" hidden>
        <i class="fa-solid fa-shield-halved"></i> Staff Control Center
      </button>
      <button class="account-secondary" type="button" onclick="signOutAccount()">Log Out</button>
    `;
    return host;
  }

  async function resolveRole(user, username){
    if(!user)return {key:'member',label:'MEMBER'};
    if(String(user.id)===OWNER_ID)return {key:'owner',label:'OWNER'};

    const c=db();
    try{
      const {data}=await c.rpc('get_staff_context');
      const role=String(data?.role||'').toLowerCase();
      if(role==='staff')return {key:'staff',label:'STAFF'};
      if(role==='owner')return {key:'owner',label:'OWNER'};
    }catch{}

    if(username){
      try{
        const {data}=await c.rpc('get_public_profile_role',{target_username:username});
        const row=Array.isArray(data)?data[0]:data;
        const role=String(row?.top_role||row?.role_key||row?.role||'').toLowerCase();
        if(role)return {key:role,label:role.toUpperCase()};
      }catch{}
    }

    return {key:'member',label:'MEMBER'};
  }

  async function readProfile(user){
    if(!user)return null;
    const c=db();
    if(!c?.from)return null;
    try{
      const {data}=await c.from('profiles')
        .select('username,display_name')
        .eq('user_id',user.id)
        .maybeSingle();
      return data||null;
    }catch{return null}
  }

  function setHeaderState(user, roleKey){
    const logged=Boolean(user);
    document.body?.classList.toggle('f2w-authenticated',logged);

    const login=document.getElementById('header-login-btn');
    const signup=document.getElementById('header-signup-btn');
    const fav=document.getElementById('favorites-nav-btn');
    const profile=document.getElementById('profile-nav-btn');
    const support=document.getElementById('support-nav-btn');
    const account=document.getElementById('account-btn');
    const notify=document.getElementById('notification-wrap');
    const staff=document.getElementById('staff-control-nav');

    if(login){login.hidden=false;login.style.display=logged?'none':'flex';}
    if(signup){signup.hidden=false;signup.style.display=logged?'none':'flex';}

    // Login/Favorites share one grid cell; Sign Up/Profile share another.
    // Display exactly one member of each pair for the current auth state.
    [fav,profile].forEach(el=>{
      if(el){el.hidden=false;el.style.display=logged?'flex':'none';}
    });

    if(support){
      support.hidden=false;
      support.style.display='flex';
    }

    if(account){
      account.style.display=logged?'flex':'none';
      if(logged){
        account.innerHTML='<i class="fa-regular fa-user"></i> Account';
      }
    }

    if(notify)notify.style.display=logged?'block':'none';

    const canStaff=logged&&['owner','staff','moderator','support','developer'].includes(roleKey);
    if(staff){
      staff.hidden=!canStaff;
      staff.style.display=canStaff?'flex':'none';
      if(canStaff){
        staff.removeAttribute('aria-disabled');
        staff.removeAttribute('tabindex');
        staff.onclick=()=>{location.href='/staff/'};
      }
    }
  }
  async function refresh(){
    const c=db();
    if(!c?.auth)return null;

    let session=null,sessionRead=false;
    try{
      const {data,error}=await c.auth.getSession();
      if(error)throw error;
      session=data?.session||null;
      sessionRead=true;
    }catch(error){
      console.warn('Account session check temporarily unavailable; retaining current account state',error);
      const retainedUser=lastUser||window.currentUser||null;
      return retainedUser?{user:retainedUser}:null;
    }
    if(!sessionRead)return lastUser?{user:lastUser}:null;
    const user=session?.user||null;
    lastUser=user;

    const loggedOut=document.getElementById('account-logged-out');
    const loggedIn=ensureLoggedInMarkup();

    if(!user){
      if(loggedOut)loggedOut.style.display='block';
      if(loggedIn)loggedIn.style.display='none';
      setHeaderState(null,'member');
      return null;
    }

    const profile=await readProfile(user);
    const username=String(
      profile?.username ||
      user.user_metadata?.username ||
      user.user_metadata?.chat_alias ||
      ''
    ).trim().replace(/^@/,'');

    const role=await resolveRole(user,username);

    if(loggedOut)loggedOut.style.display='none';
    if(loggedIn)loggedIn.style.display='block';

    const emailEl=document.getElementById('account-user-email');
    const usernameEl=document.getElementById('account-user-username');
    const roleEl=document.getElementById('account-user-role');
    const changeInput=document.getElementById('account-change-username');
    const staffBtn=document.getElementById('account-staff-control');
    const supportBtn=document.getElementById('account-support-btn');

    if(emailEl)emailEl.textContent=user.email||'Signed-in user';
    if(usernameEl){
      usernameEl.textContent=username?`@${username}`:'@username';
      usernameEl.dataset.username=username;
      usernameEl.dataset.f2wUsername=username;
    }
    if(roleEl){
      roleEl.textContent=role.label;
      roleEl.dataset.role=role.key;
    }
    if(changeInput && !changeInput.matches(':focus'))changeInput.value=username;
    if(supportBtn){
      supportBtn.hidden=false;
      supportBtn.style.removeProperty('display');
    }
    if(staffBtn){
      const allowed=['owner','staff','moderator','support','developer'].includes(role.key);
      staffBtn.hidden=!allowed;
      staffBtn.style.display=allowed?'flex':'none';
      staffBtn.onclick=()=>{location.href='/staff/'};
    }

    setHeaderState(user,role.key);

    try{window.refreshAccountIdentityV54?.()}catch{}
    try{window.decorateNames?.()}catch{}

    return {user,profile,username,role};
  }

  function openModalVisual(){
    const m=document.getElementById('account-modal');
    if(!m)return;
    m.removeAttribute('inert');
    m.hidden=false;
    m.classList.add('open','f2w-auth-v67');
    m.setAttribute('aria-hidden','false');

    // Use the established v67 background lock when available.
    document.documentElement.classList.add('f2w-auth-v67-open');
    document.body.classList.add('f2w-auth-v67-open');
  }

  window.openAccountModal=async function(){
    const state=await refresh();
    if(!state?.user){
      try{window.openHeaderAuth?.('login')}catch{}
      return false;
    }
    openModalVisual();
    return false;
  };

  window.signOutAccount=async function(){
    const c=db();
    if(!c?.auth)return;
    try{await c.auth.signOut();}catch{}
    try{
      const m=document.getElementById('account-modal');
      m?.classList.remove('open');
      m?.setAttribute('aria-hidden','true');
    }catch{}
    location.href='/home/';
  };

  window.changeFlix2WatchUsername=async function(){
    const c=db();
    const input=document.getElementById('account-change-username');
    const next=String(input?.value||'').trim();
    if(!/^[A-Za-z0-9]{2,30}$/.test(next)){
      if(input){
        input.setCustomValidity('Use 2–30 English letters or numbers.');
        input.reportValidity();
        input.setCustomValidity('');
      }
      return;
    }

    const {data:{session}}=await c.auth.getSession();
    const user=session?.user;
    if(!user)return window.openHeaderAuth?.('login');

    try{
      const {error}=await c.from('profiles').update({username:next}).eq('user_id',user.id);
      if(error)throw error;
      try{
        await c.auth.updateUser({data:{username:next,chat_alias:next}});
      }catch{}
      await refresh();
    }catch(error){
      alert(error?.message||'Could not update username.');
    }
  };

  async function boot(){
    await refresh();
    const c=db();
    try{
      c?.auth?.onAuthStateChange?.(()=>setTimeout(refresh,0));
    }catch{}
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();

  window.addEventListener('pageshow',()=>setTimeout(refresh,0),{passive:true});
  window.f2wRefreshAccountV70=refresh;
})();
// f2w-force-save:account-state-v70:1788223711
 

/* ============================================================
   F2W v74 — REMOVE LEGACY LOOSE PRIVACY LINKS
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wPrivacyCleanupV74)return;
  window.__f2wPrivacyCleanupV74=true;

  function cleanup(){
    document.querySelectorAll('a[href="/privacy/"],a[href="/privacy"]').forEach(link=>{
      if(link.closest('.f2w-site-footer'))return;
      link.remove();
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',cleanup,{once:true});
  }else{
    cleanup();
  }
  new MutationObserver(cleanup).observe(document.documentElement,{childList:true,subtree:true});
})();
// f2w-force-save:privacy-cleanup-js-v74:1788224239


/* ============================================================
   F2W v82 — ONE USER SEARCH ENTER/ARROW HANDLER ONLY
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wUserSearchV82)return;
  window.__f2wUserSearchV82=true;

  let busy=false;

  function clean(value){
    return String(value||'').replace(/[^A-Za-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().slice(0,30);
  }

  function hideAutocomplete(input){
    const host=input?.closest?.('.user-search-container')?.querySelector('.user-search-results')
      || document.getElementById('user-search-results');
    if(host){ host.classList.remove('show'); host.innerHTML=''; }
  }

  async function runDirectorySearch(){
    const input=document.getElementById('user-search');
    const query=clean(input?.value);
    if(!query || busy)return false;

    hideAutocomplete(input);
    busy=true;

    try{
      // v104: user searches always use their own real page.
      // No in-place /users/ mutation, no loader race, no infinite tab state.
      location.assign(`/users/search/?q=${encodeURIComponent(query)}&page=1`);
    }finally{
      // pageshow resets this after navigation; timeout protects cancelled navs.
      setTimeout(()=>{busy=false},1200);
    }
    return false;
  }

  window.submitUserDirectorySearch=runDirectorySearch;
  window.addEventListener('pageshow',()=>{busy=false;},{passive:true});

  // Capture Enter before any older target-level autocomplete listener.
  document.addEventListener('keydown',event=>{
    const input=event.target?.closest?.('#user-search,.user-search-container input');
    if(!input || event.key!=='Enter' || event.isComposing)return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    runDirectorySearch();
  },true);

  // Arrow/button uses the exact same function.
  document.addEventListener('click',event=>{
    const button=event.target?.closest?.('.user-search-submit,[data-user-search-submit],button[onclick*="submitUserDirectorySearch"]');
    if(!button)return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    runDirectorySearch();
  },true);
})();
// f2w-force-save:user-search-single-handler-v82:1788225709
// f2w-force-save:user-search-v82:1788225709
// f2w-force-save:autocomplete-display-name-v83:1788226300

/* ============================================================
   F2W v130 — SINGLE SITE-WIDE MOVIE SEARCH HANDLER
   Normalise duplicated TV keyboard text and submit exactly once.
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wMovieSearchV130)return;
  window.__f2wMovieSearchV130=true;

  const ua=String(navigator.userAgent||'');
  const tvUA=/(smart[- ]?tv|tizen|web0s|webos|netcast|hbbtv|bravia|android\s?tv|google\s?tv|aft[a-z0-9]*|appletv|roku|viera|vidaa|hisense|philips tv)/i.test(ua);
  const tvInput=!!(window.matchMedia&&window.matchMedia('(hover: none) and (pointer: coarse) and (min-width: 1000px)').matches);
  if(tvUA||tvInput)document.documentElement.classList.add('f2w-tv-search-device');

  let navigating=false;
  let lastSubmitted='';
  let lastSubmittedAt=0;

  function normaliseRepeatedQuery(value){
    const raw=String(value??'').trim().replace(/\s+/g,' ');
    if(!raw)return '';

    // Detect concatenated repeats of the entire query, including short
    // titles such as "hellohellohello" from some TV on-screen keyboards.
    const compact=raw;
    const lower=compact.toLocaleLowerCase();
    for(let size=3;size<=Math.floor(compact.length/2);size++){
      if(compact.length%size!==0)continue;
      const repeats=compact.length/size;
      if(repeats<2)continue;
      const unit=compact.slice(0,size);
      if(unit.repeat(repeats).toLocaleLowerCase()===lower)return unit;
    }

    // Detect repeated whole phrases separated by spaces. Require at least
    // three copies so ordinary two-word titles/searches are not changed.
    const words=raw.split(' ');
    for(let block=1;block<=Math.floor(words.length/3);block++){
      if(words.length%block!==0)continue;
      const repeats=words.length/block;
      if(repeats<3)continue;
      let same=true;
      for(let i=block;i<words.length;i++){
        if(words[i].toLocaleLowerCase()!==words[i%block].toLocaleLowerCase()){
          same=false;break;
        }
      }
      if(same)return words.slice(0,block).join(' ');
    }

    return raw;
  }

  function clean(value){
    return normaliseRepeatedQuery(value).slice(0,120);
  }

  function findInput(){
    return document.getElementById('movie-search')
      || document.querySelector('.movie-search-container input[type="search"],.movie-search-container input');
  }

  function hideAutocomplete(input){
    try{
      const host=input?.closest?.('.movie-search-container')?.querySelector('.movie-search-results')
        || document.getElementById('movie-search-results');
      if(host){
        host.classList.remove('show');
        host.innerHTML='';
      }
    }catch{}
  }

  function submit(){
    if(navigating)return false;

    const input=findInput();
    const query=clean(input?.value);
    if(!query)return false;

    if(input&&input.value!==query)input.value=query;

    const now=Date.now();
    if(query.toLocaleLowerCase()===lastSubmitted.toLocaleLowerCase()&&now-lastSubmittedAt<1800){
      return false;
    }
    lastSubmitted=query;
    lastSubmittedAt=now;

    hideAutocomplete(input);
    navigating=true;

    // One route for desktop, mobile and TV remote keyboards.
    location.assign(`/movies/search/?q=${encodeURIComponent(query)}&page=1`);
    return false;
  }

  function installSearchButton(){
    const input=findInput();
    const container=input?.closest?.('.search-container,.movie-search-container');
    if(!input||!container||container.querySelector('.movie-search-submit'))return;
    const button=document.createElement('button');
    button.type='button';
    button.className='movie-search-submit';
    button.setAttribute('aria-label','Search movies and TV shows');
    button.setAttribute('title','Search movies and TV shows');
    button.innerHTML='<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
    container.appendChild(button);
  }

  function installSearchButtonStyles(){
    const id='f2w-movie-search-submit-v130';
    let style=document.getElementById(id);
    if(!style){style=document.createElement('style');style.id=id;}
    style.textContent=`
      body.f2w-main-page .search-container,
      body.f2w-main-page .movie-search-container{position:relative!important}
      body.f2w-main-page #movie-search{padding-right:48px!important}
      body.f2w-main-page .movie-search-submit{
        position:absolute!important;right:6px!important;top:50%!important;
        transform:translateY(-50%)!important;z-index:5!important;
        display:grid!important;place-items:center!important;
        width:34px!important;height:34px!important;min-width:34px!important;
        min-height:34px!important;margin:0!important;padding:0!important;
        border:1px solid rgba(255,255,255,.14)!important;border-radius:8px!important;
        background:rgba(255,255,255,.07)!important;color:#f8fafc!important;
        font-size:13px!important;cursor:pointer!important
      }
      body.f2w-main-page .movie-search-submit:hover,
      body.f2w-main-page .movie-search-submit:focus-visible{
        border-color:var(--accent,#e50914)!important;
        background:rgba(229,9,20,.2)!important;color:#fff!important
      }
      body.f2w-main-page.f2w-smart-tv-home .movie-search-submit,
      html.f2w-tv-search-device body .movie-search-submit{
        right:10px!important;width:50px!important;height:50px!important;
        min-width:50px!important;min-height:50px!important;font-size:19px!important;
        border-radius:11px!important
      }
    `;
    (document.head||document.documentElement).appendChild(style);
  }

  function normaliseLiveInput(event){
    // Do not rewrite the field while a TV on-screen keyboard is composing.
    // Repetition cleanup is applied once, at the submission boundary.
    return;
  }

  function interceptKeyboard(event){
    const input=event.target?.closest?.('#movie-search,.movie-search-container input');
    if(!input||event.isComposing||event.keyCode===229)return;
    if(!['Enter','Search','Go'].includes(event.key)&&event.code!=='NumpadEnter')return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    submit();
  }

  function interceptNativeSearch(event){
    const input=event.target?.closest?.('#movie-search,.movie-search-container input');
    if(!input)return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    submit();
  }

  document.addEventListener('input',normaliseLiveInput,true);
  document.addEventListener('compositionend',normaliseLiveInput,true);
  document.addEventListener('keydown',interceptKeyboard,true);
  document.addEventListener('keyup',event=>{
    if(event.key==='Search'||event.key==='Go'){
      interceptKeyboard(event);
    }
  },true);
  document.addEventListener('search',interceptNativeSearch,true);

  document.addEventListener('click',event=>{
    const button=event.target?.closest?.(
      '.movie-search-submit,[data-movie-search-submit],button[onclick*="submitMovieDirectorySearch"]'
    );
    if(!button)return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    submit();
  },true);

  function boot(){
    installSearchButton();
    installSearchButtonStyles();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
  window.addEventListener('pageshow',()=>{
    navigating=false;
    lastSubmitted='';
    lastSubmittedAt=0;
    boot();
  },{passive:true});

  window.submitMovieDirectorySearch=submit;
})();
// f2w-force-save:movie-search-single-submit-v130:20261215

/* ============================================================
   F2W v91 — SITE-WIDE GENRE NAVIGATION
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wGenreNavigationV91)return;
  window.__f2wGenreNavigationV91=true;

  const GENRES = new Set([
    '28','35','27','878','53','80','10749','16','99',
    '14','12','18','10751','9648','36','10402','10752','37'
  ]);

  const GENRE_PATHS = {
    '28':'/genre/action/',
    '35':'/genre/comedy/',
    '27':'/genre/horror/',
    '878':'/genre/sci-fi/',
    '53':'/genre/thriller/',
    '80':'/genre/crime/',
    '10749':'/genre/romance/',
    '16':'/genre/animation/',
    '99':'/genre/documentary/',
    '14':'/genre/fantasy/',
    '12':'/genre/adventure/',
    '18':'/genre/drama/',
    '10751':'/genre/family/',
    '9648':'/genre/mystery/',
    '36':'/genre/history/',
    '10402':'/genre/music/',
    '10752':'/genre/war/',
    '37':'/genre/western/'
  };

  function openGenre(id){
    id=String(id||'').replace(/[^0-9]/g,'');
    if(!GENRES.has(id))return false;

    const target=GENRE_PATHS[id]||`/home/?genre=${encodeURIComponent(id)}&page=1`;
    location.href=target;
    return false;
  }

  window.f2wNavigateGenreV91=openGenre;

  document.addEventListener('click',event=>{
    const link=event.target?.closest?.(
      '.f2w-genre-menu a[href*="genre="], .f2w-genre-menu a[href^="/genre/"], a[data-f2w-genre]'
    );
    if(!link)return;

    let genre='';
    try{
      const url=new URL(link.href,location.origin);
      genre=url.searchParams.get('genre')||link.dataset.f2wGenre||'';
      if(!genre && url.pathname.startsWith('/genre/')){
        const entry=Object.entries(GENRE_PATHS).find(([,path])=>path===url.pathname);
        genre=entry?.[0]||'';
      }
    }catch{
      genre=link.dataset.f2wGenre||'';
    }

    genre=String(genre).replace(/[^0-9]/g,'');
    if(!GENRES.has(genre))return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openGenre(genre);
  },true);
})();
// f2w-force-save:genre-navigation-v91:1788228094
// f2w-force-save:auth-session-stability-v92:1788228465

/* ============================================================
   F2W v93 — ONE AUTH SUBMIT PATH + DURABLE SESSION RECOVERY
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wAuthAuthorityV93)return;
  window.__f2wAuthAuthorityV93=true;

  let busy=false;

  function client(){
    try{if(window.chatSupabase?.auth)return window.chatSupabase;}catch{}
    try{if(window.f2wSupabase?.auth)return window.f2wSupabase;}catch{}
    try{if(window.supabaseClient?.auth)return window.supabaseClient;}catch{}
    try{
      if(window.supabase?.createClient){
        window.__f2wPersistentClientV93 ||= window.supabase.createClient(
          'https://viqufxlcxwgboyxbdhjb.supabase.co',
          'sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge',
          {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}
        );
        return window.__f2wPersistentClientV93;
      }
    }catch{}
    return null;
  }

  function modalMode(){
    return document.getElementById('account-signup-tab')?.classList.contains('active')
      ? 'signup' : 'login';
  }

  function message(text,error=false,success=false){
    const el=document.getElementById('account-message');
    if(!el)return;
    el.textContent=String(text||'');
    el.dataset.state=error?'error':(success?'success':'working');
    el.style.color=error?'#ff6977':(success?'#53e39b':'#9aadc1');
    el.style.display='block';
    el.style.visibility='visible';
    el.style.opacity='1';
  }

  function clearAllAuthLocks({closeModal=false}={}){
    const root=document.documentElement;
    const body=document.body;

    [
      'f2w-auth-open-v56','f2w-auth-v67-open','f2w-auth-open-v60',
      'f2w-auth-modal-open','f2w-auth-hard-open'
    ].forEach(cls=>{
      root.classList.remove(cls);
      body?.classList.remove(cls);
    });

    root.style.removeProperty('overflow');
    root.style.removeProperty('height');

    if(body){
      ['overflow','position','top','left','right','width','height','min-height']
        .forEach(prop=>body.style.removeProperty(prop));
    }

    if(closeModal){
      const modal=document.getElementById('account-modal');
      if(modal){
        modal.classList.remove('open','f2w-auth-v67','f2w-auth-hard-open-v58','f2w-auth-modal-open-v60');
        modal.setAttribute('aria-hidden','true');
        modal.setAttribute('inert','');
        modal.style.removeProperty('display');
      }

      const dialog=document.getElementById('f2w-users-auth-dialog-v73');
      try{if(dialog?.open)dialog.close();}catch{}
    }
  }

  function friendly(error){
    const raw=String(error?.message||error||'').trim();
    if(/invalid login credentials|invalid credentials|email or password/i.test(raw))
      return 'Incorrect username/email or password.';
    if(/email not confirmed/i.test(raw))
      return 'Confirm your email address before logging in.';
    if(/already registered|already been registered|user already registered/i.test(raw))
      return 'An account with that email already exists.';
    if(/rate limit|too many requests/i.test(raw))
      return 'Too many attempts. Wait a moment and try again.';
    return raw||'Authentication failed.';
  }

  async function submit(){
    if(busy)return false;
    const c=client();
    if(!c?.auth){
      message('Authentication is still loading. Try again in a moment.',true);
      return false;
    }

    const mode=modalMode();
    const identifier=String(document.getElementById('account-email')?.value||'').trim();
    const password=String(document.getElementById('account-password')?.value||'');
    const username=String(document.getElementById('account-username')?.value||'').trim();
    const confirm=String(document.getElementById('account-confirm')?.value||'');
    const button=document.getElementById('account-submit');

    if(mode==='login' && (!identifier||!password)){
      message('Enter your username/email and password.',true);
      return false;
    }
    if(mode==='signup'){
      if(!/^[A-Za-z0-9]{2,30}$/.test(username)){
        message('Username must be 2–30 letters or numbers.',true);return false;
      }
      if(!identifier.includes('@')){message('Enter a valid email address.',true);return false;}
      if(password.length<6){message('Password must be at least 6 characters.',true);return false;}
      if(password!==confirm){message('Passwords do not match.',true);return false;}
    }

    busy=true;
    if(button){
      button.disabled=true;
      button.dataset.f2wBusy='1';
      button.innerHTML=mode==='signup'
        ? '<i class="fa-solid fa-circle-notch fa-spin"></i> Creating account…'
        : '<i class="fa-solid fa-circle-notch fa-spin"></i> Logging in…';
    }
    message(mode==='signup'?'Creating your account…':'Logging in…');

    try{
      let result;

      if(mode==='login'){
        if(typeof window.f2wLoginIdentifier==='function'){
          result=await window.f2wLoginIdentifier(identifier,password);
        }else{
          result=await c.auth.signInWithPassword({email:identifier,password});
        }
        if(result?.error)throw result.error;
      }else{
        try{await window.__f2wAbuseGuard?.preflight?.();}catch(error){throw error;}
        const {data,error}=await c.auth.signUp({
          email:identifier,
          password,
          options:{data:{username,chat_alias:username}}
        });
        if(error)throw error;
        result={data,error:null};
        if(!data?.session){
          message('Account created. Check your email if confirmation is required.',false,true);
          return false;
        }
      }

      const sessionResult=await c.auth.getSession();
      const session=sessionResult?.data?.session||result?.data?.session||null;
      const user=session?.user||result?.data?.user||null;
      if(!user)throw new Error('The account session could not be restored.');

      try{window.currentUser=user;}catch{}
      try{window.currentUser=user;}catch{}

      message(mode==='signup'?'Account created and signed in.':'Logged in successfully.',false,true);

      window.dispatchEvent(new CustomEvent('f2w:auth-success',{
        detail:{mode,user,session}
      }));
      window.dispatchEvent(new CustomEvent('f2w:auth-session-ready',{
        detail:{user,session}
      }));

      try{await window.f2wRefreshAccountV70?.();}catch{}
      try{window.refreshAccountUI?.();}catch{}

      // Give TVs/slow browsers one paint showing success, then remove all dimming.
      setTimeout(()=>{
        clearAllAuthLocks({closeModal:true});
      },220);

      return false;
    }catch(error){
      console.error('Auth failed:',error);
      message(friendly(error),true);
      return false;
    }finally{
      busy=false;
      if(button){
        button.disabled=false;
        delete button.dataset.f2wBusy;
        button.textContent=modalMode()==='signup'?'Create Account':'Log In';
      }
    }
  }

  // CAPTURE phase wins over every legacy onclick/page-local submit function.
  document.addEventListener('click',event=>{
    const button=event.target?.closest?.('#account-submit');
    if(!button)return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    submit();
  },true);

  document.addEventListener('keydown',event=>{
    if(event.key!=='Enter'||event.isComposing)return;
    if(!event.target?.closest?.('#account-modal'))return;
    if(event.target?.tagName==='TEXTAREA')return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    submit();
  },true);

  async function recoverSession(){
    const c=client();
    if(!c?.auth)return null;

    try{c.auth.startAutoRefresh?.();}catch{}

    try{
      const {data}=await c.auth.getSession();
      const session=data?.session||null;
      if(session?.user){
        try{window.currentUser=session.user;}catch{}

        // On page boot a valid session must NEVER leave a stale grey auth layer.
        clearAllAuthLocks({closeModal:true});

        document.body?.classList.add('f2w-authenticated');
        window.dispatchEvent(new CustomEvent('f2w:auth-session-ready',{
          detail:{user:session.user,session}
        }));
        try{await window.f2wRefreshAccountV70?.();}catch{}
        try{window.refreshAccountUI?.();}catch{}
      }
      return session;
    }catch(error){
      console.warn('Session recovery failed:',error);
      return null;
    }
  }

  function boot(){
    recoverSession();
    const c=client();
    if(c?.auth?.onAuthStateChange && !window.__f2wAuthStateV93){
      window.__f2wAuthStateV93=true;
      c.auth.onAuthStateChange((event,session)=>{
        if(session?.user){
          try{window.currentUser=session.user;}catch{}
          if(event==='SIGNED_IN'||event==='TOKEN_REFRESHED'||event==='INITIAL_SESSION'){
            clearAllAuthLocks({closeModal:event!=='SIGNED_IN'});
          }
        }
      });
    }
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();

  window.addEventListener('pageshow',recoverSession,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')recoverSession();
  },{passive:true});
  window.addEventListener('focus',recoverSession,{passive:true});

  window.f2wSubmitAuthV93=submit;
  window.f2wClearAuthLocksV93=clearAllAuthLocks;
})();
// f2w-force-save:auth-authority-v93:1788229371
// f2w-force-save:dedicated-genres-v94:1788280907

/* ============================================================
   F2W v98 — SITE-WIDE AUTH OPENER FOR GUEST DM LOCK
   ============================================================ */
window.f2wOpenGuestDmAuthV98=function(mode){
  const normalized=mode==='signup'?'signup':'login';
  if(typeof window.openHeaderAuth==='function')return window.openHeaderAuth(normalized);
  if(typeof window.f2wOpenAuth==='function')return window.f2wOpenAuth(normalized);
  return false;
};
// f2w-force-save:guest-dm-auth-opener-v98:1788282202
// f2w-force-save:dedicated-user-search-route-v104:1788289281
// f2w-force-save:user-search-route-v106:1788289648
// f2w-force-save:movie-search-sitewide-v107:1788289786
// f2w-force-save:movie-search-route-v111:1788290601

/* ============================================================
   F2W v112 — USER AUTOCOMPLETE ROLE COLOR / WHITE PARTICLES
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wAutocompleteRoleV112)return;
  window.__f2wAutocompleteRoleV112=true;

  const OWNER_ID='f5454804-a2a6-4602-9086-51cf51f11c77';
  const ROLE_ORDER=['owner','staff','moderator','support','developer','verified','contributor','curator'];
  const ROLE_COLORS={
    owner:'#ff2638',
    staff:'#c05cff',
    moderator:'#62b4ff',
    support:'#32c8ff',
    developer:'#31d9ad',
    verified:'#579dff',
    contributor:'#ffc13d',
    curator:'#ff6be1'
  };

  const cache=new Map();

  function client(){
    try{if(window.chatSupabase?.rpc)return window.chatSupabase;}catch{}
    try{if(window.f2wSupabase?.rpc)return window.f2wSupabase;}catch{}
    try{if(window.supabaseClient?.rpc)return window.supabaseClient;}catch{}
    return null;
  }

  function validRole(value){
    value=String(value||'').toLowerCase();
    return ROLE_ORDER.includes(value)?value:'';
  }

  function paint(nameEl,role){
    role=validRole(role);
    if(!nameEl||!role)return;

    ROLE_ORDER.forEach(r=>nameEl.classList.remove(`f2w-role-${r}`));
    nameEl.classList.remove('f2w-no-role-name');
    nameEl.classList.add('f2w-role-name',`f2w-role-${role}`);
    nameEl.dataset.f2wRole=role;
    nameEl.dataset.f2wRoleDecorated='1';
    const color=ROLE_COLORS[role];
    nameEl.style.setProperty('--f2w-role-color',color);
    nameEl.style.setProperty('color',color,'important');
    nameEl.style.setProperty('-webkit-text-fill-color',color,'important');
  }

  async function resolveRole(username){
    const key=String(username||'').trim().toLowerCase();
    if(!key)return '';
    if(cache.has(key))return cache.get(key);

    if(key==='josh'){
      cache.set(key,'owner');
      return 'owner';
    }

    const c=client();
    if(!c)return '';

    try{
      const {data,error}=await c.rpc('get_public_name_effects',{p_usernames:[username]});
      if(!error && Array.isArray(data)){
        const row=data.find(item=>String(item?.username||'').toLowerCase()===key)||data[0];
        const role=validRole(row?.top_role||row?.role_key||row?.role);
        if(role){
          cache.set(key,role);
          return role;
        }
      }
    }catch{}

    try{
      const {data,error}=await c.rpc('get_public_profile_role',{target_username:username});
      if(!error){
        const row=Array.isArray(data)?data[0]:data;
        const role=validRole(row?.top_role||row?.role_key||row?.role||row);
        if(role){
          cache.set(key,role);
          return role;
        }
      }
    }catch{}

    cache.set(key,'');
    return '';
  }

  async function decorateAutocomplete(root=document){
    const rows=[...root.querySelectorAll?.('.user-search-result')||[]];
    await Promise.all(rows.map(async row=>{
      const username=String(row.dataset.username||'').trim();
      const name=row.querySelector('.user-search-name');
      if(!username||!name)return;

      const cached=cache.get(username.toLowerCase());
      if(cached){
        paint(name,cached);
        return;
      }

      const role=await resolveRole(username);
      if(role)paint(name,role);
    }));
  }

  window.f2wDecorateAutocompleteRolesV112=decorateAutocomplete;

  const observer=new MutationObserver(mutations=>{
    for(const m of mutations){
      for(const node of m.addedNodes){
        if(!(node instanceof Element))continue;
        if(node.matches?.('.user-search-result') || node.querySelector?.('.user-search-result')){
          decorateAutocomplete(node.parentElement||document);
        }
      }
    }
  });

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',()=>{
      observer.observe(document.documentElement,{childList:true,subtree:true});
    },{once:true});
  }else{
    observer.observe(document.documentElement,{childList:true,subtree:true});
  }
})();
// f2w-force-save:autocomplete-role-v112:1788290771
// f2w-force-save:operational-staff-nav-v116:1788295578
// f2w-force-save:chat-close-overlay-v117:1788295984

/* ============================================================
   F2W v125 — SITE-WIDE NOTIFICATIONS AUTHORITY
   ============================================================ */
(() => {
  'use strict';
  if(window.__f2wNotificationsV125)return;
  window.__f2wNotificationsV125=true;
  // v160: delegated to /v160-recovery.js to avoid duplicate clients/channels.
  return;

  const URL='https://viqufxlcxwgboyxbdhjb.supabase.co';
  const KEY='sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge';
  let client=null,channel=null;

  function db(){
    if(client)return client;
    if(!window.supabase?.createClient)return null;
    client=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    return client;
  }
  function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
  function relative(v){const ms=Math.max(0,Date.now()-new Date(v).getTime());if(ms<60000)return'just now';if(ms<3600000)return Math.floor(ms/60000)+'m ago';if(ms<86400000)return Math.floor(ms/3600000)+'h ago';return Math.floor(ms/86400000)+'d ago'}

  async function load(){
    const c=db();const list=document.getElementById('notification-list');const count=document.getElementById('notification-count');
    if(!c?.rpc||!list)return;
    try{
      const {data,error}=await c.rpc('get_my_notifications_v125',{p_limit:60});
      if(error)throw error;
      const rows=Array.isArray(data)?data:[];
      const unread=rows.filter(x=>!x.read_at).length;
      if(count){count.textContent=String(unread);count.hidden=!unread}
      list.innerHTML=rows.length?rows.map(n=>`<a class="f2w-v125-notification ${n.read_at?'read':'unread'}" href="${esc(n.link||'#')}">
        <strong>${esc(n.title||'Notification')}</strong>
        <span>${esc(n.message||'')}</span>
        <small>${esc(relative(n.created_at))}</small>
      </a>`).join(''):'<div class="v17-notification-empty">No notifications yet.</div>';
    }catch(error){
      list.innerHTML='<div class="v17-notification-empty">Notifications are unavailable right now.</div>';
    }
  }

  window.toggleNotifications=function(event){
    event?.preventDefault?.();event?.stopPropagation?.();
    const menu=document.getElementById('notification-menu');if(!menu)return;
    menu.hidden=!menu.hidden;
    if(!menu.hidden)load();
  };

  window.markAllNotificationsRead=async function(){
    const c=db();if(!c?.rpc)return;
    try{
      const {error}=await c.rpc('mark_my_notifications_read_v125');
      if(error)throw error;
      await load();
    }catch(error){console.warn('Mark all notifications read failed:',error)}
  };

  async function subscribe(){
    const c=db();if(!c?.auth)return;
    const {data}=await c.auth.getSession().catch(()=>({data:{session:null}}));
    const uid=data?.session?.user?.id;if(!uid)return;
    try{if(channel)c.removeChannel(channel)}catch{}
    try{
      channel=c.channel(`f2w-notify-v125-${uid}`)
        .on('postgres_changes',{event:'*',schema:'public',table:'f2w_notifications_v125',filter:`user_id=eq.${uid}`},load)
        .subscribe();
    }catch{}
    load();
  }

  document.addEventListener('click',e=>{
    const menu=document.getElementById('notification-menu');
    if(menu&&!menu.hidden&&!e.target.closest('#notification-wrap'))menu.hidden=true;
  });

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',subscribe,{once:true});else subscribe();
})();
// f2w-force-save:notifications-v125:1788300576

 
// f2w-force-save:v128-instant-profile-presence:1788304200

/* ============================================================
   Flix2Watch v143 — wide-screen / TV header polish
   Keeps search fields readable and action controls detached.
   ============================================================ */
(()=>{
  'use strict';

  const STYLE_ID='f2w-tv-header-v143';
  const CSS=`
@media (min-width:1700px) {
  body.f2w-main-page > header {
    padding-left:18px!important;
    padding-right:18px!important;
    gap:14px!important;
  }

  body.f2w-main-page > header > .header-tools {
    display:grid!important;
    grid-template-columns:max-content minmax(520px,1fr) max-content!important;
    grid-template-rows:44px!important;
    column-gap:14px!important;
    justify-content:stretch!important;
    width:auto!important;
    min-width:0!important;
  }

  body.f2w-main-page > header .f2w-primary-nav {
    width:max-content!important;
    min-width:0!important;
    gap:3px!important;
  }

  body.f2w-main-page > header .f2w-search-pair {
    width:100%!important;
    min-width:520px!important;
    max-width:760px!important;
    grid-template-columns:minmax(240px,1fr) minmax(240px,1fr)!important;
    gap:12px!important;
    margin:0!important;
  }

  body.f2w-main-page > header .search-container,
  body.f2w-main-page > header .user-search-container {
    min-width:240px!important;
    width:100%!important;
  }

  body.f2w-main-page > header #movie-search,
  body.f2w-main-page > header #user-search {
    width:100%!important;
    min-width:0!important;
    font-size:11px!important;
    letter-spacing:.01em!important;
    text-overflow:clip!important;
    white-space:nowrap!important;
  }

  body.f2w-main-page > header .f2w-action-cluster {
    position:static!important;
    display:flex!important;
    flex-flow:row nowrap!important;
    align-items:center!important;
    justify-content:flex-end!important;
    width:auto!important;
    min-width:0!important;
    max-width:none!important;
    gap:10px!important;
    margin-left:0!important;
    overflow:visible!important;
  }

  body.f2w-main-page > header .f2w-action-cluster > * {
    position:static!important;
    flex:0 0 auto!important;
    width:auto!important;
    min-width:74px!important;
    max-width:none!important;
    margin:0!important;
  }

  body.f2w-main-page > header .chat-button {
    width:auto!important;
    min-width:104px!important;
    padding-left:14px!important;
    padding-right:14px!important;
  }

  body.f2w-main-page > header #favorites-nav-btn { min-width:92px!important; }
  body.f2w-main-page > header #profile-nav-btn { min-width:82px!important; }
  body.f2w-main-page > header #support-nav-btn { min-width:86px!important; }
  body.f2w-main-page > header #account-btn,
  body.f2w-main-page > header #header-login-btn { min-width:88px!important; }
  body.f2w-main-page > header #header-signup-btn { min-width:104px!important; }
  body.f2w-main-page > header #notification-wrap,
  body.f2w-main-page > header #notification-btn { width:auto!important; min-width:118px!important; }
  body.f2w-main-page > header #staff-control-nav { width:auto!important; min-width:138px!important; }

  /* Hidden auth-state controls collapse completely instead of reserving empty grid slots. */
  body.f2w-main-page > header .f2w-action-cluster > [hidden],
  body.f2w-main-page.f2w-authenticated > header #header-login-btn,
  body.f2w-main-page.f2w-authenticated > header #header-signup-btn,
  body.f2w-main-page:not(.f2w-authenticated) > header #account-btn,
  body.f2w-main-page:not(.f2w-authenticated) > header #notification-wrap,
  body.f2w-main-page:not(.f2w-authenticated) > header #staff-control-nav {
    display:none!important;
  }
}

@media (min-width:2200px) {
  body.f2w-main-page > header .f2w-search-pair {
    min-width:660px!important;
    max-width:900px!important;
    grid-template-columns:minmax(300px,1fr) minmax(300px,1fr)!important;
  }
  body.f2w-main-page > header .search-container,
  body.f2w-main-page > header .user-search-container { min-width:300px!important; }
  body.f2w-main-page > header #movie-search,
  body.f2w-main-page > header #user-search { font-size:12px!important; }
}
`;

  function installStyle(){
    if(document.getElementById(STYLE_ID))return;
    const style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=CSS;
    (document.head||document.documentElement).appendChild(style);
  }

  function fixLabels(root=document){
    const movie=root.querySelector?.('#movie-search');
    if(movie){
      movie.placeholder='Search movies';
      movie.setAttribute('aria-label','Search movies and TV shows');
      movie.setAttribute('title','Search movies');
    }
    const users=root.querySelector?.('#user-search');
    if(users){
      users.placeholder='Search users';
      users.setAttribute('aria-label','Search Flix2Watch users');
      users.setAttribute('title','Search users');
    }
  }

  function boot(){
    installStyle();
    fixLabels();
    const observer=new MutationObserver(mutations=>{
      for(const mutation of mutations){
        for(const node of mutation.addedNodes){
          if(node.nodeType!==1)continue;
          if(node.matches?.('#movie-search,#user-search') || node.querySelector?.('#movie-search,#user-search')){
            fixLabels(document);
            return;
          }
        }
      }
    });
    observer.observe(document.documentElement,{childList:true,subtree:true});
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
// f2w-force-save:tv-header-v143:20260902

/* ============================================================
   Flix2Watch v157 — FINAL SITE-WIDE HEADER ACTION SPACING
   Keep every top-right action visually detached, even after
   legacy/TV runtime styles are injected later in startup.
   ============================================================ */
(()=>{
  'use strict';
  const STYLE_ID='f2w-header-action-spacing-v157';
  const install=()=>{
    let style=document.getElementById(STYLE_ID);
    if(!style){
      style=document.createElement('style');
      style.id=STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent=`
      body.f2w-main-page > header .f2w-action-cluster{
        display:flex!important;
        flex-flow:row nowrap!important;
        align-items:center!important;
        justify-content:flex-end!important;
        gap:12px!important;
        column-gap:12px!important;
      }
      body.f2w-main-page > header .f2w-action-cluster > *{
        margin-left:0!important;
        margin-right:0!important;
      }
      body.f2w-main-page > header #notification-wrap,
      body.f2w-main-page > header #staff-control-nav{
        margin-left:0!important;
        margin-right:0!important;
      }
      @media (min-width:1181px) and (max-width:1480px){
        body.f2w-main-page > header .f2w-action-cluster{
          gap:9px!important;
          column-gap:9px!important;
        }
        body.f2w-main-page > header .f2w-action-cluster .tool-btn,
        body.f2w-main-page > header .f2w-action-cluster .f2w-auth-top-btn,
        body.f2w-main-page > header .f2w-action-cluster #staff-control-nav{
          padding-left:10px!important;
          padding-right:10px!important;
        }
      }
      @media (min-width:1700px){
        body.f2w-main-page > header .f2w-action-cluster{
          gap:14px!important;
          column-gap:14px!important;
        }
      }
    `;
    // Keep this style physically last so old injected !important rules cannot win by order.
    if(style.parentNode===document.head) document.head.appendChild(style);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
  window.addEventListener('load',install,{once:true});
  setTimeout(install,250);
  setTimeout(install,1200);
})();

// v177-force-refresh-2026-09-02


/* F2W v225 — canonical responsive shared header layout. */
(()=>{
  'use strict';
  const STYLE_ID='f2w-header-layout-v225';
  const CSS="\n/* F2W v225 — canonical shared header layout. No fixed-width action grid. */\n@media (min-width:1181px) {\n  html body.f2w-main-page>header {\n    position:sticky!important;\n    top:0!important;\n    z-index:2147480000!important;\n    display:flex!important;\n    flex-flow:row nowrap!important;\n    align-items:center!important;\n    justify-content:flex-start!important;\n    gap:14px!important;\n    width:100%!important;\n    max-width:100%!important;\n    min-width:0!important;\n    height:auto!important;\n    min-height:84px!important;\n    max-height:none!important;\n    margin:0!important;\n    padding:10px 14px!important;\n    box-sizing:border-box!important;\n    overflow:visible!important;\n    transform:none!important;\n    translate:none!important;\n  }\n  html body.f2w-main-page>header>.logo {\n    position:static!important;\n    display:flex!important;\n    flex:0 0 145px!important;\n    width:145px!important;\n    min-width:145px!important;\n    max-width:145px!important;\n    height:56px!important;\n    margin:0!important;\n    padding:0!important;\n    align-items:center!important;\n    justify-content:flex-start!important;\n    transform:none!important;\n  }\n  html body.f2w-main-page>header>.logo img,\n  html body.f2w-main-page>header>.logo .logo-image {\n    display:block!important;\n    width:145px!important;\n    min-width:0!important;\n    max-width:145px!important;\n    height:auto!important;\n    max-height:56px!important;\n    margin:0!important;\n    object-fit:contain!important;\n    transform:none!important;\n  }\n  html body.f2w-main-page>header>.f2w-mobile-nav-toggle {\n    display:none!important;\n  }\n  html body.f2w-main-page>header>.header-tools {\n    position:static!important;\n    display:grid!important;\n    grid-template-columns:max-content minmax(220px,1fr)!important;\n    grid-template-rows:40px auto!important;\n    align-items:center!important;\n    align-content:center!important;\n    column-gap:12px!important;\n    row-gap:10px!important;\n    flex:1 1 0!important;\n    width:auto!important;\n    min-width:0!important;\n    max-width:none!important;\n    height:auto!important;\n    min-height:0!important;\n    max-height:none!important;\n    margin:0!important;\n    padding:0!important;\n    overflow:visible!important;\n    transform:none!important;\n    translate:none!important;\n  }\n  html body.f2w-main-page>header .f2w-primary-nav {\n    position:static!important;\n    display:flex!important;\n    grid-column:1!important;\n    grid-row:1!important;\n    flex:0 0 auto!important;\n    flex-flow:row nowrap!important;\n    align-items:center!important;\n    justify-content:flex-start!important;\n    gap:3px!important;\n    width:max-content!important;\n    min-width:0!important;\n    max-width:100%!important;\n    height:40px!important;\n    margin:0!important;\n    padding:0!important;\n    overflow:visible!important;\n  }\n  html body.f2w-main-page>header .f2w-nav-link,\n  html body.f2w-main-page>header .f2w-nav-button {\n    position:static!important;\n    display:inline-flex!important;\n    grid-column:auto!important;\n    grid-row:auto!important;\n    flex:0 0 auto!important;\n    align-items:center!important;\n    justify-content:center!important;\n    gap:6px!important;\n    width:auto!important;\n    min-width:0!important;\n    max-width:none!important;\n    height:38px!important;\n    min-height:38px!important;\n    max-height:38px!important;\n    margin:0!important;\n    padding:0 9px!important;\n    box-sizing:border-box!important;\n    font-size:10px!important;\n    line-height:1!important;\n    white-space:nowrap!important;\n    transform:none!important;\n    translate:none!important;\n  }\n  html body.f2w-main-page>header .f2w-search-pair {\n    position:static!important;\n    display:flex!important;\n    grid-column:2!important;\n    grid-row:1!important;\n    flex:1 1 0!important;\n    flex-flow:row nowrap!important;\n    align-items:center!important;\n    gap:8px!important;\n    width:100%!important;\n    min-width:220px!important;\n    max-width:none!important;\n    height:40px!important;\n    margin:0!important;\n    padding:0!important;\n  }\n  html body.f2w-main-page>header .search-container,\n  html body.f2w-main-page>header .user-search-container {\n    position:relative!important;\n    display:flex!important;\n    flex:1 1 0!important;\n    width:auto!important;\n    min-width:0!important;\n    max-width:none!important;\n    height:40px!important;\n    margin:0!important;\n    padding:0!important;\n  }\n  html body.f2w-main-page>header .search-bar,\n  html body.f2w-main-page>header .user-search-bar,\n  html body.f2w-main-page>header #movie-search,\n  html body.f2w-main-page>header #user-search {\n    display:block!important;\n    flex:1 1 auto!important;\n    width:100%!important;\n    min-width:0!important;\n    max-width:100%!important;\n    height:40px!important;\n    min-height:40px!important;\n    margin:0!important;\n    box-sizing:border-box!important;\n    font-size:11px!important;\n  }\n\n  /* The action controls are a flex row with natural button widths and one\n     consistent gap. Hidden auth variants do not reserve phantom positions. */\n  html body.f2w-main-page>header .f2w-action-cluster {\n    position:static!important;\n    display:flex!important;\n    grid-column:1 / -1!important;\n    grid-row:2!important;\n    flex:0 1 auto!important;\n    flex-flow:row wrap!important;\n    align-items:center!important;\n    align-content:center!important;\n    justify-content:flex-end!important;\n    gap:10px!important;\n    column-gap:10px!important;\n    row-gap:10px!important;\n    width:100%!important;\n    min-width:0!important;\n    max-width:100%!important;\n    height:auto!important;\n    min-height:40px!important;\n    max-height:none!important;\n    margin:0!important;\n    padding:0!important;\n    overflow:visible!important;\n    grid-template-columns:none!important;\n    grid-template-rows:none!important;\n    grid-auto-flow:unset!important;\n    transform:none!important;\n    translate:none!important;\n  }\n  html body.f2w-main-page>header .f2w-action-cluster>button,\n  html body.f2w-main-page>header .f2w-action-cluster>#notification-wrap {\n    position:static!important;\n    display:inline-flex!important;\n    grid-column:auto!important;\n    grid-row:auto!important;\n    flex:0 0 auto!important;\n    align-items:center!important;\n    justify-content:center!important;\n    gap:7px!important;\n    width:max-content!important;\n    min-width:max-content!important;\n    max-width:none!important;\n    height:40px!important;\n    min-height:40px!important;\n    max-height:40px!important;\n    margin:0!important;\n    padding:0 12px!important;\n    box-sizing:border-box!important;\n    white-space:nowrap!important;\n    overflow:visible!important;\n    text-overflow:clip!important;\n    line-height:1!important;\n    transform:none!important;\n    translate:none!important;\n  }\n  html body.f2w-main-page>header #notification-wrap {\n    position:relative!important;\n    flex:0 0 auto!important;\n    align-items:center!important;\n    width:max-content!important;\n    min-width:max-content!important;\n    max-width:none!important;\n    padding:0!important;\n  }\n  html body.f2w-main-page>header #notification-wrap>#notification-btn {\n    position:relative!important;\n    display:inline-flex!important;\n    flex:0 0 auto!important;\n    align-items:center!important;\n    justify-content:center!important;\n    gap:7px!important;\n    width:max-content!important;\n    min-width:max-content!important;\n    max-width:none!important;\n    height:40px!important;\n    min-height:40px!important;\n    margin:0!important;\n    padding:0 12px!important;\n    white-space:nowrap!important;\n    overflow:visible!important;\n    box-sizing:border-box!important;\n  }\n  html body.f2w-main-page>header #staff-control-nav {\n    width:max-content!important;\n    min-width:max-content!important;\n    max-width:none!important;\n    padding-left:14px!important;\n    padding-right:14px!important;\n    font-size:10px!important;\n  }\n  html body.f2w-main-page>header .f2w-action-cluster>button>i,\n  html body.f2w-main-page>header #notification-btn>i {\n    flex:0 0 auto!important;\n    margin:0!important;\n  }\n  html body.f2w-main-page>header .f2w-action-cluster>[hidden],\n  html body.f2w-main-page>header #header-login-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #header-login-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #header-signup-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #header-signup-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #favorites-nav-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #favorites-nav-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #profile-nav-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #profile-nav-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #support-nav-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #support-nav-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #account-btn[style*=\"display:none\"],\n  html body.f2w-main-page>header #account-btn[style*=\"display: none\"],\n  html body.f2w-main-page>header #notification-wrap[style*=\"display:none\"],\n  html body.f2w-main-page>header #notification-wrap[style*=\"display: none\"],\n  html body.f2w-main-page>header #staff-control-nav[hidden],\n  html body.f2w-main-page>header #staff-control-nav[style*=\"display:none\"],\n  html body.f2w-main-page>header #staff-control-nav[style*=\"display: none\"] {\n    display:none!important;\n    visibility:hidden!important;\n    opacity:0!important;\n    pointer-events:none!important;\n  }\n  html body.f2w-main-page>header #notification-menu {\n    position:absolute!important;\n    top:calc(100% + 8px)!important;\n    right:0!important;\n    left:auto!important;\n    z-index:2147482000!important;\n  }\n}\n@media (min-width:1750px) {\n  html body.f2w-main-page>header>.header-tools {\n    grid-template-columns:max-content minmax(260px,1fr) max-content!important;\n    grid-template-rows:42px!important;\n    column-gap:14px!important;\n    row-gap:0!important;\n  }\n  html body.f2w-main-page>header .f2w-primary-nav {\n    grid-column:1!important;\n    grid-row:1!important;\n  }\n  html body.f2w-main-page>header .f2w-search-pair {\n    grid-column:2!important;\n    grid-row:1!important;\n    min-width:260px!important;\n  }\n  html body.f2w-main-page>header .f2w-action-cluster {\n    grid-column:3!important;\n    grid-row:1!important;\n    flex-flow:row nowrap!important;\n    flex:0 0 auto!important;\n    width:max-content!important;\n    min-width:0!important;\n    max-width:100%!important;\n    justify-content:flex-end!important;\n    margin-left:0!important;\n  }\n}\n";
  function install(){
    if(!document.body)return;
    let style=document.getElementById(STYLE_ID);
    if(!style){style=document.createElement('style');style.id=STYLE_ID;}
    style.textContent=CSS;
    // The body-end style wins over old page-local header rules and earlier injected styles.
    document.body.appendChild(style);
  }
  install();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
  window.addEventListener('load',install,{once:true});
  window.addEventListener('pageshow',()=>install(),{passive:true});
  setTimeout(install,350);
  setTimeout(install,1600);
  if(document.body&&!window.__f2wHeaderLayoutObserverV225){
    const observer=new MutationObserver(records=>{
      let lateStyle=false;
      for(const record of records)for(const node of record.addedNodes){
        if(node===document.getElementById(STYLE_ID)||node.id==='f2w-header-guard-v280')continue;
        if(node.nodeType===1&&(node.tagName==='STYLE'||(node.tagName==='LINK'&&node.rel==='stylesheet')))lateStyle=true;
      }
      if(lateStyle)install();
    });
    observer.observe(document.head,{childList:true});
    observer.observe(document.body,{childList:true});
    window.__f2wHeaderLayoutObserverV225=observer;
  }
})();



/* F2W v280 — final header layout guard + responsive guest auth placement */
(()=>{
  'use strict';
  if(window.__f2wHeaderGuardV280)return;
  window.__f2wHeaderGuardV280=true;

  const STYLE_ID='f2w-header-guard-v280';
  const css=[
    '@media(min-width:1181px){',
    'html body.f2w-main-page>header{display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;min-height:84px!important;max-height:none!important;gap:14px!important;padding:10px 14px!important;box-sizing:border-box!important;overflow:visible!important;transform:none!important;translate:none!important}',
    'html body.f2w-main-page>header>.logo{position:static!important;display:flex!important;flex:0 0 145px!important;width:145px!important;min-width:145px!important;max-width:145px!important;height:56px!important;margin:0!important;padding:0!important;align-items:center!important;justify-content:flex-start!important}',
    'html body.f2w-main-page>header>.logo img,html body.f2w-main-page>header>.logo .logo-image{display:block!important;width:145px!important;min-width:0!important;max-width:145px!important;height:auto!important;max-height:56px!important;object-fit:contain!important}',
    'html body.f2w-main-page>header>.f2w-mobile-nav-toggle{display:none!important}',
    'html body.f2w-main-page>header>.header-tools{position:static!important;display:grid!important;grid-template-columns:max-content minmax(220px,1fr)!important;grid-template-rows:40px auto!important;align-items:center!important;align-content:center!important;column-gap:12px!important;row-gap:10px!important;flex:1 1 0!important;width:auto!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;transform:none!important;translate:none!important}',
    'html body.f2w-main-page>header .f2w-primary-nav{position:static!important;display:flex!important;grid-column:1!important;grid-row:1!important;flex:0 0 auto!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:3px!important;width:max-content!important;min-width:0!important;max-width:100%!important;height:40px!important;margin:0!important;padding:0!important;overflow:visible!important}',
    'html body.f2w-main-page>header .f2w-search-pair{position:static!important;display:flex!important;grid-column:2!important;grid-row:1!important;flex:1 1 0!important;flex-flow:row nowrap!important;align-items:center!important;gap:8px!important;width:100%!important;min-width:220px!important;max-width:none!important;height:40px!important;margin:0!important;padding:0!important}',
    'html body.f2w-main-page>header .search-container,html body.f2w-main-page>header .user-search-container{position:relative!important;display:flex!important;flex:1 1 0!important;width:auto!important;min-width:0!important;max-width:none!important;height:40px!important;margin:0!important;padding:0!important}',
    'html body.f2w-main-page>header .search-bar,html body.f2w-main-page>header .user-search-bar,html body.f2w-main-page>header #movie-search,html body.f2w-main-page>header #user-search{display:block!important;flex:1 1 auto!important;width:100%!important;min-width:0!important;max-width:100%!important;height:40px!important;min-height:40px!important;margin:0!important;box-sizing:border-box!important;font-size:11px!important}',
    'html body.f2w-main-page>header .f2w-action-cluster{position:static!important;display:flex!important;grid-column:1/-1!important;grid-row:2!important;flex:0 1 auto!important;flex-flow:row wrap!important;align-items:center!important;align-content:center!important;justify-content:flex-end!important;gap:8px!important;row-gap:8px!important;column-gap:8px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:40px!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;grid-template-columns:none!important;grid-template-rows:none!important;grid-auto-flow:unset!important;transform:none!important;translate:none!important}',
    'html body.f2w-main-page>header .f2w-action-cluster>*{position:static!important;display:inline-flex!important;grid-column:auto!important;grid-row:auto!important;flex:0 0 auto!important;float:none!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:max-content!important;min-width:max-content!important;max-width:100%!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0 12px!important;box-sizing:border-box!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;line-height:1!important;transform:none!important;translate:none!important}',
    'html body.f2w-main-page>header #notification-wrap{position:relative!important;flex:0 0 auto!important;width:max-content!important;min-width:max-content!important;max-width:100%!important;padding:0!important}',
    'html body.f2w-main-page>header #notification-wrap>#notification-btn{position:relative!important;display:inline-flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:center!important;width:max-content!important;min-width:max-content!important;max-width:100%!important;height:40px!important;min-height:40px!important;margin:0!important;padding:0 12px!important;white-space:nowrap!important;overflow:visible!important;box-sizing:border-box!important}',
    'html body.f2w-main-page>header #staff-control-nav{width:max-content!important;min-width:max-content!important;max-width:100%!important;padding-left:14px!important;padding-right:14px!important;font-size:10px!important}',
    'html body.f2w-main-page>header .f2w-action-cluster>[hidden],html body.f2w-main-page>header .f2w-action-cluster>[style*="display:none"],html body.f2w-main-page>header .f2w-action-cluster>[style*="display: none"]{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}',
    'html body.f2w-main-page>header #notification-menu{position:absolute!important;top:calc(100% + 8px)!important;right:0!important;left:auto!important;z-index:2147482000!important}',
    '}',
    '@media(min-width:1750px){',
    'html body.f2w-main-page>header>.header-tools{grid-template-columns:max-content minmax(260px,1fr) max-content!important;grid-template-rows:42px!important;column-gap:14px!important;row-gap:0!important}',
    'html body.f2w-main-page>header .f2w-primary-nav{grid-column:1!important;grid-row:1!important}',
    'html body.f2w-main-page>header .f2w-search-pair{grid-column:2!important;grid-row:1!important;min-width:260px!important}',
    'html body.f2w-main-page>header .f2w-action-cluster{grid-column:3!important;grid-row:1!important;flex-flow:row nowrap!important;flex:0 0 auto!important;width:max-content!important;min-width:0!important;max-width:100%!important;justify-content:flex-end!important;margin-left:0!important}',
    '}',
    '@media(max-width:1180px){',
    'body.f2w-home-page .f2w-mobile-auth-menu{display:block!important;flex:0 0 auto!important;width:100%!important;min-width:0!important;margin:2px 0 0!important;padding:12px!important;border:1px solid rgba(120,150,180,.22)!important;border-radius:14px!important;background:rgba(255,255,255,.035)!important;box-sizing:border-box!important}',
    'body.f2w-home-page .f2w-mobile-auth-menu-title{margin:0 0 10px!important;color:#e8eef8!important;font:800 12px/1.3 Inter,system-ui,sans-serif!important;letter-spacing:.08em!important;text-transform:uppercase!important}',
    'body.f2w-home-page .f2w-mobile-auth-menu .f2w-guest-brand{display:block!important;width:100%!important;max-width:none!important;margin:0!important}',
    'body.f2w-home-page .f2w-mobile-auth-menu .f2w-guest-brand img{max-width:min(180px,70%)!important;height:auto!important}',
    '}',
    /* v286: override conflicting legacy grid widths and separate every action. */
    '@media(min-width:1181px){',
    'html body.f2w-main-page>header>.header-tools>.f2w-action-cluster{display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-end!important;gap:12px!important;column-gap:12px!important;row-gap:0!important;min-width:0!important;height:40px!important;min-height:40px!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;grid-template-columns:none!important;grid-template-rows:none!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-action-cluster>button,html body.f2w-main-page>header>.header-tools>.f2w-action-cluster>#notification-wrap{position:static!important;display:inline-flex!important;flex:0 0 auto!important;float:none!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:auto!important;min-width:0!important;max-width:none!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0 12px!important;box-sizing:border-box!important;white-space:nowrap!important;line-height:1!important;text-align:center!important;transform:none!important;translate:none!important}',
    'html body.f2w-main-page>header #header-login-btn{min-width:88px!important}',
    'html body.f2w-main-page>header #header-signup-btn{min-width:100px!important}',
    'html body.f2w-main-page>header #favorites-nav-btn{min-width:96px!important}',
    'html body.f2w-main-page>header #profile-nav-btn{min-width:86px!important}',
    'html body.f2w-main-page>header #support-nav-btn{min-width:88px!important}',
    'html body.f2w-main-page>header #account-btn{min-width:88px!important}',
    'html body.f2w-main-page>header #notification-wrap{position:relative!important;flex:0 0 auto!important;width:max-content!important;min-width:0!important;max-width:none!important;padding:0!important}',
    'html body.f2w-main-page>header #notification-wrap>#notification-btn{position:relative!important;display:inline-flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:center!important;width:max-content!important;min-width:128px!important;max-width:none!important;height:40px!important;margin:0!important;padding:0 12px!important;box-sizing:border-box!important;white-space:nowrap!important}',
    'html body.f2w-main-page>header #staff-control-nav{width:max-content!important;min-width:136px!important;max-width:none!important;padding:0 14px!important;font-size:10px!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-action-cluster>button>i,html body.f2w-main-page>header #notification-btn>i{flex:0 0 auto!important;width:auto!important;min-width:0!important;margin:0!important;line-height:1!important}',
    'html body.f2w-main-page:not(.f2w-authenticated)>header #favorites-nav-btn,html body.f2w-main-page:not(.f2w-authenticated)>header #profile-nav-btn,html body.f2w-main-page:not(.f2w-authenticated)>header #account-btn,html body.f2w-main-page:not(.f2w-authenticated)>header #notification-wrap,html body.f2w-main-page:not(.f2w-authenticated)>header #staff-control-nav{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}',
    'html body.f2w-main-page:not(.f2w-authenticated)>header #header-login-btn,html body.f2w-main-page:not(.f2w-authenticated)>header #header-signup-btn,html body.f2w-main-page:not(.f2w-authenticated)>header #support-nav-btn{display:inline-flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}',
    'html body.f2w-main-page.f2w-authenticated>header #header-login-btn,html body.f2w-main-page.f2w-authenticated>header #header-signup-btn{display:none!important;visibility:hidden!important;pointer-events:none!important}',
    'html body.f2w-main-page.f2w-authenticated>header #favorites-nav-btn,html body.f2w-main-page.f2w-authenticated>header #profile-nav-btn,html body.f2w-main-page.f2w-authenticated>header #support-nav-btn,html body.f2w-main-page.f2w-authenticated>header #account-btn,html body.f2w-main-page.f2w-authenticated>header #notification-wrap{display:inline-flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}',
    'html body.f2w-main-page.f2w-authenticated>header #staff-control-nav:not([hidden]){display:inline-flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}',
    '}',
    '@media(min-width:1181px) and (max-width:1749px){',
    'html body.f2w-main-page>header>.header-tools{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:40px 40px 40px!important;row-gap:9px!important;column-gap:0!important;height:138px!important;min-height:138px!important;max-height:none!important;min-width:0!important;width:auto!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-primary-nav{grid-column:1!important;grid-row:1!important;width:100%!important;min-width:0!important;max-width:100%!important;gap:4px!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-search-pair{display:grid!important;grid-column:1!important;grid-row:2!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;width:100%!important;min-width:0!important;max-width:none!important;height:40px!important;gap:8px!important;margin:0!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-action-cluster{grid-column:1!important;grid-row:3!important;width:100%!important;max-width:100%!important}',
    '}',
    '@media(min-width:1750px){',
    'html body.f2w-main-page>header>.header-tools{display:grid!important;grid-template-columns:max-content minmax(360px,1fr) max-content!important;grid-template-rows:42px!important;column-gap:12px!important;row-gap:0!important;height:42px!important;min-height:42px!important;max-height:42px!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-primary-nav{grid-column:1!important;grid-row:1!important;width:max-content!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-search-pair{grid-column:2!important;grid-row:1!important;min-width:360px!important}',
    'html body.f2w-main-page>header>.header-tools>.f2w-action-cluster{grid-column:3!important;grid-row:1!important;width:max-content!important;max-width:100%!important;flex-flow:row nowrap!important;justify-content:flex-end!important;gap:10px!important;column-gap:10px!important}',
    '}'
  ].join('\n');

  function installStyle(){
    if(!document.body)return;
    let style=document.getElementById(STYLE_ID);
    if(!style){style=document.createElement('style');style.id=STYLE_ID;}
    style.textContent=css;
    if(style.parentNode!==document.body||document.body.lastElementChild!==style)document.body.appendChild(style);
  }

  let authCard=null,homeRail=null,originalNext=null,authMenu=null,authObserver=null;
  function restoreGuestAuth(){
    if(homeRail&&authCard&&authCard.parentNode!==homeRail){
      homeRail.insertBefore(authCard,originalNext&&originalNext.parentNode===homeRail?originalNext:null);
    }
    authMenu?.remove();
  }
  function syncGuestAuth(){
    if(!document.body?.classList.contains('f2w-home-page'))return;
    if(!authCard){
      authCard=document.querySelector('.f2w-guest-rail>.f2w-guest-brand');
      if(!authCard)return;
      homeRail=authCard.parentNode;
      originalNext=authCard.nextSibling;
    }
    const loggedIn=document.body.classList.contains('f2w-authenticated');
    const isTV=document.body.classList.contains('f2w-smart-tv-home');
    const mobile=!isTV&&(window.matchMedia?.('(max-width: 1180px)').matches||window.innerWidth<=1180);
    if(loggedIn)homeRail?.setAttribute('hidden','');
    else homeRail?.removeAttribute('hidden');
    if(loggedIn||!mobile){restoreGuestAuth();return;}

    const tools=document.querySelector('body.f2w-main-page>header>.header-tools');
    if(!tools)return;
    if(!authMenu){
      authMenu=document.createElement('section');
      authMenu.className='f2w-mobile-auth-menu';
      authMenu.setAttribute('aria-label','Account access');
      const heading=document.createElement('div');
      heading.className='f2w-mobile-auth-menu-title';
      heading.textContent='Account access';
      authMenu.appendChild(heading);
    }
    if(authCard.parentNode!==authMenu)authMenu.appendChild(authCard);
    if(authMenu.parentNode!==tools)tools.insertBefore(authMenu,tools.firstChild);
  }

  function ready(){
    installStyle();
    syncGuestAuth();
    setTimeout(()=>{installStyle();syncGuestAuth()},250);
    setTimeout(installStyle,1600);
    if(document.body&&!authObserver){
      authObserver=new MutationObserver(records=>{
        if(records.some(record=>record.type==='attributes'&&record.attributeName==='class'))syncGuestAuth();
      });
      authObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
  else ready();
  window.addEventListener('load',installStyle,{passive:true});
  window.addEventListener('pageshow',()=>{installStyle();syncGuestAuth()},{passive:true});
  window.addEventListener('resize',syncGuestAuth,{passive:true});
  window.addEventListener('orientationchange',()=>setTimeout(syncGuestAuth,100),{passive:true});

  if(document.head){
    const headObserver=new MutationObserver(records=>{
      const lateStyle=records.some(record=>Array.from(record.addedNodes).some(node=>node.nodeType===1&&(node.tagName==='STYLE'||(node.tagName==='LINK'&&node.rel==='stylesheet'))));
      if(lateStyle)setTimeout(installStyle,0);
    });
    headObserver.observe(document.head,{childList:true});
  }
  if(document.body){
    const bodyObserver=new MutationObserver(records=>{
      const lateStyle=records.some(record=>Array.from(record.addedNodes).some(node=>node.nodeType===1&&node!==document.getElementById(STYLE_ID)&&(node.tagName==='STYLE'||(node.tagName==='LINK'&&node.rel==='stylesheet'))));
      if(lateStyle)setTimeout(installStyle,0);
    });
    bodyObserver.observe(document.body,{childList:true});
  }
})();



/* F2W v287 — final structural repair for the shared header.
   Keep navigation, search and action buttons in separate, predictable groups.
   Reassert geometry on the actual controls so legacy ID rules cannot stretch them. */
(()=>{
  'use strict';
  if(window.__f2wHeaderStructureV287)return;
  window.__f2wHeaderStructureV287=true;

  const STYLE_ID='f2w-header-structure-v287';
  const CSS=`
  @media (min-width:1181px) {
    html body.f2w-main-page > header {
      box-sizing:border-box!important;
      width:100%!important;
      max-width:100%!important;
      overflow:visible!important;
      align-items:center!important;
    }
    html body.f2w-main-page > header > .header-tools {
      min-width:0!important;
      max-width:none!important;
      box-sizing:border-box!important;
      overflow:visible!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav {
      display:flex!important;
      flex-flow:row nowrap!important;
      align-items:center!important;
      width:max-content!important;
      min-width:0!important;
      max-width:none!important;
      gap:4px!important;
      overflow:visible!important;
      white-space:nowrap!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav > a,
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav > button,
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav > .f2w-genre-wrap {
      flex:0 0 auto!important;
      width:max-content!important;
      min-width:0!important;
      max-width:none!important;
      white-space:nowrap!important;
      overflow:visible!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair {
      display:grid!important;
      grid-template-columns:repeat(2,minmax(0,1fr))!important;
      width:100%!important;
      min-width:360px!important;
      max-width:none!important;
      margin:0!important;
      gap:8px!important;
      box-sizing:border-box!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair > .search-container,
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair > .user-search-container {
      position:relative!important;
      display:flex!important;
      flex:1 1 0!important;
      width:100%!important;
      min-width:0!important;
      max-width:none!important;
      overflow:visible!important;
      box-sizing:border-box!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair #movie-search,
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair #user-search {
      display:block!important;
      flex:1 1 auto!important;
      width:100%!important;
      min-width:0!important;
      max-width:100%!important;
      padding:0 44px 0 34px!important;
      box-sizing:border-box!important;
      overflow:hidden!important;
      white-space:nowrap!important;
      text-overflow:ellipsis!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair > .user-search-container > .user-search-submit {
      position:absolute!important;
      top:50%!important;
      right:5px!important;
      bottom:auto!important;
      left:auto!important;
      transform:translateY(-50%)!important;
      display:grid!important;
      place-items:center!important;
      flex:0 0 32px!important;
      width:32px!important;
      min-width:32px!important;
      max-width:32px!important;
      height:32px!important;
      min-height:32px!important;
      max-height:32px!important;
      margin:0!important;
      padding:0!important;
      box-sizing:border-box!important;
      overflow:hidden!important;
      z-index:8!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster {
      position:static!important;
      display:flex!important;
      flex:0 0 auto!important;
      flex-flow:row nowrap!important;
      align-items:center!important;
      justify-content:flex-end!important;
      gap:12px!important;
      column-gap:12px!important;
      row-gap:0!important;
      width:max-content!important;
      min-width:0!important;
      max-width:100%!important;
      height:40px!important;
      min-height:40px!important;
      max-height:none!important;
      margin:0!important;
      padding:0!important;
      overflow:visible!important;
      grid-template-columns:none!important;
      grid-template-rows:none!important;
      grid-column:auto!important;
      grid-row:auto!important;
      box-sizing:border-box!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster > button,
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster > a,
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster > .v17-notification-wrap,
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster > .v17-notification-wrap > button {
      position:static!important;
      display:inline-flex!important;
      flex:0 0 auto!important;
      align-items:center!important;
      justify-content:center!important;
      width:max-content!important;
      min-width:0!important;
      max-width:none!important;
      height:40px!important;
      min-height:40px!important;
      max-height:40px!important;
      margin:0!important;
      padding:0 12px!important;
      box-sizing:border-box!important;
      white-space:nowrap!important;
      overflow:visible!important;
      text-overflow:clip!important;
      line-height:1!important;
      transform:none!important;
      translate:none!important;
    }
    html body.f2w-main-page > header #header-login-btn {min-width:88px!important;width:max-content!important}
    html body.f2w-main-page > header #header-signup-btn {min-width:100px!important;width:max-content!important}
    html body.f2w-main-page > header #favorites-nav-btn {min-width:96px!important;width:max-content!important}
    html body.f2w-main-page > header #profile-nav-btn {min-width:88px!important;width:max-content!important}
    html body.f2w-main-page > header #support-nav-btn {min-width:92px!important;width:max-content!important;max-width:max-content!important;flex:0 0 auto!important}
    html body.f2w-main-page > header #account-btn {min-width:88px!important;width:max-content!important}
    html body.f2w-main-page > header #notification-wrap {
      position:relative!important;
      flex:0 0 auto!important;
      width:max-content!important;
      min-width:0!important;
      max-width:none!important;
      margin:0!important;
      padding:0!important;
    }
    html body.f2w-main-page > header #notification-wrap > #notification-btn {
      display:inline-flex!important;
      width:max-content!important;
      min-width:128px!important;
      max-width:none!important;
      height:40px!important;
      min-height:40px!important;
      margin:0!important;
      padding:0 12px!important;
    }
    html body.f2w-main-page > header #staff-control-nav {
      width:max-content!important;
      min-width:136px!important;
      max-width:none!important;
      flex:0 0 auto!important;
      padding:0 14px!important;
    }
    html body.f2w-main-page > header #f2w-discord-join-v250,
    html body.f2w-main-page > header .f2w-discord-nav-link,
    html body.f2w-main-page > header .f2w-live-sports-link {
      flex:0 0 auto!important;
      width:max-content!important;
      min-width:0!important;
      max-width:none!important;
      white-space:nowrap!important;
      overflow:visible!important;
    }
  }

  @media (min-width:1750px) {
    html body.f2w-main-page > header {
      display:flex!important;
      flex-flow:row nowrap!important;
      align-items:center!important;
      gap:14px!important;
      min-height:84px!important;
      height:84px!important;
      max-height:84px!important;
      padding:10px 14px!important;
    }
    html body.f2w-main-page > header > .logo {
      flex:0 0 136px!important;
      width:136px!important;
      min-width:136px!important;
      max-width:136px!important;
    }
    html body.f2w-main-page > header > .header-tools {
      display:grid!important;
      grid-template-columns:max-content minmax(360px,1fr) max-content!important;
      grid-template-rows:42px!important;
      align-items:center!important;
      column-gap:14px!important;
      row-gap:0!important;
      flex:1 1 0!important;
      width:auto!important;
      min-width:0!important;
      max-width:none!important;
      height:42px!important;
      min-height:42px!important;
      max-height:42px!important;
      margin:0!important;
      padding:0!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav {
      grid-column:1!important;
      grid-row:1!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair {
      grid-column:2!important;
      grid-row:1!important;
      min-width:360px!important;
      max-width:none!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster {
      grid-column:3!important;
      grid-row:1!important;
      justify-self:end!important;
      width:max-content!important;
      max-width:100%!important;
      flex-flow:row nowrap!important;
    }
  }

  @media (min-width:1181px) and (max-width:1749px) {
    html body.f2w-main-page > header {
      display:grid!important;
      grid-template-columns:122px minmax(0,1fr)!important;
      grid-template-rows:minmax(150px,auto)!important;
      align-items:center!important;
      min-height:158px!important;
      height:auto!important;
      max-height:none!important;
      padding:10px 14px!important;
      gap:0 12px!important;
    }
    html body.f2w-main-page > header > .logo {
      grid-column:1!important;
      grid-row:1!important;
      width:122px!important;
      min-width:122px!important;
      max-width:122px!important;
      flex:none!important;
    }
    html body.f2w-main-page > header > .header-tools {
      grid-column:2!important;
      grid-row:1!important;
      display:grid!important;
      grid-template-columns:minmax(0,1fr)!important;
      grid-template-rows:40px 40px 40px!important;
      row-gap:9px!important;
      column-gap:0!important;
      width:100%!important;
      min-width:0!important;
      max-width:none!important;
      height:138px!important;
      min-height:138px!important;
      max-height:none!important;
      margin:0!important;
      padding:0!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-primary-nav {
      grid-column:1!important;
      grid-row:1!important;
      width:100%!important;
      min-width:0!important;
      max-width:100%!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-search-pair {
      grid-column:1!important;
      grid-row:2!important;
      min-width:0!important;
      width:100%!important;
    }
    html body.f2w-main-page > header > .header-tools > .f2w-action-cluster {
      grid-column:1!important;
      grid-row:3!important;
      width:100%!important;
      max-width:100%!important;
      flex-flow:row wrap!important;
      justify-content:flex-end!important;
      height:auto!important;
      min-height:40px!important;
    }
  }
  `;

  const important=(el,values)=>{
    if(!el)return;
    for(const [name,value] of Object.entries(values))el.style.setProperty(name,value,'important');
  };
  function repair(){
    const header=document.querySelector('body.f2w-main-page > header');
    const tools=header?.querySelector(':scope > .header-tools');
    if(!header||!tools||window.innerWidth<=1180)return;

    const nav=tools.querySelector(':scope > .f2w-primary-nav');
    const search=tools.querySelector(':scope > .f2w-search-pair');
    const actions=tools.querySelector(':scope > .f2w-action-cluster');
    if(!nav||!search||!actions)return;

    if(nav.parentElement!==tools||tools.firstElementChild!==nav)tools.insertBefore(nav,tools.firstElementChild);
    if(search.parentElement!==tools||nav.nextElementSibling!==search)tools.insertBefore(search,nav.nextElementSibling);
    if(actions.parentElement!==tools||search.nextElementSibling!==actions)tools.insertBefore(actions,search.nextElementSibling);

    const actionIds=['header-login-btn','header-signup-btn','favorites-nav-btn','profile-nav-btn','support-nav-btn','account-btn','notification-wrap','staff-control-nav'];
    for(const id of actionIds){
      const el=header.querySelector('#'+id);
      if(el&&el.parentElement!==actions)actions.appendChild(el);
    }

    const navSelectors=['#f2w-discord-join-v250','.f2w-discord-nav-link','.f2w-live-sports-link','[data-f2w-live-sports]','[data-v35-leaderboard]','a[href="/leaderboard/"]','a[href="/live/"]'];
    for(const selector of navSelectors){
      header.querySelectorAll(selector).forEach(el=>{
        if(!nav.contains(el))nav.appendChild(el);
      });
    }

    const userContainer=search.querySelector('.user-search-container');
    const arrow=search.querySelector('.user-search-submit,[data-user-search-submit],button[onclick*="submitUserDirectorySearch"]');
    if(userContainer&&arrow&&arrow.parentElement!==userContainer)userContainer.appendChild(arrow);

    const wide=window.innerWidth>=1750;
    important(actions,{
      display:'flex',position:'static',flex:'0 0 auto',width:wide?'max-content':'100%',
      'min-width':'0','max-width':'100%',height:'40px','min-height':'40px',
      'max-height':'none','flex-flow':wide?'row nowrap':'row wrap',
      'justify-content':'flex-end',gap:'12px','column-gap':'12px','row-gap':'8px',
      'margin':'0','padding':'0','grid-template-columns':'none','grid-template-rows':'none',
      'grid-column':'auto','grid-row':'auto',overflow:'visible','box-sizing':'border-box'
    });
    for(const el of actions.querySelectorAll(':scope > button,:scope > a,:scope > .v17-notification-wrap')){
      important(el,{
        position:'static',flex:'0 0 auto',width:'max-content','min-width':'0',
        'max-width':'none',height:'40px','min-height':'40px','max-height':'40px',
        margin:'0',padding:'0 12px','box-sizing':'border-box','white-space':'nowrap',
        overflow:'visible','text-overflow':'clip','line-height':'1','transform':'none','translate':'none'
      });
    }
    const minWidths={
      'header-login-btn':'88px','header-signup-btn':'100px','favorites-nav-btn':'96px',
      'profile-nav-btn':'88px','support-nav-btn':'92px','account-btn':'88px',
      'staff-control-nav':'136px'
    };
    for(const [id,width] of Object.entries(minWidths)){
      important(header.querySelector('#'+id),{width:'max-content','min-width':width,'max-width':'max-content',flex:'0 0 auto'});
    }
    important(header.querySelector('#notification-wrap'),{
      position:'relative',flex:'0 0 auto',width:'max-content',
      'min-width':'0','max-width':'none',margin:'0',padding:'0'
    });
    important(header.querySelector('#notification-btn'),{
      display:'inline-flex',width:'max-content','min-width':'128px','max-width':'none',
      height:'40px','min-height':'40px',margin:'0',padding:'0 12px'
    });
    important(header.querySelector('#f2w-discord-join-v250'),{
      display:'inline-flex',width:'max-content','min-width':'132px','max-width':'max-content',
      flex:'0 0 auto',height:'40px','min-height':'40px','max-height':'40px',
      margin:'0',padding:'0 12px','white-space':'nowrap','overflow':'visible'
    });
    important(arrow,{
      position:'absolute',top:'50%',right:'5px',bottom:'auto',left:'auto',
      transform:'translateY(-50%)',display:'grid','place-items':'center',
      flex:'0 0 32px',width:'32px','min-width':'32px','max-width':'32px',
      height:'32px','min-height':'32px','max-height':'32px',margin:'0',padding:'0',
      'box-sizing':'border-box',overflow:'hidden'
    });
    important(userContainer,{position:'relative',display:'flex',width:'100%','min-width':'0','max-width':'none',overflow:'visible'});
    important(search,{
      display:'grid','grid-template-columns':'repeat(2,minmax(0,1fr))',
      width:'100%','min-width':'360px','max-width':'none',gap:'8px',margin:'0'
    });
  }

  function install(){
    if(!document.body)return;
    let style=document.getElementById(STYLE_ID);
    if(!style){style=document.createElement('style');style.id=STYLE_ID;}
    style.textContent=CSS;
    if(document.body.lastElementChild!==style)document.body.appendChild(style);
    repair();
  }
  function start(){
    install();
    window.addEventListener('load',install,{once:true});
    window.addEventListener('pageshow',install,{passive:true});
    window.addEventListener('resize',install,{passive:true});
    [120,450,1100,2200].forEach(delay=>setTimeout(install,delay));

    const header=document.querySelector('body.f2w-main-page > header');
    if(header&&'MutationObserver'in window){
      const observer=new MutationObserver(()=>repair());
      observer.observe(header,{childList:true,subtree:true});
    }
    const bodyObserver=new MutationObserver(records=>{
      const lateStyle=records.some(record=>Array.from(record.addedNodes).some(node=>
        node.nodeType===1 && node!==document.getElementById(STYLE_ID) &&
        (node.tagName==='STYLE'||(node.tagName==='LINK'&&node.rel==='stylesheet'))
      ));
      if(lateStyle)install();
    });
    bodyObserver.observe(document.body,{childList:true});
    window.__f2wHeaderStructureObserverV287=bodyObserver;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

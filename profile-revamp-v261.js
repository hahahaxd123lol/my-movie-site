
(()=> {
 'use strict';
 if(window.__f2wProfileRevampV261)return;
 window.__f2wProfileRevampV261=true;
 const root=document.getElementById('profile-root');if(!root)return;
 const $=(s,h=document)=>h.querySelector(s),$$=(s,h=document)=>Array.from(h.querySelectorAll(s));
 root.classList.add('f2w-v261-ready');
 function currentUsername(){
  const m=location.pathname.match(/^\/profile\/@([A-Za-z0-9]+)\/?$/);
  return (m?.[1]||$('#profile-name')?.dataset?.username||$('#profile-username-line')?.dataset?.username||'').replace(/^@/,'').replace(/[^A-Za-z0-9]/g,'');
 }
 function profileUrl(){const u=currentUsername();return u?location.origin+'/profile/@'+encodeURIComponent(u):location.href.split('#')[0]}
 let toastTimer=0;
 function toast(message){
  let node=$('#f2w-v261-toast');if(!node){node=document.createElement('div');node.id='f2w-v261-toast';node.setAttribute('role','status');node.setAttribute('aria-live','polite');document.body.appendChild(node)}
  node.textContent=message;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),2400);
 }
 async function copyText(value){
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(value);return true}catch{}}
  const field=document.createElement('textarea');field.value=value;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';field.style.pointerEvents='none';document.body.appendChild(field);field.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}field.remove();return ok;
 }
 function paintSavedButton(){
  const b=$('#f2w-v261-save-profile');if(!b)return;
  let list=[];try{const x=JSON.parse(localStorage.getItem('f2w_saved_profiles_v261')||'[]');list=Array.isArray(x)?x:[]}catch{}
  const u=currentUsername(),saved=Boolean(u&&list.some(x=>String(x?.username||'').toLowerCase()===u.toLowerCase()));
  b.classList.toggle('is-saved',saved);b.setAttribute('aria-pressed',String(saved));
  b.innerHTML=saved?'<i class="fa-solid fa-bookmark" aria-hidden="true"></i> <span>Saved</span>':'<i class="fa-regular fa-bookmark" aria-hidden="true"></i> <span>Save profile</span>';
 }
 function arrangeActions(){
  const hero=$('#profile-hero'),identity=hero?.children?.[1],meta=$('.profile-meta',identity||hero);if(!identity||!meta)return;
  let bar=$('.f2w-v261-actionbar',identity);
  const social=$('.profile-social-actions',identity),actions=$('.profile-actions',identity);
  if(!bar){bar=document.createElement('div');bar.className='f2w-v261-actionbar';bar.setAttribute('aria-label','Profile actions');meta.insertAdjacentElement('afterend',bar)}
  if(social&&social.parentElement!==bar)bar.appendChild(social);
  if(actions&&actions.parentElement!==bar)bar.appendChild(actions);
  if(!$('#f2w-v261-share',bar)){
   const b=document.createElement('button');b.id='f2w-v261-share';b.type='button';b.className='profile-action-btn';b.innerHTML='<i class="fa-solid fa-share-nodes" aria-hidden="true"></i> <span>Share</span>';
   b.addEventListener('click',async()=>{
    const url=profileUrl(),title=($('#profile-name')?.textContent||'Flix2Watch member profile').trim();
    if(navigator.share){try{await navigator.share({title:title+' • Flix2Watch',text:'Check out this Flix2Watch profile.',url:url});return}catch(e){if(e?.name==='AbortError')return}}
    toast(await copyText(url)?'Profile link copied.':'Could not copy the profile link.');
   });bar.appendChild(b);
  }
  if(!$('#f2w-v261-save-profile',bar)){
   const b=document.createElement('button');b.id='f2w-v261-save-profile';b.type='button';b.className='profile-action-btn f2w-v261-local-save';b.innerHTML='<i class="fa-regular fa-bookmark"></i> <span>Save profile</span>';
   b.addEventListener('click',()=>{
    const u=currentUsername();if(!u){toast('This profile link is not ready yet.');return}
    let list=[];try{const x=JSON.parse(localStorage.getItem('f2w_saved_profiles_v261')||'[]');list=Array.isArray(x)?x:[]}catch{}
    const exists=list.some(x=>String(x?.username||'').toLowerCase()===u.toLowerCase());
    list=exists?list.filter(x=>String(x?.username||'').toLowerCase()!==u.toLowerCase()):[{username:u,name:($('#profile-name')?.textContent||'').trim(),saved_at:Date.now()},...list].slice(0,250);
    try{localStorage.setItem('f2w_saved_profiles_v261',JSON.stringify(list))}catch{toast('Browser storage is unavailable.');return}
    paintSavedButton();toast(exists?'Profile removed from saved profiles.':'Profile saved on this device.');
   });bar.appendChild(b);
  }
  if(!$('#f2w-v261-directory',bar)){const a=document.createElement('a');a.id='f2w-v261-directory';a.href='/users/search/';a.className='profile-action-btn';a.innerHTML='<i class="fa-solid fa-users"></i> <span>Members</span>';bar.appendChild(a)}
  paintSavedButton();
 }
 function setupCollectionTools(){
  const section=$('#profile-favorites-section'),grid=$('#profile-favorites-grid');
  if(!section||!grid||$('#f2w-v261-collection-tools'))return;
  const tools=document.createElement('div');tools.id='f2w-v261-collection-tools';tools.className='f2w-v261-collection-tools';
  tools.innerHTML='<label class="f2w-v261-search"><i class="fa-solid fa-magnifying-glass"></i><input id="f2w-v261-favorite-search" type="search" autocomplete="off" placeholder="Search this collection…" aria-label="Search favorite movies and TV"></label>'+
   '<div class="f2w-v261-filters" role="group" aria-label="Filter favorites"><button type="button" class="f2w-v261-filter" data-filter="all" aria-pressed="true">All</button><button type="button" class="f2w-v261-filter" data-filter="movie" aria-pressed="false">Movies</button><button type="button" class="f2w-v261-filter" data-filter="tv" aria-pressed="false">Series</button></div>'+
   '<select class="f2w-v261-sort" id="f2w-v261-favorite-sort" aria-label="Sort favorites"><option value="recent">Recently added</option><option value="az">Title A–Z</option><option value="movie">Movies first</option><option value="tv">Series first</option></select>'+
   '<div class="f2w-v261-tools-actions"><button type="button" class="f2w-v261-icon-btn" id="f2w-v261-random" title="Pick a random title"><i class="fa-solid fa-shuffle"></i> Pick for me</button><button type="button" class="f2w-v261-icon-btn" id="f2w-v261-density" aria-pressed="false" title="Change poster size"><i class="fa-solid fa-grip"></i> Compact</button></div>';
  section.insertBefore(tools,grid);
  const footer=document.createElement('div');footer.className='f2w-v261-collection-footer';footer.innerHTML='<span class="f2w-v261-results" id="f2w-v261-results" aria-live="polite">Loading collection…</span><button type="button" class="f2w-v261-load-more" id="f2w-v261-load-more" hidden>Show more</button>';grid.insertAdjacentElement('afterend',footer);
  const empty=document.createElement('div');empty.className='f2w-v261-filter-empty';empty.id='f2w-v261-filter-empty';empty.textContent='No titles match this search. Try another title or filter.';empty.hidden=true;
  const state={filter:'all',query:'',sort:'recent',page:1,size:12,compact:false,cards:[],queued:false};
  const search=$('#f2w-v261-favorite-search'),sort=$('#f2w-v261-favorite-sort'),result=$('#f2w-v261-results'),more=$('#f2w-v261-load-more');
  function filtered(){
   const items=state.cards.filter(x=>(state.filter==='all'||x.type===state.filter)&&(!state.query||x.title.includes(state.query)));
   if(state.sort==='az')items.sort((a,b)=>a.title.localeCompare(b.title));
   else if(state.sort==='movie'||state.sort==='tv'){const first=state.sort;items.sort((a,b)=>a.type===b.type?a.index-b.index:a.type===first?-1:1)}
   else items.sort((a,b)=>a.index-b.index);
   return items;
  }
  function apply(){
   const items=filtered(),limit=state.page*state.size,shown=items.slice(0,limit),visible=new Set(shown.map(x=>x.card));
   items.forEach((item,index)=>{item.card.style.order=String(index)});
   state.cards.forEach(x=>x.card.classList.toggle('f2w-v261-hidden',!visible.has(x.card)));
   if(empty.parentElement!==grid)grid.appendChild(empty);
   const notice=$('.profile-state,.private-profile-state',grid);
   const waitingForContent=state.cards.length===0&&Boolean(notice);
   empty.hidden=items.length!==0||waitingForContent;
   result.textContent=waitingForContent?(notice.textContent||'').trim().trim().slice(0,110):(items.length?'Showing '+shown.length+' of '+items.length+' titles':'No titles found');
   more.hidden=shown.length>=items.length||items.length===0;more.textContent='Show more ('+Math.max(0,items.length-shown.length)+' left)';
   root.classList.toggle('f2w-v261-compact-grid',state.compact);
   const density=$('#f2w-v261-density');if(density){density.setAttribute('aria-pressed',String(state.compact));density.innerHTML=state.compact?'<i class="fa-solid fa-grip"></i> Comfortable':'<i class="fa-solid fa-table-cells-large"></i> Compact'}
   $$('.f2w-v261-filter',tools).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===state.filter)));
  }
  function collect(){
   state.cards=$$('.profile-fav-card',grid).map((card,index)=>{
    const title=$('.profile-fav-title',card)?.textContent?.trim()||'Untitled',type=(($('.profile-fav-type',card)?.textContent||'').toLowerCase().includes('tv')?'tv':'movie');
    const img=$('img',card);if(img){img.loading='lazy';img.decoding='async';img.fetchPriority='low'}
    card.setAttribute('tabindex','0');card.setAttribute('role','link');card.setAttribute('aria-label','Open '+title);if(!card.dataset.f2wV261Keybound){card.dataset.f2wV261Keybound='1';card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click()}})}
    return {card,title:title.toLowerCase(),type:type,index:index};
   });state.page=1;apply();
  }
  search.addEventListener('input',()=>{state.query=search.value.trim().toLowerCase();state.page=1;apply()});
  sort.addEventListener('change',()=>{state.sort=sort.value;state.page=1;apply()});
  $$('.f2w-v261-filter',tools).forEach(b=>b.addEventListener('click',()=>{state.filter=b.dataset.filter;state.page=1;apply()}));
  more.addEventListener('click',()=>{state.page++;apply()});
  $('#f2w-v261-density',tools).addEventListener('click',()=>{state.compact=!state.compact;apply()});
  $('#f2w-v261-random',tools).addEventListener('click',()=>{const items=filtered();if(!items.length){toast('There are no titles to pick from.');return}items[Math.floor(Math.random()*items.length)].card.click()});
  const observer=new MutationObserver(()=>{if(state.queued)return;state.queued=true;queueMicrotask(()=>{state.queued=false;collect()})});
  observer.observe(grid,{childList:true});collect();
 }
 function setupEditorPreview(){
  const layout=$('.v200-editor-layout');if(!layout||$('.f2w-v261-editor-preview',layout))return;
  const preview=document.createElement('aside');preview.className='f2w-v261-editor-preview';preview.setAttribute('aria-label','Live profile preview');
  preview.innerHTML='<div class="f2w-v261-preview-kicker">LIVE PREVIEW</div><div><span style="color:#f3f5f8;font-weight:850;font-size:.75rem">Your profile, as it changes</span><p class="f2w-v261-preview-note">This is a local preview. Changes are saved only when you press Save changes.</p></div>'+
   '<div class="f2w-v261-preview-card"><div class="f2w-v261-preview-avatar" id="f2w-v261-preview-avatar">F2</div><strong class="f2w-v261-preview-name" id="f2w-v261-preview-name">Your display name</strong><span class="f2w-v261-preview-username" id="f2w-v261-preview-username">@username</span><p class="f2w-v261-preview-bio" id="f2w-v261-preview-bio">Your bio will appear here.</p><div class="f2w-v261-preview-genres" id="f2w-v261-preview-genres"></div></div>'+
   '<div><div style="display:flex;justify-content:space-between;gap:8px;color:#8997aa;font-size:.6rem"><span>Profile completion</span><strong id="f2w-v261-preview-completion" style="color:#fff">0%</strong></div><div class="f2w-v261-preview-progress"><span id="f2w-v261-preview-progress"></span></div></div>';
  layout.appendChild(preview);
  const display=$('#v199-display-name'),username=$('#v199-username'),bio=$('#v199-bio'),genres=$('#v199-genre-grid');
  function update(){
   const name=String(display?.value||'').trim()||String($('#profile-name')?.textContent||'').trim()||'Your display name';
   const user=String(username?.value||currentUsername()||'username').replace(/^@/,'');
   const desc=String(bio?.value||'').trim()||'Your bio will appear here.';
   $('#f2w-v261-preview-name').textContent=name;$('#f2w-v261-preview-username').textContent='@'+user;$('#f2w-v261-preview-bio').textContent=desc;
   const avatar=$('#profile-avatar'),avatarHost=$('#f2w-v261-preview-avatar'),src=avatar?.getAttribute('src')||'';
   if(avatarHost){avatarHost.innerHTML='';if(src){const img=document.createElement('img');img.src=src;img.alt='';avatarHost.appendChild(img)}else avatarHost.textContent=(name.slice(0,2)||'F2').toUpperCase()}
   const selected=$$('input[type="checkbox"]:checked',genres||document.createElement('div')).map(x=>x.value),chips=$('#f2w-v261-preview-genres');chips.innerHTML='';
   selected.slice(0,5).forEach(value=>{const chip=document.createElement('span');chip.className='f2w-v261-preview-genre';chip.textContent=value;chips.appendChild(chip)});
   const fields=[Boolean(String(display?.value||'').trim()),Boolean(String(bio?.value||'').trim()),Boolean(src),selected.length>0],pct=Math.round(fields.filter(Boolean).length/fields.length*100);
   $('#f2w-v261-preview-completion').textContent=pct+'%';$('#f2w-v261-preview-progress').style.width=pct+'%';
  }
  [display,username,bio].filter(Boolean).forEach(input=>{input.addEventListener('input',update);input.addEventListener('change',update)});
  genres?.addEventListener('change',update);
  $('#v200-photo-change')?.addEventListener('click',()=>setTimeout(update,500));$('#v200-photo-remove')?.addEventListener('click',()=>setTimeout(update,350));
  $('#v199-edit-profile-btn')?.addEventListener('click',()=>setTimeout(update,180));
  const modal=$('#v199-profile-editor');if(modal)new MutationObserver(update).observe(modal,{attributes:true,attributeFilter:['hidden']});
  update();
 }
 function optimisePosterImages(){
  const grid=$('#profile-favorites-grid');if(!grid)return;
  const optimise=()=>$$('img',grid).forEach(img=>{img.loading='lazy';img.decoding='async';img.fetchPriority='low'});
  optimise();new MutationObserver(optimise).observe(grid,{childList:true,subtree:true});
 }
 function syncPrivateProfileControl(){
  const control=$('.profile-private-control',root);
  if(!control)return;
  // Require BOTH an owner profile identity and the separately verified owner-auth state.
  // This prevents a stale body class from exposing the switch on someone else's profile.
  control.hidden=!(root.classList.contains('profile-own')&&document.body.classList.contains('profile-authenticated-owner'));
 }
 function boot(){
  const privateControl=$('.profile-private-control',root);
  if(privateControl)privateControl.hidden=true;
  syncPrivateProfileControl();
  const ownerObserver=new MutationObserver(syncPrivateProfileControl);
  ownerObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  ownerObserver.observe(root,{attributes:true,attributeFilter:['class']});
  window.addEventListener('pageshow',syncPrivateProfileControl,{passive:true});
  arrangeActions();setupCollectionTools();setupEditorPreview();optimisePosterImages();
  let tries=0;const sync=setInterval(()=>{arrangeActions();paintSavedButton();if(currentUsername()&&$('#profile-name')?.dataset?.username){clearInterval(sync)}else if(++tries>=30)clearInterval(sync)},250);
 }
 boot();window.addEventListener('pageshow',paintSavedButton,{passive:true});window.addEventListener('popstate',paintSavedButton);
})();

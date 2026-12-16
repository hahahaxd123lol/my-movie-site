(() => {
  'use strict';
  if (window.__f2wMembersDirectoryV265) return;
  window.__f2wMembersDirectoryV265 = true;
  const API='https://viqufxlcxwgboyxbdhjb.supabase.co';
  const KEY='sb_publishable_zdfvnwwgL9LI3yTK0-1Sbg_RsYRvNge';
  const LIMIT=30, OWNER='f5454804-a2a6-4602-9086-51cf51f11c77';
  const $=s=>document.querySelector(s);
  const input=$('#f2w-members-search'), sortInput=$('#f2w-members-sort');
  const clear=$('#f2w-members-clear'), count=$('#f2w-us-count');
  const queryLabel=$('#f2w-us-query'), heading=$('#f2w-us-heading');
  const grid=$('#f2w-us-grid'), pages=$('#f2w-us-pages');
  if(!input||!grid||!pages)return;

  const PROFILE_SHELL_URL='/profile/index.html?v=267-profile-shell-cache-20261216';
  let profileShellWarmPromise=null;
  function warmProfileShell(){
    if(profileShellWarmPromise)return profileShellWarmPromise;
    profileShellWarmPromise=fetch(PROFILE_SHELL_URL,{cache:'force-cache',credentials:'same-origin'})
      .then(response=>{
        if(!response.ok)throw new Error('Profile shell prefetch failed');
        return response.arrayBuffer();
      })
      .catch(()=>{profileShellWarmPromise=null;});
    return profileShellWarmPromise;
  }
  grid.addEventListener('pointerover',event=>{
    if(event.target?.closest?.('a.f2w-us-card'))void warmProfileShell();
  },{passive:true});
  grid.addEventListener('focusin',event=>{
    if(event.target?.closest?.('a.f2w-us-card'))void warmProfileShell();
  });

  let client=window.f2wSupabase||window.chatSupabase||window.supabaseClient||null;
  if(!client&&window.supabase?.createClient){
    client=window.supabase.createClient(API,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  }
  const clean=v=>String(v||'').replace(/[^\p{L}\p{N}\s._'-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,30);
  const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const initials=v=>String(v||'?').trim().slice(0,2).toUpperCase();
  let params=new URLSearchParams(location.search),query=clean(params.get('q')||'');
  let page=Math.max(1,Number(params.get('page'))||1),sort=params.get('sort')==='az'?'az':'recent';
  let seq=0,timer=0,controller=null;
  input.value=query;sortInput.value=sort;if(clear)clear.hidden=!query;

  function writeUrl(mode){
    const url=new URL('/users/search/',location.origin);
    if(query)url.searchParams.set('q',query);
    if(page>1)url.searchParams.set('page',String(page));
    if(sort!=='recent')url.searchParams.set('sort',sort);
    const value=url.pathname+url.search;
    if(mode==='push')history.pushState({f2wMembers:true},'',value);
    else history.replaceState({f2wMembers:true},'',value);
  }
  function paintHeading(){
    if(queryLabel)queryLabel.textContent=query?'SEARCH RESULTS':'THE COMMUNITY';
    if(heading)heading.textContent=query?'Members matching “'+query+'”':'Meet the members';
    if(clear)clear.hidden=!query;
  }
  function state(message,icon){
    grid.replaceChildren();grid.setAttribute('aria-busy','false');
    const node=document.createElement('div');node.className='f2w-us-state';
    if(icon){const i=document.createElement('i');i.className=icon;i.setAttribute('aria-hidden','true');node.append(i)}
    const label=document.createElement('span');label.textContent=message;node.append(label);grid.append(node);
  }
  function makeCard(p){
    const username=String(p.username||'').trim();if(!username)return null;
    const display=String(p.display_name||username||'Member').trim();
    const link=document.createElement('a');link.className='f2w-us-card';
    link.href='/profile/@'+encodeURIComponent(username);link.setAttribute('aria-label','Open '+display+'’s profile');
    const avatar=document.createElement('span');avatar.className='f2w-us-avatar';
    if(p.avatar_url){const img=document.createElement('img');img.src=p.avatar_url;img.alt='';img.loading='lazy';img.decoding='async';avatar.append(img)}
    else avatar.textContent=initials(username);
    const copy=document.createElement('span');copy.className='f2w-us-copy';
    const nameLine=document.createElement('span');nameLine.className='f2w-us-name-line';
    const name=document.createElement('span');name.className='f2w-us-display display-name';name.textContent=display;name.dataset.username=username;
    const handle=document.createElement('span');handle.className='f2w-us-handle username';handle.textContent='@'+username;handle.dataset.username=username;
    if(String(p.user_id||'')===OWNER){name.classList.add('f2w-role-name','f2w-role-owner');handle.classList.add('f2w-role-name','f2w-role-owner')}
    nameLine.append(name);copy.append(nameLine,handle);
    if(p.bio){const bio=document.createElement('span');bio.className='f2w-us-bio';bio.textContent=p.bio;copy.append(bio)}
    if(p.created_at){const date=new Date(p.created_at);if(!Number.isNaN(date.getTime())){const joined=document.createElement('span');joined.className='f2w-us-joined';joined.textContent='Member since '+date.toLocaleDateString(undefined,{month:'short',year:'numeric'});copy.append(joined)}}
    const arrow=document.createElement('span');arrow.className='f2w-us-arrow';arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<i class="fa-solid fa-arrow-right"></i>';
    link.append(avatar,copy,arrow);return link;
  }
  function renderPages(total){
    pages.replaceChildren();const max=Math.max(1,Math.ceil(total/LIMIT));if(max<=1)return;
    const add=(label,target,active=false,disabled=false)=>{
      const b=document.createElement('button');b.type='button';b.className='f2w-us-page'+(active?' active':'');
      b.textContent=label;b.disabled=disabled||active;
      if(active)b.setAttribute('aria-current','page');
      if(!b.disabled)b.addEventListener('click',()=>{page=target;writeUrl('push');load()});
      pages.append(b);
    };
    add('Previous',page-1,false,page<=1);
    const start=Math.max(1,page-2),end=Math.min(max,page+2);
    if(start>1){add('1',1,page===1);if(start>2){const d=document.createElement('span');d.className='f2w-us-ellipsis';d.textContent='…';pages.append(d)}}
    for(let i=start;i<=end;i++)add(String(i),i,i===page);
    if(end<max){if(end<max-1){const d=document.createElement('span');d.className='f2w-us-ellipsis';d.textContent='…';pages.append(d)}add(String(max),max,page===max)}
    add('Next',page+1,false,page>=max);
  }
  async function load(){
    const id=++seq;if(controller)controller.abort();controller=new AbortController();
    paintHeading();pages.replaceChildren();
    count.textContent=query?'Searching usernames and display names…':'Loading members…';
    state(query?'Searching members…':'Loading the community…','fa-solid fa-circle-notch');
    if(!client?.rpc){count.textContent='Member search unavailable';state('The search connection is unavailable. Refresh and try again.','fa-solid fa-triangle-exclamation');return}
    try{
      let request=client.rpc('search_public_members_v264',{p_query:query,p_page:page,p_page_size:LIMIT,p_sort:sort});
      if(typeof request.abortSignal==='function')request=request.abortSignal(controller.signal);
      const result=await request;if(id!==seq)return;if(result.error)throw result.error;
      const rows=Array.isArray(result.data)?result.data:[];
      if(!rows.length&&page>1){page=1;writeUrl('replace');return load()}
      const total=Number(rows[0]?.total_count||0);
      count.textContent=total?total.toLocaleString()+' member'+(total===1?'':'s')+(query?' found':' in the community'):(query?'No members found':'No members to show yet');
      grid.replaceChildren();grid.setAttribute('aria-busy','false');
      if(!rows.length){state(query?'No members match that search. Try a different name or username.':'No members to show yet.');return}
      rows.forEach(p=>{const card=makeCard(p);if(card)grid.append(card)});
      renderPages(total);
    }catch(error){
      if(id!==seq)return;
      console.error('Members directory search failed:',error);
      count.textContent='Member search failed';state('Search could not complete. Please try again.','fa-solid fa-triangle-exclamation');
    }finally{if(id===seq)controller=null}
  }
  function apply(value,mode){
    query=clean(value);page=1;input.value=query;writeUrl(mode||'replace');load();
  }
  $('#f2w-members-search-form')?.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);apply(input.value,'push')});
  input.addEventListener('input',()=>{
    const value=clean(input.value);if(input.value!==value)input.value=value;
    if(clear)clear.hidden=!value;clearTimeout(timer);timer=setTimeout(()=>apply(value,'replace'),450);
  });
  clear?.addEventListener('click',()=>{clearTimeout(timer);input.value='';input.focus();apply('','push')});
  sortInput?.addEventListener('change',()=>{sort=sortInput.value==='az'?'az':'recent';page=1;writeUrl('push');load()});
  addEventListener('popstate',()=>{
    const p=new URLSearchParams(location.search);query=clean(p.get('q')||'');page=Math.max(1,Number(p.get('page'))||1);sort=p.get('sort')==='az'?'az':'recent';
    input.value=query;sortInput.value=sort;if(clear)clear.hidden=!query;load();
  });
  writeUrl('replace');load();
})();
/* Flix2Watch watch-page resilience and responsive player upgrade v1. */
(()=>{
  'use strict';
  if(window.__f2wWatchUpgradeV224)return;
  window.__f2wWatchUpgradeV224=true;
  if(!/^\/watch\/?$/.test(location.pathname))return;

  const TMDB_CACHE_PREFIX='f2w_tmdb_v224:';
  const FRESH_MS=8*60*60*1000;
  const STALE_MS=14*24*60*60*1000;
  const MAX_CACHE_ENTRIES=60;
  const nativeFetch=window.fetch.bind(window);
  let activeEpisodeController=null;
  let pendingTmdbFailure=false;

  function tmdbUrl(input){
    try{
      const raw=typeof input==='string'?input:(input&&input.url)||'';
      const url=new URL(raw,location.href);
      if(url.hostname!=='api.themoviedb.org'||!url.pathname.startsWith('/3/'))return null;
      return url;
    }catch{return null}
  }
  function keyFor(url){
    const params=new URLSearchParams(url.search);
    params.delete('api_key');
    const query=[...params.entries()].sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));
    return TMDB_CACHE_PREFIX+url.pathname+(query.length?'?'+new URLSearchParams(query).toString():'');
  }
  function readCache(key){
    try{
      const item=JSON.parse(localStorage.getItem(key)||'null');
      if(!item||item.v!==1||!item.data||!Number.isFinite(Number(item.savedAt)))return null;
      const age=Date.now()-Number(item.savedAt);
      if(age>STALE_MS){localStorage.removeItem(key);return null}
      return {data:item.data,savedAt:Number(item.savedAt),age};
    }catch{return null}
  }
  function trimCache(){
    try{
      const entries=[];
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(!key||!key.startsWith(TMDB_CACHE_PREFIX))continue;
        let savedAt=0;
        try{savedAt=Number(JSON.parse(localStorage.getItem(key)||'{}').savedAt)||0}catch{}
        entries.push({key,savedAt});
      }
      entries.sort((a,b)=>a.savedAt-b.savedAt);
      while(entries.length>=MAX_CACHE_ENTRIES){
        const old=entries.shift();
        if(old)localStorage.removeItem(old.key);
      }
    }catch{}
  }
  function saveCache(key,data){
    try{
      const value=JSON.stringify({v:1,savedAt:Date.now(),data});
      if(value.length>900000)return;
      trimCache();
      localStorage.setItem(key,value);
    }catch{}
  }
  function cachedResponse(data,kind){
    return new Response(JSON.stringify(data),{
      status:200,
      headers:{
        'Content-Type':'application/json; charset=utf-8',
        'Cache-Control':'private, max-age=300',
        'X-Flix2Watch-TMDB-Cache':kind
      }
    });
  }
  function notifyUnavailable(url,reason){
    pendingTmdbFailure=true;
    try{
      window.dispatchEvent(new CustomEvent('f2w:tmdb-unavailable',{detail:{path:url?.pathname||'',reason:String(reason||'unavailable')}}));
    }catch{}
  }
  window.fetch=async function(input,init){
    const url=tmdbUrl(input);
    if(!url)return nativeFetch(input,init);

    const isSeason=/^\/3\/tv\/\d+\/season\/\d+\/?$/.test(url.pathname);
    let requestInit=init;
    let controller=null;
    if(isSeason){
      try{activeEpisodeController?.abort()}catch{}
      controller=new AbortController();
      activeEpisodeController=controller;
      requestInit={...(init||{}),signal:controller.signal};
    }

    const key=keyFor(url);
    const cached=readCache(key);
    if(cached&&cached.age<FRESH_MS){
      if(isSeason&&activeEpisodeController===controller)activeEpisodeController=null;
      return cachedResponse(cached.data,'hit');
    }

    try{
      const response=await nativeFetch(input,requestInit);
      if(!response.ok){
        if(cached)return cachedResponse(cached.data,'stale-fallback');
        notifyUnavailable(url,'HTTP '+response.status);
        return response;
      }
      let data=null;
      try{data=await response.clone().json()}catch{}
      const apiError=Boolean(data&&(data.success===false||Number(data.status_code||0)>=400));
      if(apiError){
        if(cached)return cachedResponse(cached.data,'stale-fallback');
        notifyUnavailable(url,data.status_message||'TMDB returned an API error');
        return response;
      }
      if(data&&typeof data==='object')saveCache(key,data);
      if(isSeason&&activeEpisodeController===controller)activeEpisodeController=null;
      return response;
    }catch(error){
      if(isSeason&&activeEpisodeController===controller)activeEpisodeController=null;
      if(error?.name==='AbortError')throw error;
      if(cached)return cachedResponse(cached.data,'stale-fallback');
      notifyUnavailable(url,error?.message||'Network request failed');
      throw error;
    }
  };

  function ensureStatusNode(controls){
    let node=document.getElementById('f2w-episode-guide-status-v224');
    if(!node){
      node=document.createElement('div');
      node.id='f2w-episode-guide-status-v224';
      node.className='f2w-episode-guide-status';
      node.setAttribute('role','status');
      node.setAttribute('aria-live','polite');
      controls.insertAdjacentElement('afterend',node);
    }
    return node;
  }
  function setStatus(message,retry=false){
    const controls=document.getElementById('tv-controls');
    if(!controls)return;
    const node=ensureStatusNode(controls);
    node.replaceChildren();
    const copy=document.createElement('span');
    copy.textContent=message;
    node.appendChild(copy);
    if(retry){
      const button=document.createElement('button');
      button.type='button';
      button.className='f2w-episode-retry';
      button.textContent='Retry episode guide';
      button.addEventListener('click',()=>location.reload(),{once:true});
      node.appendChild(button);
    }
    node.hidden=false;
  }
  function guideReady(){
    const seasons=document.getElementById('season-select');
    const episodes=document.getElementById('episode-select');
    const s=seasons?.options?.[0],e=episodes?.options?.[0];
    return Boolean(seasons?.options?.length&&episodes?.options?.length&&!s?.dataset?.f2wPlaceholder&&!e?.dataset?.f2wPlaceholder);
  }
  function refreshGuideStatus(){
    const node=document.getElementById('f2w-episode-guide-status-v224');
    if(guideReady()){
      if(node)node.hidden=true;
      return true;
    }
    return false;
  }
  function showTvControls(){
    const query=new URLSearchParams(location.search);
    if(query.get('type')!=='tv')return;
    document.body.classList.add('f2w-watch-modern');
    const controls=document.getElementById('tv-controls');
    if(!controls)return;
    controls.hidden=false;
    controls.removeAttribute('hidden');
    controls.classList.add('active');
    controls.setAttribute('aria-hidden','false');
    const season=Math.max(1,Number(query.get('season')||1));
    const episode=Math.max(1,Number(query.get('episode')||1));
    const seasons=document.getElementById('season-select');
    const episodes=document.getElementById('episode-select');
    if(seasons&&!seasons.options.length){
      const option=new Option('Season '+season, String(season));
      option.dataset.f2wPlaceholder='1';
      seasons.add(option);
      seasons.value=String(season);
    }
    if(episodes&&!episodes.options.length){
      const option=new Option('Episode '+episode, String(episode));
      option.dataset.f2wPlaceholder='1';
      episodes.add(option);
      episodes.value=String(episode);
    }
    if(guideReady())refreshGuideStatus();
    else setStatus('Loading the season and episode guide…');
    if(pendingTmdbFailure)setStatus('The episode guide could not be reached. Playback remains available; try loading the guide again.',true);
  }
  function boot(){
    document.body?.classList.add('f2w-watch-modern');
    showTvControls();
    window.addEventListener('f2w:tmdb-unavailable',event=>{
      const detail=event.detail||{};
      if(new URLSearchParams(location.search).get('type')==='tv'){
        setStatus('Episode guide temporarily unavailable. Playback is still available.',true);
      }
      console.warn('Flix2Watch episode metadata unavailable:',detail.path||'',detail.reason||'');
    });
    window.addEventListener('flix2watch:media-ready',()=>{
      setTimeout(()=>{
        if(!refreshGuideStatus()&&new URLSearchParams(location.search).get('type')==='tv'){
          const seasons=document.getElementById('season-select');
          if(!seasons?.options?.length)setStatus('No season list was returned for this title. Retry the guide.',true);
        }
      },350);
    });
    document.getElementById('season-select')?.addEventListener('change',()=>{
      setStatus('Loading episodes for this season…');
      setTimeout(()=>{if(guideReady())refreshGuideStatus()},250);
    });
    document.getElementById('episode-select')?.addEventListener('change',refreshGuideStatus);
    const guideObserver=new MutationObserver(()=>{
      if(guideReady())refreshGuideStatus();
    });
    const seasonNode=document.getElementById('season-select');
    const episodeNode=document.getElementById('episode-select');
    if(seasonNode)guideObserver.observe(seasonNode,{childList:true});
    if(episodeNode)guideObserver.observe(episodeNode,{childList:true});
    if(new URLSearchParams(location.search).get('type')==='tv'){
      setTimeout(()=>{
        if(!refreshGuideStatus()&&!pendingTmdbFailure)setStatus('Loading the season and episode guide…');
      },1800);
      if(pendingTmdbFailure)setStatus('Episode guide temporarily unavailable. Playback is still available.',true);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();

  // Copy the current title URL without interrupting playback or changing the selected source.
  window.f2wCopyWatchLinkV1=async function(){
    const button=document.getElementById('f2w-watch-share-btn-v1');
    const status=document.getElementById('f2w-watch-share-status-v1');
    const original=button?.innerHTML||'<i class="fa-solid fa-link"></i> Copy Link';
    let copied=false;
    if(button)button.disabled=true;
    try{
      if(window.isSecureContext&&navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
        try{await navigator.clipboard.writeText(location.href);copied=true}catch{}
      }
      if(!copied){
        let field=null;
        try{
          field=document.createElement('textarea');
          field.value=location.href;
          field.setAttribute('readonly','');
          field.setAttribute('aria-hidden','true');
          field.style.position='fixed';
          field.style.left='-9999px';
          field.style.top='0';
          field.style.opacity='0';
          document.body.appendChild(field);
          field.select();
          copied=Boolean(document.execCommand('copy'));
        }catch{}
        finally{field?.remove()}
      }
      if(button)button.innerHTML=copied
        ?'<i class="fa-solid fa-check"></i> Copied'
        :'<i class="fa-solid fa-link"></i> Copy Link';
      if(status){
        status.textContent=copied?'Link copied. Share this title with a friend.':'This browser could not copy the link.';
        status.classList.add('is-visible');
      }
      window.setTimeout(()=>{
        if(button){button.innerHTML=original;button.disabled=false}
        if(status){status.classList.remove('is-visible');status.textContent=''}
      },2200);
      return copied;
    }catch(error){
      if(button){button.innerHTML=original;button.disabled=false}
      if(status){status.textContent='This browser could not copy the link.';status.classList.add('is-visible')}
      console.warn('Flix2Watch share-link copy failed:',error);
      return false;
    }
  };
})();

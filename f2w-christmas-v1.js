(()=> {
  'use strict';
  if(window.__f2wChristmasSeasonV2)return;
  window.__f2wChristmasSeasonV2=true;
  document.documentElement.classList.add('f2w-christmas-on');
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

  function addAtmosphere(){
    if($('#f2w-christmas-atmosphere'))return;
    const layer=document.createElement('div');
    layer.id='f2w-christmas-atmosphere';
    layer.setAttribute('aria-hidden','true');
    document.body.appendChild(layer);
  }
  function addGarland(){
    $$('body.f2w-main-page>header,body>header').forEach(header=>{
      if($('#f2w-christmas-garland-v1',header))return;
      const garland=document.createElement('div');
      garland.id='f2w-christmas-garland-v1';
      garland.setAttribute('aria-hidden','true');
      garland.innerHTML='<svg viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="f2w-xmas-wire-v2" x1="0" x2="1"><stop offset="0" stop-color="#9b8a65"/><stop offset=".5" stop-color="#d1b77b"/><stop offset="1" stop-color="#9b8a65"/></linearGradient></defs><path d="M0 3 C120 25 210 -2 330 8 S540 23 660 7 S880 -2 1000 8 S1120 18 1200 3" fill="none" stroke="url(#f2w-xmas-wire-v2)" stroke-width="1.35" opacity=".8"/></svg>';
      const palette=['#e65b66','#f0d08b','#55c49a','#f5f0df'];
      for(let i=0;i<17;i++){
        const bulb=document.createElement('span');
        bulb.className='f2w-xmas-bulb';
        bulb.style.left=((i/16)*98+1)+'%';
        bulb.style.color=palette[i%palette.length];
        bulb.style.background=palette[i%palette.length];
        bulb.style.animationDelay=(-((i%7)*.31))+'s';
        garland.appendChild(bulb);
      }
      if(getComputedStyle(header).position==='static')header.style.position='relative';
      header.appendChild(garland);
    });
  }
  const hatMarkup='<svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="f2w-xmas-hat-red-v2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6971"/><stop offset=".44" stop-color="#cf243e"/><stop offset="1" stop-color="#85192f"/></linearGradient><linearGradient id="f2w-xmas-hat-fur-v2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f0f4f5"/><stop offset="1" stop-color="#c8d6dd"/></linearGradient></defs><path d="M15 73 C26 37 57 9 93 8 C82 28 91 52 108 68 C80 85 42 87 15 73Z" fill="url(#f2w-xmas-hat-red-v2)" stroke="#8e2033" stroke-width="2"/><path d="M25 62 C45 75 78 70 101 61 C107 64 113 71 114 79 C86 98 39 99 8 81 C9 73 15 66 25 62Z" fill="url(#f2w-xmas-hat-fur-v2)" stroke="#d7e0e4" stroke-width="2"/><path d="M28 61 C48 70 77 67 97 58" fill="none" stroke="#ffadb3" stroke-width="2" opacity=".45"/><path d="M92 8 C99 0 110 4 113 13 C118 25 108 31 99 26 C91 22 88 15 92 8Z" fill="url(#f2w-xmas-hat-fur-v2)" stroke="#d7e0e4" stroke-width="2"/><path d="M15 76 C39 91 77 90 107 74" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></svg>';
  let hatTarget=null,hatNode=null,hatFrame=0;
  function findLogo(){
    return $('body.f2w-main-page>header>.logo')||$('header .logo-image')||$('header .logo img')||$('header .logo');
  }
  function positionHat(){
    if(!hatTarget||!hatNode||!hatTarget.isConnected)return;
    const rect=hatTarget.getBoundingClientRect();
    if(rect.width<30||rect.height<18||rect.bottom<0||rect.top>innerHeight){hatNode.style.display='none';return}
    hatNode.style.display='block';
    hatNode.style.width='26px';hatNode.style.height='22px';
    hatNode.style.left=(rect.left+7)+'px';
    hatNode.style.top=(rect.top-22)+'px';
  }
  function bindHat(){
    const next=findLogo();if(!next)return;
    if(next!==hatTarget){
      hatTarget=next;
      if(!hatNode){
        hatNode=document.createElement('div');
        hatNode.id='f2w-christmas-santa-hat-v2';
        hatNode.setAttribute('aria-hidden','true');
        hatNode.innerHTML=hatMarkup;
        document.body.appendChild(hatNode);
      }
    }
    positionHat();
  }
  function scheduleHatPosition(){
    if(hatFrame)return;
    hatFrame=requestAnimationFrame(()=>{
      hatFrame=0;
      positionHat();
    });
  }
  function makeSnow(){
    $('#f2w-christmas-snow-v1')?.remove();
    if($('#f2w-christmas-snow-v2'))return;
    const layer=document.createElement('div');
    layer.id='f2w-christmas-snow-v2';
    layer.setAttribute('aria-hidden','true');
    const count=Math.max(18,Math.min(30,Math.round(innerWidth*innerHeight/65000)));
    for(let i=0;i<count;i++){
      const flake=document.createElement('span');
      flake.className='f2w-xmas-flake-v2'+(Math.random()<.08?' crystal':'');
      const duration=9+Math.random()*11;
      flake.style.setProperty('--f2w-x',(Math.random()*100).toFixed(2)+'%');
      flake.style.setProperty('--f2w-size',(1.4+Math.random()*4.2).toFixed(1)+'px');
      flake.style.setProperty('--f2w-duration',duration.toFixed(2)+'s');
      flake.style.setProperty('--f2w-delay',(-Math.random()*duration).toFixed(2)+'s');
      flake.style.setProperty('--f2w-drift',Math.round((Math.random()-.5)*180)+'px');
      flake.style.setProperty('--f2w-opacity',(0.28+Math.random()*.66).toFixed(2));
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }
  const capSelector=[
    'body.f2w-main-page>header .f2w-nav-link','body.f2w-main-page>header .f2w-nav-button',
    'body.f2w-main-page>header .tool-btn','body.f2w-main-page>header .f2w-auth-top-btn',
    '.movie-card button','.show-card button','.f2w-cw-card button','.recent-card button',
    '.server-btn','.player-header-actions button','.f2w-v34-rating-actions button','.watch-login-actions button'
  ].join(',');
  function addCap(el){
    if(!(el instanceof Element)||el.classList.contains('f2w-xmas-decorated')||el.querySelector(':scope>.f2w-xmas-snowcap'))return;
    if(el.matches(':disabled,[aria-disabled="true"],[hidden]'))return;
    el.classList.add('f2w-xmas-decorated');
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    const cap=document.createElement('span');
    cap.className='f2w-xmas-snowcap';cap.setAttribute('aria-hidden','true');cap.innerHTML='<i></i><i></i>';
    el.appendChild(cap);
  }
  function decorateNode(root){
    if(!(root instanceof Element))return;
    if(root.matches(capSelector))addCap(root);
    $$(capSelector,root).forEach(addCap);
  }
  function installDecorations(){
    decorateNode(document.body);
    if(!window.__f2wChristmasObserverV2){
      const observer=new MutationObserver(records=>{
        for(const record of records)for(const node of record.addedNodes)decorateNode(node);
      });
      observer.observe(document.body,{childList:true,subtree:true});
      window.__f2wChristmasObserverV2=observer;
    }
  }
  function boot(){
    if(!document.body)return;
    addAtmosphere();addGarland();bindHat();makeSnow();installDecorations();
    window.addEventListener('resize',scheduleHatPosition,{passive:true});
    let scrollIdleTimer=0;
    let scrolling=false;
    window.addEventListener('scroll',()=>{
      if(!scrolling){
        scrolling=true;
        document.documentElement.classList.add('f2w-scroll-active');
      }
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer=setTimeout(()=>{
        scrolling=false;
        document.documentElement.classList.remove('f2w-scroll-active');
      },180);
    },{passive:true});
    if(!window.__f2wChristmasLogoObserverV2){
      const observer=new MutationObserver(()=>{
        addGarland();if(!hatTarget?.isConnected)bindHat();
      });
      observer.observe(document.body,{childList:true,subtree:true});
      window.__f2wChristmasLogoObserverV2=observer;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
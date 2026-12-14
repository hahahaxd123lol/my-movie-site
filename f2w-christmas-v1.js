(()=> {
  'use strict';
  if(window.__f2wChristmasSeasonV1)return;
  window.__f2wChristmasSeasonV1=true;
  document.documentElement.classList.add('f2w-christmas-on');

  const reduced=(()=>{try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}})();
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

  function addAtmosphere(){
    if($('#f2w-christmas-atmosphere'))return;
    const layer=document.createElement('div');
    layer.id='f2w-christmas-atmosphere';
    layer.setAttribute('aria-hidden','true');
    (document.body||document.documentElement).appendChild(layer);
  }

  function addGarland(){
    $$('body.f2w-main-page > header, body > header').forEach(header=>{
      if($('#f2w-christmas-garland-v1',header))return;
      const garland=document.createElement('div');
      garland.id='f2w-christmas-garland-v1';
      garland.setAttribute('aria-hidden','true');
      garland.innerHTML='<svg viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="f2w-xmas-wire" x1="0" x2="1"><stop offset="0" stop-color="#9b8a65"/><stop offset=".5" stop-color="#d1b77b"/><stop offset="1" stop-color="#9b8a65"/></linearGradient></defs><path d="M0 3 C120 25 210 -2 330 8 S540 23 660 7 S880 -2 1000 8 S1120 18 1200 3" fill="none" stroke="url(#f2w-xmas-wire)" stroke-width="1.35" opacity=".8"/></svg>';
      const palette=['#e65b66','#f0d08b','#55c49a','#f5f0df'];
      const bulbs=Array.from({length:17},(_,i)=>{
        const bulb=document.createElement('span');
        bulb.className='f2w-xmas-bulb';
        bulb.style.left=((i/16)*98+1)+'%';
        bulb.style.color=palette[i%palette.length];
        bulb.style.background=palette[i%palette.length];
        bulb.style.animationDelay=(-((i%7)*.31))+'s';
        garland.appendChild(bulb);
        return bulb;
      });
      if(getComputedStyle(header).position==='static')header.style.position='relative';
      header.appendChild(garland);
    });
  }

  const hatMarkup='<svg viewBox="0 0 120 100" role="img" aria-label=""><defs><linearGradient id="f2w-xmas-hat-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6971"/><stop offset=".44" stop-color="#cf243e"/><stop offset="1" stop-color="#85192f"/></linearGradient><linearGradient id="f2w-xmas-hat-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f0f4f5"/><stop offset="1" stop-color="#c8d6dd"/></linearGradient></defs><path d="M15 73 C26 37 57 9 93 8 C82 28 91 52 108 68 C80 85 42 87 15 73Z" fill="url(#f2w-xmas-hat-red)" stroke="#8e2033" stroke-width="2"/><path d="M25 62 C45 75 78 70 101 61 C107 64 113 71 114 79 C86 98 39 99 8 81 C9 73 15 66 25 62Z" fill="url(#f2w-xmas-hat-fur)" stroke="#d7e0e4" stroke-width="2"/><path d="M28 61 C48 70 77 67 97 58" fill="none" stroke="#ffadb3" stroke-width="2" opacity=".45"/><path d="M92 8 C99 0 110 4 113 13 C118 25 108 31 99 26 C91 22 88 15 92 8Z" fill="url(#f2w-xmas-hat-fur)" stroke="#d7e0e4" stroke-width="2"/><path d="M15 76 C39 91 77 90 107 74" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></svg>';

  let hatTarget=null,hatNode=null,hatObserver=null;
  function findLogo(){
    return $('body.f2w-main-page > header > .logo img')||
      $('body.f2w-main-page > header > .logo')||
      $('header .logo-image')||
      $('header .logo img')||
      $('header .logo');
  }
  function positionHat(){
    if(!hatTarget||!hatNode||!hatTarget.isConnected)return;
    const rect=hatTarget.getBoundingClientRect();
    if(rect.width<20||rect.height<12||rect.bottom<0||rect.top>innerHeight){hatNode.style.display='none';return}
    const width=Math.max(45,Math.min(64,rect.width*.42));
    hatNode.style.display='block';
    hatNode.style.width=width+'px';
    hatNode.style.height=(width*.82)+'px';
    hatNode.style.left=(rect.left+Math.min(12,rect.width*.08))+'px';
    hatNode.style.top=Math.max(0,rect.top-width*.43)+'px';
  }
  function bindHat(){
    const next=findLogo();
    if(!next)return;
    if(next!==hatTarget){
      hatTarget=next;
      if(!hatNode){
        hatNode=document.createElement('div');
        hatNode.id='f2w-christmas-santa-hat-v1';
        hatNode.setAttribute('aria-hidden','true');
        hatNode.innerHTML=hatMarkup;
        document.body.appendChild(hatNode);
      }
      try{hatObserver?.disconnect()}catch{}
      if('ResizeObserver' in window){
        hatObserver=new ResizeObserver(positionHat);
        try{hatObserver.observe(next)}catch{}
      }
    }
    positionHat();
  }
  let hatTick=0;
  function queueHatPosition(){
    if(hatTick)return;
    hatTick=requestAnimationFrame(()=>{hatTick=0;positionHat()});
  }

  let canvas=null,ctx=null,particles=[],width=0,height=0,dpr=1,raf=0,lastFrame=0,wind=0;
  function makeParticle(initial){
    const depth=Math.random();
    return {
      x:Math.random()*width,
      y:initial?Math.random()*height:-8-Math.random()*24,
      r:.55+depth*2.25,
      vy:.32+depth*1.08,
      vx:-.22+Math.random()*.44,
      alpha:.22+depth*.56,
      phase:Math.random()*Math.PI*2,
      wobble:.35+Math.random()*1.25,
      spin:Math.random()*Math.PI*2
    };
  }
  function resizeSnow(){
    if(!canvas||!ctx)return;
    dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
    width=Math.max(1,innerWidth);height=Math.max(1,innerHeight);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.max(44,Math.min(118,Math.round(width*height/19000)));
    particles=Array.from({length:count},()=>makeParticle(true));
    drawSnow();
  }
  function drawFlake(p){
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.rotate(p.spin);
    ctx.globalAlpha=p.alpha;
    if(p.r>2.25){
      ctx.strokeStyle='rgba(239,249,255,.72)';
      ctx.lineWidth=.55;
      ctx.beginPath();
      for(let k=0;k<3;k++){
        ctx.rotate(Math.PI/3);
        ctx.moveTo(-p.r*1.45,0);ctx.lineTo(p.r*1.45,0);
      }
      ctx.stroke();
    }
    const glow=ctx.createRadialGradient(0,0,0,0,0,p.r*2.8);
    glow.addColorStop(0,'rgba(255,255,255,.96)');
    glow.addColorStop(.38,'rgba(230,244,251,.66)');
    glow.addColorStop(1,'rgba(205,229,241,0)');
    ctx.fillStyle=glow;
    ctx.beginPath();ctx.arc(0,0,p.r*2.8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.84)';
    ctx.beginPath();ctx.arc(0,0,Math.max(.6,p.r*.55),0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function drawSnow(){
    if(!ctx)return;
    ctx.clearRect(0,0,width,height);
    for(const p of particles)drawFlake(p);
  }
  function animateSnow(now){
    raf=0;
    if(document.hidden)return;
    if(!lastFrame)lastFrame=now;
    const dt=Math.min(2.2,(now-lastFrame)/16.67||1);
    lastFrame=now;
    wind=Math.sin(now*.00016)*.2+Math.sin(now*.000047)*.12;
    for(const p of particles){
      p.phase+=.012*p.wobble*dt;
      p.x+=(p.vx+wind+Math.sin(p.phase)*.35)*dt;
      p.y+=p.vy*dt;
      p.spin+=.002*p.wobble*dt;
      if(p.y>height+12){Object.assign(p,makeParticle(false));p.x=Math.random()*width}
      if(p.x<-12)p.x=width+10;
      if(p.x>width+12)p.x=-10;
      drawFlake(p);
    }
    raf=requestAnimationFrame(animateSnow);
  }
  function startSnow(){
    if(canvas)return;
    canvas=document.createElement('canvas');
    canvas.id='f2w-christmas-snow-v1';
    canvas.setAttribute('aria-hidden','true');
    (document.body||document.documentElement).appendChild(canvas);
    ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
    if(!ctx){canvas.remove();canvas=null;return}
    resizeSnow();
    if(!reduced)raf=requestAnimationFrame(animateSnow);
  }
  function snowVisibility(){
    if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0}
    else if(!reduced&&ctx&&!raf)raf=requestAnimationFrame(animateSnow);
  }

  const capSelector=[
    'body.f2w-main-page > header .f2w-nav-link',
    'body.f2w-main-page > header .f2w-nav-button',
    'body.f2w-main-page > header .tool-btn',
    'body.f2w-main-page > header .f2w-auth-top-btn',
    '.movie-card button','.show-card button','.f2w-cw-card button',
    '.recent-card button','.server-btn',
    '.player-header-actions button',
    '.f2w-v34-rating-actions button',
    '.watch-login-actions button'
  ].join(',');
  function addCap(el){
    if(!(el instanceof Element)||el.classList.contains('f2w-xmas-decorated')||el.querySelector(':scope > .f2w-xmas-snowcap'))return;
    if(el.matches(':disabled,[aria-disabled="true"]'))return;
    el.classList.add('f2w-xmas-decorated');
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    const cap=document.createElement('span');
    cap.className='f2w-xmas-snowcap';
    cap.setAttribute('aria-hidden','true');
    cap.innerHTML='<i></i><i></i>';
    el.appendChild(cap);
  }
  function decorateNode(root){
    if(!(root instanceof Element))return;
    if(root.matches(capSelector))addCap(root);
    $$(capSelector,root).forEach(addCap);
  }
  function installDecorations(){
    decorateNode(document.body||document.documentElement);
    if(document.body&&!window.__f2wChristmasObserver){
      const observer=new MutationObserver(records=>{
        for(const record of records)for(const node of record.addedNodes)decorateNode(node);
      });
      observer.observe(document.body,{childList:true,subtree:true});
      window.__f2wChristmasObserver=observer;
    }
  }

  function boot(){
    addAtmosphere();
    addGarland();
    bindHat();
    startSnow();
    installDecorations();
    window.addEventListener('resize',resizeSnow,{passive:true});
    window.addEventListener('orientationchange',resizeSnow,{passive:true});
    window.addEventListener('scroll',queueHatPosition,{passive:true});
    window.addEventListener('resize',queueHatPosition,{passive:true});
    document.addEventListener('visibilitychange',snowVisibility,{passive:true});
    if(document.body&&!window.__f2wChristmasLogoObserver){
      const observer=new MutationObserver(records=>{
        let headerAdded=false,logoAdded=false;
        for(const record of records)for(const node of record.addedNodes){
          if(!(node instanceof Element))continue;
          if(node.matches('header')||node.querySelector('header'))headerAdded=true;
          if(node.matches('.logo,.logo-image')||node.querySelector('.logo,.logo-image'))logoAdded=true;
        }
        if(headerAdded)addGarland();
        if(logoAdded||!hatTarget?.isConnected||!hatNode?.isConnected)bindHat();
      });
      observer.observe(document.body,{childList:true,subtree:true});
      window.__f2wChristmasLogoObserver=observer;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
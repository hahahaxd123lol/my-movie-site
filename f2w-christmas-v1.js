(()=> {
  'use strict';
  if(window.__f2wChristmasHolidayPremiere)return;
  window.__f2wChristmasHolidayPremiere=true;
  document.documentElement.classList.add('f2w-christmas-on');

  function removeRetiredDecorations(){
    document.querySelectorAll(
      '#f2w-christmas-santa-hat-v1,#f2w-christmas-santa-hat-v2,'+
      '#f2w-christmas-garland-v1,.f2w-xmas-snowcap,#f2w-christmas-atmosphere'
    ).forEach(node=>node.remove());
  }

  function makeSnow(){
    document.getElementById('f2w-christmas-snow-v1')?.remove();
    if(document.getElementById('f2w-christmas-snow-v2'))return;
    const layer=document.createElement('div');
    layer.id='f2w-christmas-snow-v2';
    layer.setAttribute('aria-hidden','true');
    const count=Math.max(22,Math.min(34,Math.round(innerWidth*innerHeight/58000)));
    for(let i=0;i<count;i++){
      const flake=document.createElement('span');
      flake.className='f2w-xmas-flake-v2'+(Math.random()<.09?' crystal':'');
      const duration=10+Math.random()*12;
      flake.style.setProperty('--f2w-x',(Math.random()*100).toFixed(2)+'%');
      flake.style.setProperty('--f2w-size',(1.4+Math.random()*4.4).toFixed(1)+'px');
      flake.style.setProperty('--f2w-duration',duration.toFixed(2)+'s');
      flake.style.setProperty('--f2w-delay',(-Math.random()*duration).toFixed(2)+'s');
      flake.style.setProperty('--f2w-drift',Math.round((Math.random()-.5)*170)+'px');
      flake.style.setProperty('--f2w-opacity',(0.3+Math.random()*.62).toFixed(2));
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }

  function updateChristmasCountdown(){
    const root=document.getElementById('f2w-holiday-countdown');
    if(!root)return;
    const now=new Date();
    const isChristmas=now.getMonth()===11&&now.getDate()===25;
    let target=new Date(now.getFullYear(),11,25,0,0,0,0);
    if(now>target&&!isChristmas)target=new Date(now.getFullYear()+1,11,25,0,0,0,0);
    const remaining=Math.max(0,target.getTime()-now.getTime());
    const values={
      days:Math.floor(remaining/86400000),
      hours:Math.floor((remaining%86400000)/3600000),
      minutes:Math.floor((remaining%3600000)/60000),
      seconds:Math.floor((remaining%60000)/1000)
    };
    Object.entries(values).forEach(([unit,value])=>{
      const node=root.querySelector('[data-f2w-count="'+unit+'"]');
      if(node)node.textContent=String(value).padStart(2,'0');
    });
    const intro=root.querySelector('.f2w-holiday-countdown-intro');
    if(intro)intro.textContent=isChristmas?'MERRY CHRISTMAS':'COUNTDOWN TO CHRISTMAS';
  }

  function boot(){
    if(!document.body)return;
    removeRetiredDecorations();
    makeSnow();
    updateChristmasCountdown();
    if(!window.__f2wChristmasCountdownTimer){
      window.__f2wChristmasCountdownTimer=window.setInterval(updateChristmasCountdown,1000);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
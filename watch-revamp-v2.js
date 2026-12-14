(()=> {
  'use strict';
  if(window.__f2wWatchRevampV2)return;
  window.__f2wWatchRevampV2=true;
  if(!/^\/watch\/?$/.test(location.pathname))return;

  const $=selector=>document.querySelector(selector);
  const create=(tag,className,text)=>{
    const el=document.createElement(tag);
    if(className)el.className=className;
    if(text!==undefined)el.textContent=text;
    return el;
  };

  function addSourceFinder(toolbar){
    if(!toolbar||toolbar.querySelector('.f2w-source-search-v2'))return;
    const title=toolbar.querySelector('.sources-section-title');
    const group=toolbar.querySelector('.server-groups');
    if(!group)return;
    const count=create('div','f2w-source-count-v2');
    count.innerHTML='<span>AVAILABLE STREAMS</span><span class="f2w-source-count-value-v2"></span>';
    const input=create('input','f2w-source-search-v2');
    input.type='search';
    input.placeholder='Find a streaming source…';
    input.autocomplete='off';
    input.setAttribute('aria-label','Filter streaming sources');
    if(title)title.insertAdjacentElement('afterend',count);
    count.insertAdjacentElement('afterend',input);
    const countValue=count.querySelector('.f2w-source-count-value-v2');
    const filter=()=>{
      const query=input.value.trim().toLocaleLowerCase();
      const buttons=Array.from(group.querySelectorAll('.server-btn'));
      let shown=0;
      for(const button of buttons){
        const match=!query||button.textContent.toLocaleLowerCase().includes(query);
        button.hidden=!match;
        if(match)shown++;
      }
      if(countValue)countValue.textContent=shown+' / '+buttons.length;
    };
    input.addEventListener('input',filter);
    filter();
    const observer=new MutationObserver(filter);
    observer.observe(group,{childList:true});
  }

  function buildLayout(){
    const body=document.body;
    body.classList.add('f2w-watch-revamp-v2');
    const main=$('body.f2w-watch-page main');
    const player=$('body.f2w-watch-page .player-wrapper');
    const details=$('body.f2w-watch-page .media-details-box');
    const tv=$('body.f2w-watch-page #tv-controls');
    const toolbar=$('body.f2w-watch-page #stream-toolbar');
    if(!main||!player||!details||!tv||!toolbar||$('#f2w-watch-layout-v2'))return;

    const shell=create('div','f2w-watch-layout-v2');
    shell.id='f2w-watch-layout-v2';
    const kicker=create('div','f2w-watch-kicker-v2','FLIX2WATCH  /  CINEMA VIEW');
    const grid=create('div','f2w-watch-grid-v2');
    const viewer=create('section','f2w-watch-viewer-v2');
    viewer.setAttribute('aria-label','Video player');
    const sidebar=create('aside','f2w-watch-sidebar-v2');
    sidebar.setAttribute('aria-label','Playback options and streaming sources');
    const heading=create('div','f2w-watch-sidebar-heading-v2');
    const eyebrow=create('span','eyebrow','PLAYBACK CONTROL');
    const headingTitle=create('h2','', 'Your Watch Panel');
    const headingText=create('p','', 'Pick an episode or switch streaming sources without leaving the player.');
    heading.append(eyebrow,headingTitle,headingText);
    const foot=create('p','f2w-watch-sidebar-foot-v2','Your player stays in place when you change a source or episode.');

    main.insertBefore(shell,main.firstChild);
    shell.append(kicker,details,grid);
    grid.append(viewer,sidebar);
    viewer.append(player);
    sidebar.append(heading,tv,toolbar,foot);
    addSourceFinder(toolbar);

    function syncSidebar(){
      const controlsVisible=!tv.hidden&&!tv.hasAttribute('hidden')&&getComputedStyle(tv).display!=='none';
      const sourcesVisible=!toolbar.hidden&&!toolbar.hasAttribute('hidden')&&getComputedStyle(toolbar).display!=='none';
      const visible=controlsVisible||sourcesVisible;
      sidebar.hidden=!visible;
      grid.classList.toggle('is-single',!visible);
    }
    syncSidebar();
    const stateObserver=new MutationObserver(syncSidebar);
    stateObserver.observe(tv,{attributes:true,attributeFilter:['hidden','class','style']});
    stateObserver.observe(toolbar,{attributes:true,attributeFilter:['hidden','class','style']});
    window.addEventListener('flix2watch:ui-updated',syncSidebar);
  }

  function boot(){
    document.body?.classList.add('f2w-watch-revamp-v2');
    buildLayout();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
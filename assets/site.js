document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  document.querySelectorAll('[data-genre]').forEach(card=>{card.hidden=kind!=='all'&&card.dataset.genre!==kind});
  const status=document.querySelector('#filter-status');
  if(status)status.textContent=kind==='all'?'Showing all books.':`Showing ${kind==='fiction'?'fiction':'memoir'} books.`;
}));

// Contextual recommendations, no cookies or visitor identifiers.
(()=>{const main=document.querySelector('main');if(!main||!location.pathname.startsWith('/books/')||location.pathname==='/books/')return;const items=[['Where They Still Whisper','/books/where-they-still-whisper/','horror'],['San Pedro Protocol','/books/san-pedro-protocol/','thriller'],['The Relic Web','/books/the-relic-web/','thriller'],['The Weight of Silence','/books/the-weight-of-silence/','memoir']];const current=items.find(x=>location.pathname.startsWith(x[1]));if(!current)return;const section=document.createElement('section');section.className='section';const heading=document.createElement('h2');heading.textContent='You may also enjoy';section.append(heading);const grid=document.createElement('div');grid.className='grid';const ranked=items.filter(x=>x!==current).sort((a,b)=>Number(b[2]===current[2])-Number(a[2]===current[2]));for(const item of ranked.slice(0,2)){const card=document.createElement('article');card.className='card';const a=document.createElement('a');a.href=item[1];a.textContent=item[0];card.append(a);grid.append(card)}section.append(grid);main.append(section)})();

(() => {
  const section=document.querySelector('.solon-feature');
  if(!section)return;
  const bg=section.querySelector('.solon-background'), toggle=section.querySelector('[data-solon-motion]');
  const dialog=section.querySelector('.solon-dialog'), full=dialog.querySelector('video');
  const watch=section.querySelector('[data-solon-watch]'), close=dialog.querySelector('[data-solon-close]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,manualPause=false;
  const allowed=()=>!reduced.matches&&!navigator.connection?.saveData;
  function sync(){
    if(!allowed()){bg.pause();toggle.hidden=true;return;}
    toggle.hidden=false;
    if(!visible||document.hidden||manualPause||dialog.open){bg.pause();return;}
    if(!bg.getAttribute('src'))bg.src=bg.dataset.src;
    bg.muted=true;
    bg.play().catch(()=>{toggle.textContent='Play background';toggle.setAttribute('aria-label','Play background motion');});
  }
  function button(){toggle.textContent=bg.paused?'Play background':'Pause background';toggle.setAttribute('aria-label',bg.paused?'Play background motion':'Pause background motion');}
  bg.addEventListener('play',button);bg.addEventListener('pause',button);
  toggle.addEventListener('click',()=>{manualPause=!bg.paused;if(!manualPause)sync();else bg.pause();button();});
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.12});observer.observe(section);}else{visible=true;sync();}
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  if(typeof dialog.showModal==='function'){
    watch.addEventListener('click',e=>{e.preventDefault();dialog.showModal();bg.pause();if(!full.getAttribute('src'))full.src=full.dataset.src;full.play().catch(()=>{});});
    close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{full.pause();sync();});
  }
})();

document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const kind=button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  document.querySelectorAll('[data-genre]').forEach(card=>{card.hidden=kind!=='all'&&card.dataset.genre!==kind});
  const status=document.querySelector('#filter-status');
  if(status)status.textContent=kind==='all'?'Showing all books.':`Showing ${kind==='fiction'?'fiction':'memoir'} books.`;
}));

// Contextual recommendations, no cookies or visitor identifiers.
(()=>{const main=document.querySelector('main');if(!main||!location.pathname.startsWith('/books/')||location.pathname==='/books/')return;const items=[['The House That Asked Our Names','/books/the-house-that-asked-our-names/','horror'],['Heart of the Possessed','/books/heart-of-the-possessed/','horror'],['San Pedro Protocol','/books/san-pedro-protocol/','thriller'],['The Relic Web','/books/the-relic-web/','thriller'],['The Weight of Silence','/books/the-weight-of-silence/','memoir']];const current=items.find(x=>location.pathname.startsWith(x[1]));if(!current)return;const section=document.createElement('section');section.className='section';const heading=document.createElement('h2');heading.textContent='You may also enjoy';section.append(heading);const grid=document.createElement('div');grid.className='grid';const ranked=items.filter(x=>x!==current).sort((a,b)=>Number(b[2]===current[2])-Number(a[2]===current[2]));for(const item of ranked.slice(0,2)){const card=document.createElement('article');card.className='card';const a=document.createElement('a');a.href=item[1];a.textContent=item[0];card.append(a);grid.append(card)}section.append(grid);main.append(section)})();

;(()=>{if(location.pathname.includes('-admin')||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
try{if(localStorage.getItem('lb_analytics_off')==='1')return;
const id= sessionStorage.getItem('lb_visit')||crypto.randomUUID();sessionStorage.setItem('lb_visit',id);
const page=location.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'')+'/';let source='direct';try{if(document.referrer){const u=new URL(document.referrer);if(u.origin!==location.origin)source=u.hostname.slice(0,100);else source='internal'}}catch{}
const send=(event,extra={})=>{if(localStorage.getItem('lb_analytics_off')==='1')return;fetch('/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,id,page,source,...extra}),keepalive:true}).catch(()=>{})};
send('view');let last=performance.now(),active=0,max=0;const tick=()=>{const now=performance.now();if(!document.hidden)active+=Math.max(0,Math.min(15000,now-last));last=now};document.addEventListener('visibilitychange',()=>{last=performance.now()});
setInterval(()=>{tick();if(!document.hidden&&localStorage.getItem('lb_analytics_off')!=='1'){max=Math.max(max,Math.min(100,Math.round(100*(scrollY+innerHeight)/Math.max(document.documentElement.scrollHeight,1))));send('pulse',{seconds:Math.round(active/1000),depth:max})}},15000);
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;try{const u=new URL(a.href);if(/(^|\.)(amazon\.[a-z.]+|kobo\.com|books2read\.com|apple\.com|barnesandnoble\.com|smashwords\.com)$/.test(u.hostname))send('click',{destination:u.hostname})}catch{}});
}catch{}})();

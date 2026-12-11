/* FileConvert UI layer. Everything here is real: the catalog is built from the working tool buttons,
   favorites/recent live only in this browser (localStorage), donate/feedback use config + GitHub Issues. */
(function(){
'use strict';
var CFG=window.FC_CONFIG||{};
function $(s){return document.querySelector(s)}
function load(k){try{var x=localStorage.getItem(k);var v=x?JSON.parse(x):[];return Array.isArray(v)?v:[]}catch(e){return []}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function i18n(){if(window.FC_I18N)window.FC_I18N.refresh()}
function M(){return typeof MODES!=='undefined'?MODES:{}}
function openTool(m){var b=document.querySelector('header [data-mode="'+m+'"]');if(!b)return;b.click();
  var el=document.getElementById('drop')||$('.hero');if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- space hero: sun system + black hole (left) + astronaut (right) ---------- */
var ASTRO='<svg viewBox="0 0 200 260" aria-hidden="true" focusable="false"><defs><linearGradient id="fcV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2550"/><stop offset="1" stop-color="#5a3fb0"/></linearGradient></defs>'+
'<g class="a-body"><rect x="60" y="80" width="80" height="92" rx="16" fill="#aeb8d4"/>'+
'<g class="a-legL"><rect x="76" y="160" width="24" height="68" rx="12" fill="#e6ebf6"/><rect x="74" y="216" width="28" height="18" rx="8" fill="#7d89ab"/></g>'+
'<g class="a-legR"><rect x="100" y="160" width="24" height="68" rx="12" fill="#e6ebf6"/><rect x="98" y="216" width="28" height="18" rx="8" fill="#7d89ab"/></g>'+
'<g class="a-torso"><rect x="68" y="88" width="64" height="84" rx="22" fill="#f1f4fb"/><rect x="87" y="108" width="26" height="20" rx="4" fill="#33406e"/><circle cx="94" cy="118" r="3" fill="#ff7a1a"/><circle cx="106" cy="118" r="3" fill="#4f9be8"/><rect x="68" y="150" width="64" height="8" fill="#ff7a1a" opacity=".85"/></g>'+
'<g class="a-armL"><rect x="32" y="95" width="46" height="22" rx="11" fill="#e6ebf6"/><circle cx="34" cy="106" r="12" fill="#7d89ab"/></g>'+
'<g class="a-armR"><rect x="122" y="95" width="46" height="22" rx="11" fill="#e6ebf6"/><circle cx="166" cy="106" r="12" fill="#7d89ab"/></g>'+
'<g class="a-head"><rect x="88" y="88" width="24" height="12" rx="5" fill="#aeb8d4"/><circle cx="100" cy="58" r="38" fill="#f6f8fd" stroke="#c5cde0" stroke-width="2"/><ellipse cx="102" cy="60" rx="27" ry="22" fill="url(#fcV)"/><ellipse cx="92" cy="52" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-25 92 52)"/></g></g></svg>';
function space(){
  var hero=$('.hero');if(!hero)return;hero.classList.add('fc-space');
  var P=[[62,5.5,'#b8b8c8',9],[96,7,'#f0b27a',14],[136,8,'#4f9be8',20],[180,6.5,'#e0644a',27],[226,13,'#e8c27a',40],[270,10,'#c9a7f0',55]];
  var s='<svg class="fc-sun" viewBox="-300 -92 600 184" aria-hidden="true" focusable="false"><defs><radialGradient id="fcS"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#ff8a00"/></radialGradient><radialGradient id="fcG"><stop offset="0" stop-color="#ffb02e" stop-opacity=".55"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs><circle r="46" fill="url(#fcG)"/>';
  P.forEach(function(p){s+='<ellipse class="orb" rx="'+p[0]+'" ry="'+Math.round(p[0]*.3)+'"/>'});
  s+='<circle class="core" r="17" fill="url(#fcS)"/>';
  P.forEach(function(p,i){var rx=p[0],ry=Math.round(rx*.3);
    s+='<circle r="'+p[1]+'" fill="'+p[2]+'"><animateMotion dur="'+p[3]+'s" begin="-'+(i*3.7)+'s" repeatCount="indefinite" path="M'+rx+',0A'+rx+','+ry+' 0 1 1 '+(-rx)+',0A'+rx+','+ry+' 0 1 1 '+rx+',0Z"/></circle>'});
  s+='</svg>';
  hero.insertAdjacentHTML('afterbegin','<div class="fc-bh" aria-hidden="true"><div class="bh-glow"></div><div class="bh-tilt"><div class="bh-disc"></div></div><div class="bh-lens"></div><div class="bh-core"></div></div><div class="fc-astro" aria-hidden="true">'+ASTRO+'</div>'+s);
  var svg=hero.querySelector('.fc-sun'),mq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false},vis=true;
  function sync(){try{(mq.matches||!vis||document.hidden)?svg.pauseAnimations():svg.unpauseAnimations()}catch(e){}}
  if(mq.addEventListener)mq.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;sync()}).observe(svg);
  sync();
}

/* ---------- tool catalog, favorites, recent ---------- */
var ICONS={heic2jpg:'📱',jpg2pdf:'🖼️',html2pdf:'🌐',txt2pdf:'📝',pdf2jpg:'🖼️',pdf2png:'🏞️',pdf2docx:'📄',pdf2md:'⬇️',pdf2xlsx:'📊',protectpdf:'🔒',unlockpdf:'🔓',docx2txt:'📃',docx2html:'🌐',xlsx2csv:'📈',csv2xlsx:'📊',rotate:'🔄',crop:'✂️',pagenum:'🔢',watermark:'💧',redact:'⬛',fillform:'✍️',compare:'🔍',merge:'🧩',split:'✂️',delpages:'🗑️',video2audio:'🎵',compress:'🗜️'};
var COMMON=['heic2jpg','jpg2pdf','pdf2jpg','merge','compress','pdf2docx'];
function catalog(){
  var host=$('#fcTools');if(!host)return;
  var Mo=M(),cats=[],by={},seen={},cards={},favs=load('fc-fav'),recent=load('fc-recent');
  function add(c,b){var m=b.dataset.mode;if(!m||seen[m]||m==='convert')return;seen[m]=1;(by[c]=by[c]||(cats.push(c),[])).push({m:m,name:b.textContent.trim()})}
  document.querySelectorAll('header .menu > div').forEach(function(col){var h=col.querySelector('h4');
    col.querySelectorAll('button[data-mode]').forEach(function(b){add(h?h.textContent.trim():'Документы',b)})});
  var nav={merge:'Редактировать PDF',split:'Редактировать PDF',delpages:'Редактировать PDF',video2audio:'Аудио и видео',compress:'Сжатие файлов'};
  document.querySelectorAll('header nav > .nb[data-mode]').forEach(function(b){add(nav[b.dataset.mode]||'Документы',b)});
  function title(m){return (Mo[m]&&Mo[m].t)||m}
  function isFav(m){return favs.indexOf(m)>-1}
  function paintFav(m){var c=cards[m];if(!c)return;var on=isFav(m);c.fav.setAttribute('aria-pressed',on);c.fav.textContent=on?'★':'☆';
    var t=on?'Убрать из избранного':'Добавить в избранное';c.fav.title=t;c.fav.setAttribute('aria-label',t)}
  function chips(id,list){var box=$(id),row=box&&box.parentElement;if(!box)return;box.textContent='';
    list.filter(function(m){return cards[m]}).forEach(function(m){var b=document.createElement('button');b.type='button';b.className='fc-chip';
      var i=document.createElement('span');i.setAttribute('aria-hidden','true');i.textContent=ICONS[m]||'📁';var n=document.createElement('span');n.textContent=title(m);
      b.appendChild(i);b.appendChild(n);b.addEventListener('click',function(){openTool(m)});box.appendChild(b)});
    row.hidden=!box.children.length}
  function renderChips(){chips('#fcFav',favs);chips('#fcRecent',recent);chips('#fcCommon',COMMON);i18n()}
  var idx=0,groups=[];
  cats.forEach(function(c){
    var h=document.createElement('h3');h.className='fc-cat';h.textContent=c;
    var g=document.createElement('div');g.className='fc-grid';
    by[c].forEach(function(t){var m=t.m;
      var w=document.createElement('div');w.className='fc-card';w.style.setProperty('--i',idx++);w.dataset.mode=m;
      var o=document.createElement('button');o.type='button';o.className='fc-open';
      var ic=document.createElement('div');ic.className='fc-ic';ic.setAttribute('aria-hidden','true');ic.textContent=ICONS[m]||'📁';
      var bx=document.createElement('div'),n=document.createElement('b'),d=document.createElement('span');d.className='d';
      n.textContent=title(m);d.textContent=(Mo[m]&&Mo[m].s)||'';bx.appendChild(n);bx.appendChild(d);o.appendChild(ic);o.appendChild(bx);
      o.addEventListener('click',function(){openTool(m)});
      var f=document.createElement('button');f.type='button';f.className='fc-fav';
      f.addEventListener('click',function(){favs=isFav(m)?favs.filter(function(x){return x!==m}):favs.concat(m);save('fc-fav',favs);paintFav(m);renderChips()});
      w.appendChild(o);w.appendChild(f);g.appendChild(w);cards[m]={el:w,fav:f}});
    groups.push([h,g]);host.appendChild(h);host.appendChild(g)});
  Object.keys(cards).forEach(paintFav);
  var empty=document.createElement('p');empty.className='fc-empty';empty.hidden=true;empty.textContent='Ничего не найдено';host.appendChild(empty);
  var q=$('#fcSearch');
  if(q)q.addEventListener('input',function(){var v=q.value.trim().toLowerCase(),any=false;
    groups.forEach(function(p){var n=0;p[1].querySelectorAll('.fc-card').forEach(function(c){var ok=!v||(c.textContent+' '+c.dataset.mode).toLowerCase().indexOf(v)>-1;c.hidden=!ok;if(ok)n++});
      p[0].hidden=p[1].hidden=!n;if(n)any=true});empty.hidden=any});
  var clr=$('#fcClearRecent');if(clr)clr.addEventListener('click',function(){recent=[];save('fc-recent',recent);renderChips()});
  new MutationObserver(function(){var m=document.body.dataset.mode;if(!m||m==='convert'||!cards[m])return;
    recent=[m].concat(recent.filter(function(x){return x!==m})).slice(0,5);save('fc-recent',recent);renderChips()}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
  renderChips();
}

/* ---------- support (donation) ---------- */
function support(){
  var box=$('#support');if(!box)return;
  var btns=box.querySelectorAll('.fc-amt'),inp=$('#fcCustom'),go=$('#fcDonate'),st=$('#fcDonateStatus'),amt=5;
  var url=/^https:\/\//.test(CFG.donateUrl||'')?CFG.donateUrl:'';
  function pick(a){amt=a;btns.forEach(function(b){var on=+b.dataset.amt===a;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)})}
  btns.forEach(function(b){b.addEventListener('click',function(){inp.value='';pick(+b.dataset.amt)})});
  inp.addEventListener('input',function(){pick(-1);amt=Number(inp.value)});
  function msg(t){st.textContent=t;i18n()}
  if(!url){go.disabled=true;msg('Способы оплаты скоро появятся')}
  go.addEventListener('click',function(){
    if(!url)return;
    if(!(amt>=1&&amt<=10000)){msg('Введите сумму от 1 до 10000.');return}
    msg('');window.open(url.replace('{amount}',encodeURIComponent(String(amt))),'_blank','noopener,noreferrer')});
  pick(5);
}

/* ---------- feedback: prefilled GitHub Issues ---------- */
function feedback(){
  var repo=CFG.githubRepo||'ilyashovadil-source/fileconvert';
  [['fcBug','[Bug] ','What went wrong? Which file type and steps?\n\n'],['fcIdea','[Tool request] ','Which conversion or tool would you like to see?\n\n'],['fcFeed','[Feedback] ','Your feedback:\n\n']].forEach(function(r){
    var a=document.getElementById(r[0]);if(!a)return;
    function build(){a.href='https://github.com/'+repo+'/issues/new?title='+encodeURIComponent(r[1])+'&body='+encodeURIComponent(r[2]+'---\nPage: '+location.href.split('#')[0]+'\nTool: '+(document.body.dataset.mode||'')+'\nLanguage: '+document.documentElement.lang)}
    build();a.addEventListener('click',build)});
}
/* ---------- compact donate next to the file picker ---------- */
function mini(){
  var d=$('#drop');if(!d)return;
  var url=/^https:\/\//.test(CFG.donateUrl||'')?CFG.donateUrl:'';
  var box=document.createElement('div');box.className='fc-mini';
  var t=document.createElement('b');t.textContent='Поддержать проект';box.appendChild(t);
  var row=document.createElement('div');row.className='row';
  [2,5,10,20].forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent='$'+a;b.disabled=!url;
    b.addEventListener('click',function(){if(url)window.open(url.replace('{amount}',String(a)),'_blank','noopener,noreferrer')});row.appendChild(b)});
  box.appendChild(row);
  if(!url){var n=document.createElement('small');n.textContent='Способы оплаты скоро появятся';box.appendChild(n)}
  var a=document.createElement('a');a.href='#support';a.textContent='Другая сумма';box.appendChild(a);
  ['click','keydown','dragover','drop'].forEach(function(e){box.addEventListener(e,function(ev){ev.stopPropagation()})});
  d.appendChild(box);i18n();
}
function mail(){
  var m=CFG.contactEmail,ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m||'');
  ['fcMail','fcMailNote','fcFootMail'].forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=!ok});
  if(!ok)return;
  var b=document.getElementById('fcMail');if(b)b.href='mailto:'+m+'?subject='+encodeURIComponent('FileConvert');
  ['fcMailAddr','fcFootMail'].forEach(function(id){var a=document.getElementById(id);if(a){a.href='mailto:'+m;a.textContent=m}});
}
function init(){[catalog,space,support,mini,feedback,mail].forEach(function(f){try{f()}catch(e){if(window.console)console.error(e)}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

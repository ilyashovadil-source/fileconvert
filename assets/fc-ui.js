/* FileConvert UI layer. Catalog is built from the real tool buttons, so every card runs a working tool. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
/* ---------- Solar system (SVG + SMIL, no libraries) ---------- */
function sun(){
  var hero=document.querySelector('.hero');if(!hero)return;
  var P=[[62,5.5,'#b8b8c8',9],[96,7,'#f0b27a',14],[136,8,'#4f9be8',20],[180,6.5,'#e0644a',27],[226,13,'#e8c27a',40],[270,10,'#c9a7f0',55]];
  var s='<svg class="fc-sun" viewBox="-300 -92 600 184" aria-hidden="true" focusable="false"><defs><radialGradient id="fcS"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#ff8a00"/></radialGradient><radialGradient id="fcG"><stop offset="0" stop-color="#ffb02e" stop-opacity=".55"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs><circle r="46" fill="url(#fcG)"/>';
  P.forEach(function(p){var rx=p[0],ry=Math.round(rx*.3);
    s+='<ellipse class="orb" rx="'+rx+'" ry="'+ry+'"/>';});
  s+='<circle class="core" r="17" fill="url(#fcS)"/>';
  P.forEach(function(p,i){var rx=p[0],ry=Math.round(rx*.3);
    s+='<circle r="'+p[1]+'" fill="'+p[2]+'"><animateMotion dur="'+p[3]+'s" begin="-'+(i*3.7)+'s" repeatCount="indefinite" path="M'+rx+',0A'+rx+','+ry+' 0 1 1 '+(-rx)+',0A'+rx+','+ry+' 0 1 1 '+rx+',0Z"/></circle>';});
  s+='</svg>';
  hero.insertAdjacentHTML('afterbegin',s);
  var svg=hero.querySelector('.fc-sun'),mq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false},vis=true;
  function sync(){try{(mq.matches||!vis||document.hidden)?svg.pauseAnimations():svg.unpauseAnimations()}catch(e){}}
  if(mq.addEventListener)mq.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;sync()}).observe(svg);
  sync();
}
/* ---------- Tool catalog ---------- */
var ICONS={heic2jpg:'📱',jpg2pdf:'🖼️',html2pdf:'🌐',txt2pdf:'📝',pdf2jpg:'🖼️',pdf2png:'🏞️',pdf2docx:'📄',pdf2md:'⬇️',pdf2xlsx:'📊',protectpdf:'🔒',unlockpdf:'🔓',docx2txt:'📃',docx2html:'🌐',xlsx2csv:'📈',csv2xlsx:'📊',rotate:'🔄',crop:'✂️',pagenum:'🔢',watermark:'💧',redact:'⬛',fillform:'✍️',compare:'🔍',merge:'🧩',split:'✂️',delpages:'🗑️',video2audio:'🎵',compress:'🗜️'};
function catalog(){
  var host=document.getElementById('fcTools');if(!host)return;
  var cats=[],byName={},seen={};
  function add(cat,btn){var m=btn.dataset.mode;if(!m||seen[m]||m==='convert')return;seen[m]=1;
    if(!byName[cat]){byName[cat]=[];cats.push(cat)}byName[cat].push({m:m,btn:btn,name:btn.textContent.trim()})}
  document.querySelectorAll('header .menu > div').forEach(function(col){
    var h=col.querySelector('h4');var cat=h?h.textContent.trim():'Документы';
    col.querySelectorAll('button[data-mode]').forEach(function(b){add(cat,b)});
  });
  var navCat={merge:'Редактировать PDF',split:'Редактировать PDF',delpages:'Редактировать PDF',video2audio:'Аудио и видео',compress:'Сжатие файлов'};
  document.querySelectorAll('header nav > .nb[data-mode]').forEach(function(b){add(navCat[b.dataset.mode]||'Документы',b)});
  var M=(typeof MODES!=='undefined')?MODES:{},idx=0,grids=[];
  cats.forEach(function(c){
    var h=document.createElement('h3');h.className='fc-cat';h.textContent=c;
    var g=document.createElement('div');g.className='fc-grid';
    byName[c].forEach(function(t){
      var b=document.createElement('button');b.type='button';b.className='fc-card';b.style.setProperty('--i',idx++);b.dataset.mode=t.m;
      var ic=document.createElement('div');ic.className='fc-ic';ic.setAttribute('aria-hidden','true');ic.textContent=ICONS[t.m]||'📁';
      var bx=document.createElement('div'),n=document.createElement('b'),d=document.createElement('span');
      n.textContent=(M[t.m]&&M[t.m].t)||t.name;d.textContent=(M[t.m]&&M[t.m].s)||'';
      bx.appendChild(n);bx.appendChild(d);b.appendChild(ic);b.appendChild(bx);
      b.addEventListener('click',function(){t.btn.click();var el=document.getElementById('drop')||document.querySelector('.hero');if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'})});
      g.appendChild(b)});
    grids.push([h,g]);host.appendChild(h);host.appendChild(g);});
  var empty=document.createElement('p');empty.className='fc-empty';empty.hidden=true;empty.textContent='Ничего не найдено';host.appendChild(empty);
  var q=document.getElementById('fcSearch');
  function filter(){var v=q.value.trim().toLowerCase(),any=false;
    grids.forEach(function(p){var shown=0;
      p[1].querySelectorAll('.fc-card').forEach(function(c){
        var ok=!v||(c.textContent+' '+c.dataset.mode).toLowerCase().indexOf(v)>-1;c.hidden=!ok;if(ok)shown++});
      p[0].hidden=p[1].hidden=!shown;if(shown)any=true});
    empty.hidden=any}
  if(q)q.addEventListener('input',filter);
}
function init(){try{catalog()}catch(e){}try{sun()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

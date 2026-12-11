/* Manual PDF crop: page preview (pdf.js) + draggable crop frame. Syncs with the mm inputs, runs fully in the browser. */
(function(){
'use strict';
var MIN=.05,pdf=null,pageNo=1,pw=210,ph=297,tok=0,drag=null;
function $(s){return document.querySelector(s)}
var IDS={t:'crTop',b:'crBottom',l:'crLeft',r:'crRight'};
function val(k){return Math.max(0,+$('#'+IDS[k]).value||0)}
function setVal(k,v){$('#'+IDS[k]).value=String(Math.round(v*10)/10)}
function i18n(){if(window.FC_I18N)window.FC_I18N.refresh()}
function fr(){return{l:val('l')/pw,r:val('r')/pw,t:val('t')/ph,b:val('b')/ph}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function paint(){var f=fr(),box=$('#crBox');if(!box)return;
  f.l=clamp(f.l,0,1-MIN);f.r=clamp(f.r,0,1-MIN-f.l);f.t=clamp(f.t,0,1-MIN);f.b=clamp(f.b,0,1-MIN-f.t);
  box.style.left=f.l*100+'%';box.style.right=f.r*100+'%';box.style.top=f.t*100+'%';box.style.bottom=f.b*100+'%'}
function write(f){setVal('l',f.l*pw);setVal('r',f.r*pw);setVal('t',f.t*ph);setVal('b',f.b*ph);paint()}
function build(){
  if($('#crStage'))return true;var host=$('#tl_crop');if(!host)return false;
  var w=document.createElement('div');
  w.innerHTML='<p class="hint">Потяните за края рамки или перетащите её, чтобы выбрать, что оставить. Значения в миллиметрах обновятся сами. Выделение применяется ко всем страницам.</p>'+
  '<div class="cr-bar"><button type="button" class="btn sm" id="crPrev" aria-label="Предыдущая страница">←</button><span class="convert-count"><span>Страница</span> <b id="crNo">1</b> / <b id="crTot">1</b></span><button type="button" class="btn sm" id="crNext" aria-label="Следующая страница">→</button><button type="button" class="btn sm" id="crReset">Сбросить рамку</button></div>'+
  '<div class="cr-stage" id="crStage"><canvas id="crCanvas"></canvas><div class="cr-box" id="crBox"><i data-h="nw"></i><i data-h="n"></i><i data-h="ne"></i><i data-h="e"></i><i data-h="se"></i><i data-h="s"></i><i data-h="sw"></i><i data-h="w"></i></div></div>'+
  '<p class="fm" id="crStatus" role="status" aria-live="polite"></p>';
  while(w.firstChild)host.insertBefore(w.firstChild,host.querySelector('.two'));
  var stage=$('#crStage'),box=$('#crBox');
  box.addEventListener('pointerdown',function(e){
    var h=e.target.dataset&&e.target.dataset.h||'move',r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
    drag={h:h,x:e.clientX,y:e.clientY,w:r.width,hh:r.height,f:fr()};
    if(box.setPointerCapture){try{box.setPointerCapture(e.pointerId)}catch(_){}}e.preventDefault()});
  box.addEventListener('pointermove',function(e){if(!drag)return;
    var dx=(e.clientX-drag.x)/drag.w,dy=(e.clientY-drag.y)/drag.hh,o=drag.f,f={l:o.l,r:o.r,t:o.t,b:o.b},h=drag.h;
    if(h==='move'){var a=clamp(dx,-o.l,o.r),c=clamp(dy,-o.t,o.b);f.l=o.l+a;f.r=o.r-a;f.t=o.t+c;f.b=o.b-c}
    else{if(h.indexOf('w')>-1)f.l=clamp(o.l+dx,0,1-o.r-MIN);if(h.indexOf('e')>-1)f.r=clamp(o.r-dx,0,1-o.l-MIN);
      if(h.indexOf('n')>-1)f.t=clamp(o.t+dy,0,1-o.b-MIN);if(h.indexOf('s')>-1)f.b=clamp(o.b-dy,0,1-o.t-MIN)}
    write(f)});
  ['pointerup','pointercancel'].forEach(function(n){box.addEventListener(n,function(){drag=null})});
  Object.keys(IDS).forEach(function(k){$('#'+IDS[k]).addEventListener('input',paint)});
  $('#crReset').addEventListener('click',function(){write({l:0,r:0,t:0,b:0})});
  $('#crPrev').addEventListener('click',function(){if(pdf&&pageNo>1){pageNo--;draw()}});
  $('#crNext').addEventListener('click',function(){if(pdf&&pageNo<pdf.numPages){pageNo++;draw()}});
  i18n();return true;
}
async function draw(){
  var my=++tok,st=$('#crStatus');st.textContent='Загружаю страницу…';i18n();
  try{
    var pg=await pdf.getPage(pageNo),base=pg.getViewport({scale:1}),sc=Math.min(2,900/base.width,Math.sqrt(12000000/(base.width*base.height))),vp=pg.getViewport({scale:sc});
    if(my!==tok)return;
    var c=$('#crCanvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
    await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(my!==tok)return;
    pw=base.width*25.4/72;ph=base.height*25.4/72;$('#crNo').textContent=pageNo;$('#crTot').textContent=pdf.numPages;st.textContent='';paint();
    $('#crPrev').disabled=pageNo<=1;$('#crNext').disabled=pageNo>=pdf.numPages;
  }catch(e){if(my===tok){st.textContent='Не удалось показать страницу. Поля можно задать числами ниже.';i18n()}}
}
async function start(f){
  if(!build())return;
  Object.keys(IDS).forEach(function(k){$('#'+IDS[k]).value='0'});pageNo=1;paint();
  var st=$('#crStatus');
  try{if(pdf&&pdf.destroy)pdf.destroy()}catch(_){}pdf=null;
  if(!window.pdfjsLib||!f||!f.file){st.textContent='Не удалось показать страницу. Поля можно задать числами ниже.';i18n();return}
  try{pdf=await window.pdfjsLib.getDocument({data:await f.file.arrayBuffer()}).promise;draw()}
  catch(e){st.textContent='Не удалось показать страницу. Поля можно задать числами ниже.';i18n()}
}
var orig=window.openTool;
if(typeof orig==='function'){window.openTool=function(f,m){var r=orig.apply(this,arguments);if(m==='crop')start(f);return r}}
})();

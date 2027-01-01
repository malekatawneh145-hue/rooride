// كان سكربت مدمج بـ index.html (انفصل لحتى نشيل unsafe-inline من الـ CSP)
(function(){
const isStep=b=>!!b.dataset.step,PULL=window.ylLang==='en'?'Swipe: ':'اسحب: ';
const all=new Map();
function make(b){
  const sw=document.createElement('div');
  sw.className='sw';
  sw.innerHTML='<div class="swk">→</div><span></span>';
  const k=sw.firstChild;
  let x0=null,dx=0;
  const max=()=>sw.clientWidth-64;
  const reset=()=>{x0=null;k.style.transition='transform .3s';k.style.transform='';};
  k.onpointerdown=e=>{x0=e.clientX;dx=0;k.style.transition='';k.setPointerCapture(e.pointerId);};
  k.onpointermove=e=>{
    if(x0===null) return;
    dx=Math.min(max(),Math.max(0,e.clientX-x0));
    k.style.transform='translateX('+dx+'px)';
  };
  k.onpointerup=()=>{
    if(x0!==null&&dx>max()*0.85&&!b.disabled) b.click();
    reset();
  };
  k.onpointercancel=reset;
  return sw;
}
function sync(){
  all.forEach((sw,b)=>{
    if(!b.isConnected||!isStep(b)){b.classList.remove('sw-hide');sw.remove();all.delete(b);}
  });
  document.querySelectorAll('button').forEach(b=>{
    if(!isStep(b)) return;
    let sw=all.get(b);
    if(!sw){sw=make(b);all.set(b,sw);}
    b.classList.add('sw-hide');
    if(b.nextSibling!==sw) b.after(sw);
    // نص المدير (txt.js) من المصدر، حتى ما يتصارعوا على نفس السطر
    const raw=PULL+b.textContent.trim(),t=window.rrTxt?rrTxt('ui.'+raw.trim(),raw):raw;
    if(sw.lastChild.textContent!==t) sw.lastChild.textContent=t;
    const d=b.style.display==='none'?'none':'flex';
    if(sw.style.display!==d) sw.style.display=d;
  });
}
const mo=new MutationObserver(()=>{sync();mo.takeRecords()});mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']});
sync();
})();

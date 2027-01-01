// شريط فوق وشريط تنقّل تحت للكابتن. شكل بس: بيقرا اللوحة الموجودة وبيكبس أزرارها، بلا نداءات ولا حساب
(function(){
const T=(a,e)=>window.ylLang==='en'?e:a;
const K=(p,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const D={sos:'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM12 8v5M12 16v.5',nav:'M3 11l18-8-8 18-2.500-7.500z'.replace('500','5'),phone:'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',chat:'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 4-6 8-6s8 2 8 6',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',wallet:'M3 7h17v13H3zM3 7l12-4v4M15 13h5',more:'M5 12h.01M12 12h.01M19 12h.01'};
const mk=(id,h)=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;document.body.appendChild(e);return e};
const top=mk('cT','<div><small></small><b></b></div><i></i><button type="button" hidden>'+K(D.sos)+'<span>طوارئ</span></button>'),nav=mk('cN',[['profile',T('حسابي','Me'),'user'],['trips',T('الرحلات','Trips'),'clock'],['',T('الرئيسية','Home'),'home'],['wallet',T('المحفظة','Wallet'),'wallet'],['more',T('المزيد','More'),'more']].map(x=>`<button type="button" data-n="${x[0]}" class="${x[0]?'':'h'}">${K(D[x[2]],24)}${x[1]}</button>`).join(''));
nav.onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.n)return;const t=document.querySelector(b.dataset.n=='more'?'#cm .fab':`#cm [data-go=${b.dataset.n}]`);if(t)t.click()};
if(window.ylLang==='en')top.querySelector('button span').textContent='SOS';const $=(s)=>document.querySelector(s),txt=(a,b)=>{const s=top.querySelector('small'),t=top.querySelector('b');if(s.textContent!==a)s.textContent=a;if(t.textContent!==b)t.textContent=b};
top.querySelector('button').onclick=()=>{const b=$('#rpanel .osos');if(b)b.click()};
function run(){const p=$('#rpanel'),r=$('#ride');if(!p||!r)return;top.classList.add('on');
 const step=p.querySelector('[data-step]'),s=step&&step.dataset.step,trip=/arrived|started|finished/.test(s||''),st=trip?'trip':s=='accept'?'offer':'idle';if(p.dataset.st!==st)p.dataset.st=st;if(r.dataset.st!==st)r.dataset.st=st;
 nav.classList.toggle('on',!trip&&!r.classList.contains('trip'));
 const sos=[...p.querySelectorAll('button')].find(b=>/طوارئ|Emergency|SOS/i.test(b.getAttribute('aria-label')||b.textContent));if(sos&&!sos.classList.contains('osos'))sos.classList.add('osos');top.querySelector('button').hidden=!sos;
 const dot=top.querySelector('i');dot.style.display=st=='idle'?'':'none';const w=p.querySelector('.rwait');const dc=w&&!w.classList.contains('off')?'':'off';if(dot.className!==dc)dot.className=dc;
 if(trip){const l=(p.querySelector('.rcard>div')||{}).textContent||'';txt(s=='arrived'?T('التوجّه إلى الزبون','Go to customer'):s=='started'?T('بانتظار الزبون','Waiting for customer'):T('الوجهة','Destination'),l.replace(/^[^:]*:\s*/,''))}
 else if(st=='offer'){const n=p.querySelectorAll('[data-step=accept]').length;txt(T('إنت متصل','You are online'),n>1?n+T(' طلبات جديدة',' new requests'):T('طلب جديد','New request'))}
 else txt(T('كابتن RooRide','RooRide captain'),(p.querySelector('.rwait b,.rgps b,.rh')||{}).textContent||T('لحظة...','One moment...'));
 p.querySelectorAll('.rprice').forEach(e=>{if(!/\d/.test(e.textContent))e.dataset.m=1});
 p.querySelectorAll('a.b,button.b').forEach(a=>{if(a.dataset.i)return;a.dataset.i=1;const g=/google/.test(a.href||'');if(g)a.classList.add('nv');if(!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',K(g?D.nav:/tel:/.test(a.href||'')?D.phone:D.chat))})}
let q=0;new MutationObserver(()=>{if(q)return;q=1;run();Promise.resolve().then(()=>{q=0})}).observe(document.body,{childList:true,subtree:true});setInterval(()=>{if(!document.hidden)run()},600);run();
})();

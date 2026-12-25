(function(){
var $=function(s,r){return(r||document).querySelector(s)},B=document.body;
var P={menu:'M4 6h16M4 12h16M4 18h16',home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',work:'M3 8h18v12H3zM9 8V5h6v3M3 13h18',star:'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z',user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 4-6 8-6s8 2 8 6z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',wallet:'M3 7h17v13H3zM3 7l12-4v4M15 13h5',more:'M5 12h.01M12 12h.01M19 12h.01',car:'M5 17H3v-5l2-6h14l2 6v5h-2M9 17h6M7 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M4 11h16',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4',dest:'M12 22s7-6.200 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12z',down:'M6 9l6 6 6-6',loc:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v3M12 19v3M2 12h3M19 12h3',nav:'M21 3L3 10.500l7.500 3L14 21z',pin:'M12 22s7-6.200 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',cash:'M2.500 6h19v12h-19zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17v.010',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8v.010',out:'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',gear:'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',left:'M15 6l-6 6 6 6',back:'M5 12h14M13 6l6 6-6 6'};
var I=function(n,s,f,c){s=s||24;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="'+(f?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n=='more'?3.2:2)+'" stroke-linecap="round" stroke-linejoin="round"'+(c?' style="color:'+c+'"':'')+'><path d="'+P[n]+'"/></svg>'};
var pin=function(c){return '<svg width="22" height="28" viewBox="0 0 28 36"><path d="M14 1C7 1 2 6 2 13c0 9 12 22 12 22s12-13 12-22C26 6 21 1 14 1z" fill="'+c+'"/><circle cx="14" cy="13" r="5" fill="#fff"/></svg>'};
var G=pin('#087443'),R=pin('#E50920');
var mk=function(id,cls,h){var e=document.createElement('section');e.id=id;e.className='nw '+cls;e.innerHTML=h;B.appendChild(e);return e};
var click=function(id){var e=document.getElementById(id);if(e)e.click()};
var from=function(){var v=($('#pickupInput')||{}).value;return !v||/^موقع/.test(v)?'موقعي الحالي':v};
var to=function(){return window.noDestination?'بدون وجهة':(($('#q')||{}).value||'الوجهة')};
var mny=function(n){return rrMoney(+n)+' <small style="display:inline;font-size:.65em">د.أ</small>'};
var ck='<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#087443"/><path d="M7.5 13.5l4 4 7.5-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var scr='',tab='',step='pay';

mk('nTop','','<div><button data-a="menu" aria-label="القائمة">'+I('menu')+'</button><button class="cty" data-a="city">'+I('dest',20,1,'#E50920')+'<span>إربد</span>'+I('down',16)+'</button><img src="icon-192.png" alt="RooRide" width="46" height="46" style="border-radius:13px;box-shadow:0 2px 10px rgba(23,23,23,.14)"></div>');

mk('nH','','<button class="loc" data-a="loc" aria-label="موقعي">'+I('loc',24,0,'#1565F5')+'</button><div class="cd"><button data-a="dest">'+I('nav',22,1,'#1565F5')+'<span class="fr">موقعي الحالي</span>'+G+'</button><button data-a="dest">'+I('search',22)+'<span>وين رايح؟</span>'+R+'</button></div><div class="t3"><button data-a="fav">'+I('star',24,1)+'المفضلة</button><button data-a="work">'+I('work',24)+'الشغل</button><button data-a="homep">'+I('home',24,1)+'البيت</button></div><button class="cta" data-a="dest">'+I('car',26)+'اطلب سيارة</button>');

mk('nBar','',[['me','حسابي','user'],['trips','الرحلات','clock'],['home','الرئيسية','home'],['wal','المحفظة','wallet'],['menu','المزيد','more']].map(function(x){return '<button data-a="t-'+x[0]+'">'+I(x[2],24,x[0]=='home')+''+x[1]+'</button>'}).join(''));

mk('nA','full','<div style="display:flex;align-items:center;gap:14px"><button data-a="gear" aria-label="الإعدادات" style="width:44px;height:44px;display:grid;place-items:center">'+I('gear')+'</button><div style="flex:1"><b class="nm" style="font-size:19px"></b><div class="ph" style="direction:ltr;text-align:start;font-weight:600;font-size:15px"></div></div><div class="av">'+I('user',44,1)+'</div></div><div class="wal">'+I('wallet',34)+'<div style="flex:1"><span style="font-size:15px;font-weight:600">رصيد المحفظة</span><b class="bal">—</b></div></div><div class="li">'
+[['trips','رحلاتي السابقة','clock'],['places','عناويني المحفوظة','pin'],['paym','طرق الدفع','cash'],['help','الدعم والمساعدة','help'],['about','عن التطبيق','info']].map(function(x){return '<button data-a="'+x[0]+'">'+I(x[2],24)+'<span>'+x[1]+'</span>'+I('left',20)+'</button>'}).join('')
+'</div><button class="out" data-a="logout" style="margin:16px 0 80px;flex:none">'+I('out',22)+'تسجيل الخروج</button>');

mk('nP','full','<div class="hd"><button data-a="undo" aria-label="رجوع">'+I('back')+'</button>تفاصيل الرحلة</div>'
+'<div class="cd" style="display:flex;align-items:center;margin-top:14px;padding:12px 14px"><div class="rt2" style="flex:1;padding:0;min-width:0"><div>'+G+'<span class="fr"></span></div><div>'+R+'<span class="to"></span></div></div></div>'
+'<div class="cd" style="text-align:center;padding:16px 18px;margin-top:14px;font-weight:700"><div style="font-size:17px;font-weight:800;color:var(--brand)">اقتصادي · 4 ركاب</div><div class="plbl" style="font-size:16px;margin-top:4px">السعر التقريبي</div><div class="pr" style="font-size:42px;font-weight:800;line-height:1.3"></div><div class="plbl" style="font-size:14px;color:var(--muted)">السعر النهائي حسب العداد</div></div>'
+'<b style="font-size:17px;margin-top:18px">طريقة الدفع</b><div class="pay">'+ck+'<span style="flex:1">كاش للكابتن</span>'+I('cash')+'</div>'
+'<div class="slot"></div><div class="slot2"></div>'
+'<div class="ms" style="text-align:center;min-height:24px;font-weight:700;font-size:14px;margin-top:8px;color:var(--brand)"></div>'
+'<button class="cta" data-a="go" style="margin-top:auto;flex:none">تأكيد الطلب</button>');

mk('nS','full','<div class="bgp"></div><div class="hd" style="position:relative">عم ندوّر على كابتن...</div>'
+'<div class="rad"><i></i><i></i><i></i></div>'
+'<div style="text-align:center;font-weight:700;font-size:16px;position:relative">بعتنا طلبك لأقرب الكباتن<div class="tm" style="font-size:22px;font-weight:800;direction:ltr"></div></div>'
+'<div class="cd rt2" style="margin-top:auto;position:relative"><div>'+G+'<span>من: <span class="fr"></span></span></div><div>'+R+'<span>إلى: <span class="to"></span></span></div></div>'
+'<button class="out" data-a="cancel" style="margin-top:14px;position:relative;flex:none">إلغاء الطلب</button>');

var pr=$('#ylPromo');if(pr)$('#nP .slot').appendChild(pr);
var ex=$('#ylEx');if(ex)$('#nP .slot2').appendChild(ex);

function set(s){if(scr===s)return;scr=s;B.dataset.scr=s;fill();setTimeout(fit,60)}
function fit(){
  if(!window.map)return;map.invalidateSize({animate:false});
  var ab=0;var e=scr=='home'?$('#nH'):null;
  if(e)ab=innerHeight-e.getBoundingClientRect().top+4;
  document.documentElement.style.setProperty('--ab',ab+'px');
}
function fill(){
  document.querySelectorAll('.fr').forEach(function(e){e.textContent=from()});
  document.querySelectorAll('.nw .to').forEach(function(e){e.textContent=to()});
  var p=window.tripPrice,nd=window.noDestination;
  document.querySelectorAll('.nw .pr').forEach(function(e){e.innerHTML=nd?'حسب العداد':p>0?'تقريباً '+mny(p):'عم نحسب السعر'});
  document.querySelectorAll('.nw .plbl').forEach(function(e){e.style.display=nd?'none':''});
  var nav=document.querySelectorAll('#nBar button');
  for(var i=0;i<nav.length;i++)nav[i].classList.toggle('on',nav[i].dataset.a==(scr=='me'?'t-me':'t-home'));
  var m=$('#msg');var ms=$('#nP .ms');if(ms)ms.textContent=m?m.textContent:'';
}

var _ylrs=window.ylRideStep;
window.ylRideStep=function(x,prev){
  window.ylRideData=x;
  if(_ylrs)_ylrs(x,prev);
};

setInterval(function(){
  var d=!!window.destLatLng||window.noDestination===true;
  if(window.activeRide===true){
    var o=window.ylRideData;
    if(o&&o.status=='pending')return set('find');
    return set('');
  }
  if(d)tab='';
  if(B.classList.contains('picking'))return set('');
  set(d?step:tab=='me'?'me':'home');
  if(scr=='pay')fill();
},200);
setInterval(function(){if(scr=='find'){var t=$('#ylDriver .yl-tm');var s=$('#nS .tm');if(t&&s)s.textContent=t.textContent||''}},500);

var act={
  menu:function(){click('mb')},
  't-menu':function(){click('mb')},
  't-home':function(){tab=''},
  't-me':function(){tab='me';me();if(window.Back)Back.push(function(){tab='';set('home');fill()})},
  't-trips':function(){click('mTrips')},
  't-wal':function(){click('mWallet')},
  trips:function(){click('mTrips')},
  places:function(){click('mPlaces')},
  fav:function(){click('mPlaces')},
  help:function(){click('mHelp')},
  about:function(){click('mAbout')},
  gear:function(){click('mSettings')},
  logout:function(){click('lo')},
  paym:function(){if(window.toast)toast('الدفع كاش للكابتن')},
  city:function(){if(window.ylPickCity)ylPickCity().then(function(c){if(c)$('.cty span').textContent=c.n})},
  loc:function(){click('fab')},
  dest:function(){if(window.openDest)openDest()},
  work:function(){if(window.ylPlaces)ylPlaces.use('work')},
  homep:function(){if(window.ylPlaces)ylPlaces.use('home')},
  undo:function(){if(window.setDest)setDest(null);window.noDestination=false;var q=$('#q');if(q)q.value=''},
  go:function(){click('go')},
  cancel:function(){click('ylCancel')}
};

document.addEventListener('click',function(e){var b=e.target.closest('.nw [data-a]');if(b&&act[b.dataset.a])act[b.dataset.a]()});

async function me(){
  try{
    var u=(await sb.auth.getUser()).data.user||{},m=u.user_metadata||{};
    $('#nA .nm').textContent=m.name||m.first_name||'زبون';
    $('#nA .ph').textContent=m.phone||u.email||'';
    var w=await sb.rpc('my_customer_wallet');
    var v=w.data&&typeof w.data=='object'?(w.data.balance!=null?w.data.balance:(w.data[0]||{}).balance):w.data;
    $('#nA .bal').innerHTML=w.error||v==null?'—':mny(v);
  }catch(e){}
}

window.nwI=I;
window.nwFit=fit;
})();

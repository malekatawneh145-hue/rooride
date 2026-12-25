(function(){
var $=function(s,r){return(r||document).querySelector(s)},B=document.body;
var P={menu:'M4 6h16M4 12h16M4 18h16',home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',work:'M3 8h18v12H3zM9 8V5h6v3M3 13h18',star:'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z',user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 4-6 8-6s8 2 8 6z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',wallet:'M3 7h17v13H3zM3 7l12-4v4M15 13h5',more:'M5 12h.01M12 12h.01M19 12h.01',car:'M5 17H3v-5l2-6h14l2 6v5h-2M9 17h6M7 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M4 11h16',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4',dest:'M12 22s7-6.200 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12z',down:'M6 9l6 6 6-6',loc:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v3M12 19v3M2 12h3M19 12h3',nav:'M21 3L3 10.500l7.500 3L14 21z',pin:'M12 22s7-6.200 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',cash:'M2.500 6h19v12h-19zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17v.010',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8v.010',out:'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',gear:'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',left:'M15 6l-6 6 6 6',back:'M5 12h14M13 6l6 6-6 6'};
var I=function(n,s,f,c){s=s||24;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="'+(f?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n=='more'?3.2:2)+'" stroke-linecap="round" stroke-linejoin="round"'+(c?' style="color:'+c+'"':'')+'><path d="'+P[n]+'"/></svg>'};
var pin=function(c){return '<svg width="22" height="28" viewBox="0 0 28 36"><path d="M14 1C7 1 2 6 2 13c0 9 12 22 12 22s12-13 12-22C26 6 21 1 14 1z" fill="'+c+'"/><circle cx="14" cy="13" r="5" fill="#fff"/></svg>'};
var G=pin('#087443'),R=pin('#E50920');
var mk=function(id,cls,h){var e=document.createElement('section');e.id=id;e.className='nw '+cls;e.innerHTML=h;B.appendChild(e);return e};
var click=function(id){var e=document.getElementById(id);if(e)e.click()};
var from=function(){var v=($('#pickupInput')||{}).value;return !v||/^موقع/.test(v)?'موقعي الحالي':v};
var mny=function(n){return rrMoney(+n)+' <small style="display:inline;font-size:.65em">د.أ</small>'};
var scr='',tab='';

mk('nTop','','<div><button data-a="menu" aria-label="القائمة">'+I('menu')+'</button><button class="cty" data-a="city">'+I('dest',20,1,'#E50920')+'<span>إربد</span>'+I('down',16)+'</button><img src="icon-192.png" alt="RooRide" width="46" height="46" style="border-radius:13px;box-shadow:0 2px 10px rgba(23,23,23,.14)"></div>');

mk('nH','','<button class="loc" data-a="loc" aria-label="موقعي">'+I('loc',24,0,'#1565F5')+'</button><div class="cd"><button data-a="dest">'+I('nav',22,1,'#1565F5')+'<span class="fr">موقعي الحالي</span>'+G+'</button><button data-a="dest">'+I('search',22)+'<span>وين رايح؟</span>'+R+'</button></div><div class="t3"><button data-a="fav">'+I('star',24,1)+'المفضلة</button><button data-a="work">'+I('work',24)+'الشغل</button><button data-a="homep">'+I('home',24,1)+'البيت</button></div><button class="cta" data-a="dest">'+I('car',26)+'اطلب سيارة</button>');

mk('nBar','',[['me','حسابي','user'],['trips','الرحلات','clock'],['home','الرئيسية','home'],['wal','المحفظة','wallet'],['menu','المزيد','more']].map(function(x){return '<button data-a="t-'+x[0]+'">'+I(x[2],24,x[0]=='home')+''+x[1]+'</button>'}).join(''));

mk('nA','full','<div style="display:flex;align-items:center;gap:14px"><button data-a="gear" aria-label="الإعدادات" style="width:44px;height:44px;display:grid;place-items:center">'+I('gear')+'</button><div style="flex:1"><b class="nm" style="font-size:19px"></b><div class="ph" style="direction:ltr;text-align:right;font-weight:600;font-size:15px"></div></div><div class="av">'+I('user',44,1)+'</div></div><div class="wal">'+I('wallet',34)+'<div style="flex:1"><span style="font-size:15px;font-weight:600">رصيد المحفظة</span><b class="bal">—</b></div></div><div class="li">'
+[['trips','رحلاتي السابقة','clock'],['places','عناويني المحفوظة','pin'],['paym','طرق الدفع','cash'],['help','الدعم والمساعدة','help'],['about','عن التطبيق','info']].map(function(x){return '<button data-a="'+x[0]+'">'+I(x[2],24)+'<span>'+x[1]+'</span>'+I('left',20)+'</button>'}).join('')
+'</div><button class="out" data-a="logout" style="margin:16px 0 80px;flex:none">'+I('out',22)+'تسجيل الخروج</button>');

function set(s){if(scr===s)return;scr=s;B.dataset.scr=s;fill();setTimeout(fit,60)}
function fit(){
  if(!window.map)return;map.invalidateSize({animate:false});
  var ab=0;var e=scr=='home'?$('#nH'):null;
  if(e)ab=innerHeight-e.getBoundingClientRect().top+4;
  document.documentElement.style.setProperty('--ab',ab+'px');
}
function fill(){
  document.querySelectorAll('#nH .fr').forEach(function(e){e.textContent=from()});
  var nav=document.querySelectorAll('#nBar button');
  for(var i=0;i<nav.length;i++)nav[i].classList.toggle('on',nav[i].dataset.a==(scr=='me'?'t-me':'t-home'));
}

setInterval(function(){
  var d=!!window.destLatLng||window.noDestination===true;
  if(window.activeRide===true)return set('');
  if(d)tab='';
  if(B.classList.contains('picking'))return set('');
  set(d?'':tab=='me'?'me':'home');
},200);

var act={
  menu:function(){click('mb')},
  't-menu':function(){click('mb')},
  't-home':function(){tab=''},
  't-me':function(){tab='me';me()},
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
  homep:function(){if(window.ylPlaces)ylPlaces.use('home')}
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

// أيقونات التطبيق (بدل الإيموجي، شكلها واحد على كل الموبايلات) ورسمات السيارة
(function(){
  var P={
    home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    map:'<path d="M9 4L3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500z"/><path d="M9 4v13.500M15 6.500V20"/>',
    meter:'<path d="M4 17a8.500 8.500 0 1 1 16 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.200"/>',
    star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    cash:'<rect x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.600"/><path d="M6 9.500v5M18 9.500v5"/>',
    ticket:'<path d="M3 9V7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a3 3 0 0 0 0 6v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a3 3 0 0 0 0-6z"/><path d="M14 6v12" stroke-dasharray="2 2.500"/>',
    note:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    signal:'<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4"/>',
    check:'<path d="M20 6L9 17l-5-5"/>',
    x:'<path d="M18 6L6 18M6 6l12 12"/>',
    car:'<path d="M7 17h0M17 17h0M5 11l1.500-4.500A2 2 0 0 1 8.400 5h7.200a2 2 0 0 1 1.900 1.500L19 11M3 11h18v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    gift:'<rect x="3" y="10" width="18" height="11" rx="1"/><path d="M12 6v15M3 14h18"/><path d="M7.500 6C6 6 5 5 5 3.500S6 2 7.500 2C9 2 12 6 12 6 12 6 15 2 16.500 2S19 2 19 3.500 18 6 16.500 6"/>',
    pin:'<path d="M12 2C8.100 2 5 5.100 5 9c0 5.200 7 13 7 13s7-7.800 7-13c0-3.900-3.100-7-7-7z"/><circle cx="12" cy="9" r="2.500"/>',
    edit:'<path d="M17 3l4 4L7 21H3v-4z"/>'
  };
  for(var k in P)P[k]=P[k].replace(/(\.\d)00/g,'$1');
  window.ylIco=function(n,s){s=s||22;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[n]+'</svg>'};
  // سيارة من الجنب (كرت السعر وانتظار الكابتن)
  window.ylCarSide=function(w,c){return '<svg width="'+w+'" height="'+Math.round(w*.54)+'" viewBox="0 0 48 26" aria-hidden="true"><path d="M3 19v-4c0-1.900 1.100-3.100 3-3.500l5.200-1.100L16.500 5c1.100-1.100 2.500-1.700 4-1.700h9c1.700 0 3.200.7 4.300 2l4.200 5 4.300.9c1.700.4 2.700 1.700 2.700 3.400V19c0 1-.8 1.800-1.800 1.800H4.800C3.800 20.800 3 20 3 19z" fill="'+(c||'currentColor')+'"/><path d="M14.300 10.200l3.800-3.700c.6-.6 1.400-.9 2.200-.9H23.500v4.600zM25.500 5.600h4.200c1 0 1.900.4 2.500 1.200l2.800 3.400h-9.500z" fill="#E6E6E2"/><g fill="#1B1C1B" stroke="#fff" stroke-width="1.500"><circle cx="13" cy="20.500" r="4"/><circle cx="36" cy="20.500" r="4"/></g></svg>'.replace(/(\.\d)00/g,'$1')};
  // سيارة الكابتن من فوق: نفس رسمة تطبيق الكابتن
  window.ylCarTop='<div class="yl-ct" style="width:64px;height:64px;display:grid;place-items:center"><svg width="34" height="66" viewBox="0 0 34 66" style="transition:transform .6s;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))"><path d="M17 2c8 0 12 3 13 10 1 8 1 34 0 43-1 6-5 9-13 9s-12-3-13-9C3 46 3 20 4 12 5 5 9 2 17 2z" fill="#fff" stroke="#b4b9ba"/><path d="M6 22c3-5 19-5 22 0l-2.5 8h-17z" fill="#2a3134"/><path d="M8 50h18l2 6c-4 3-18 3-22 0z" fill="#2a3134"/><rect x="8.5" y="31" width="17" height="18" rx="3" fill="#eceeee"/><path d="M5 26v24M29 26v24" stroke="#2a3134" stroke-width="2"/><path d="M6 7l5-2M28 7l-5-2" stroke="#f0c95a" stroke-width="2.2" stroke-linecap="round"/><path d="M6 61l5 1M28 61l-5 1" stroke="#CE1126" stroke-width="2.2" stroke-linecap="round"/></svg></div>';
  // بيلفّ السيارة لجهة المشي (من آخر مكان للمكان الجديد). الحركة الصغيرة رجفة GPS، منتجاهلها
  // السيارة عالشارع: وجهها مع الشارع نفسه من a لـ b
  window.ylCarHead=function(marker,a,b,to){
    var el=marker.getElement&&marker.getElement(),s=el&&el.querySelector('.yl-ct svg'),dy=(b[0]-a[0])*111320,dx=(b[1]-a[1])*111320*Math.cos(b[0]*Math.PI/180);
    if(!s||Math.hypot(dx,dy)<.5)return;
    var h=Math.atan2(dx,dy)*180/Math.PI,d=marker._dir==null?999:((h-marker._dir)%360+540)%360-180;marker._from=to;
    if(Math.abs(d)<6)return;marker._dir=marker._dir==null?h:marker._dir+d;
    s.style.transform='rotate('+Math.round(marker._dir)+'deg)';
  };
  window.ylCarTurn=function(marker,to){
    var el=marker.getElement&&marker.getElement(),s=el&&el.querySelector('.yl-ct svg');if(!s)return;
    var f=marker._from||(marker._from=to),dy=(to[0]-f[0])*111320,dx=(to[1]-f[1])*111320*Math.cos(to[0]*Math.PI/180);
    if(Math.hypot(dx,dy)<12)return;
    var h=Math.atan2(dx,dy)*180/Math.PI;marker._from=to;
    marker._dir=marker._dir==null?h:marker._dir+((h-marker._dir)%360+540)%360-180;
    s.style.transform='rotate('+Math.round(marker._dir)+'deg)';
  };
})();

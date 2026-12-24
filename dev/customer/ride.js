(function(){
window.FARE=null;var FARE=null; 
 // الوقت المتوقع جوا المدينة: 20 كم/س لأول 6 كم، وبعدها 40. وإذا سيرفر الطرق بيحكي أطول (مع 30% زحمة) مناخذه
 window.rrMins=function(km,min){return Math.max(Math.min(km,6)*3+Math.max(0,km-6)*1.5,(min||0)*1.3)};
 window.rrTimeFare=function(km,min){return window.FARE&&FARE.mode==='all'&&FARE.wmin>0?Math.max(0,Math.round(rrMins(km,min))-(+FARE.wait_free_minutes||0))*FARE.wmin:0};
 function calcFare(km,min){if(!FARE)return null;var x=FARE.opening_fee+Math.max(0,km-FARE.free_km)*FARE.per_km+rrTimeFare(km,min);return rr2(Math.max(x,FARE.min_fare));} 
 // أسعار اللوحة: محاولة ورا محاولة لحد ما توصل، وبعدها تحديث كل 5 دقايق. أي تغيير بيعيد حساب السعر
 var fareSig='';
 function gotFare(d){var g=JSON.stringify(d);if(g===fareSig)return;fareSig=g;window.FARE=FARE=d;last='';if(!line&&window.updatePriceUI)updatePriceUI()}
 (function load(n){
  var done=false,next=function(ok){if(done)return;done=true;clearTimeout(tm);setTimeout(function(){load(ok?0:n+1)},ok?60000:Math.min(1500*(n+1),10000))},tm=setTimeout(function(){next(false)},8000);
  if(typeof sb==='undefined')return next(false);
  // أسعار هلأ (نهار أو ليل) من السيرفر. إذا القاعدة لسا قديمة: إعدادات اللوحة
  sb.rpc('fare_now').then(function(r){var d=r.data;if(r.error&&/fare_now|PGRST202|42883/.test((r.error.code||'')+(r.error.message||'')))return {old:1};if(r.error||!d||d.open==null)return {};return {data:{opening_fee:+d.open,min_fare:+d.min,free_km:+d.free,per_km:+d.km,wmin:+d.wmin||0,wait_free_minutes:+d.wfree||0,mode:d.mode,night:!!d.night}}}).then(function(r){return r.old?sb.from('fare_settings').select('*').eq('id',1).maybeSingle():r}).then(function(r){var d=r.data;if(d&&d.per_km!=null&&d.opening_fee!=null&&d.min_fare!=null)gotFare(d),next(true);else next(false)},function(){next(false)});
 })(0);
 // تحت السعر: نوع التعرفة، والوقوف
 var offer=null;(function of(){if(typeof sb==='undefined')return;sb.rpc('my_offer').then(function(r){if(!r.error)offer=r.data;setTimeout(of,60000)},function(){setTimeout(of,60000)})})();
 window.rrTariff=function(){var sm=document.querySelector(".yl-pay small");if(sm&&FARE&&FARE.mode==="all"&&FARE.wmin>0){var nt=window.ylT?ylT("السعر تقريبي، والنهائي حسب المسافة والوقت"):"السعر تقريبي، والنهائي حسب المسافة والوقت";if(sm.textContent!==nt)sm.textContent=nt}var e=document.getElementById("rrTf");if(!e||!FARE)return;var t=[];if(FARE.night)t.push("🌙 تعرفة ليلية");var fv=parseFloat((document.getElementById("ylFareVal")||{}).textContent);if(offer&&!window.promoCode&&+offer.balance>=+offer.disc&&(window.noDestination===true||fv>+offer.over))t.push("🎁 خصم "+rrMoney(+offer.disc)+" من هديتك");if(FARE.wmin>0)t.push(FARE.mode==="wait"?"دقيقة الوقوف بـ "+FARE.wmin+"، وبتنحسب لحالها إذا وقفت السيارة":"السعر فيه الوقت المتوقع، وبيتغيّر إذا المشوار طوّل أو قصّر");e.textContent=t.join(" · ");e.style.display=t.length?"block":"none"};
 setInterval(function(){window.rrTariff()},1500);
 window.rrFareReady=function(ms){return new Promise(function(ok){var t=Date.now();(function w(){if(window.FARE)return ok(true);if(Date.now()-t>ms)return ok(false);setTimeout(w,200)})()})};
 var info=document.createElement('div');
 info.id='ylInfo';
 var m=document.getElementById('msg');m.parentNode.insertBefore(info,m.nextSibling);
 var last='',line=null;
 setInterval(function(){
  var a=window.pickupLatLng,b=window.destLatLng;if(!a||!b){if(line){map.removeLayer(line);line=null}if(last){last="";info.textContent=""}return;}
  var key=String(a)+'|'+String(b);if(key===last)return;last=key;
  if(line){map.removeLayer(line);line=null}
  info.textContent='جاري حساب السعر...';
  var p=function(x){return Array.isArray(x)?[x[1],x[0]]:[x.lng,x.lat]};
  // طريق من سيرفر الخرائط (مع مهلة 7 ثواني). إذا ما ردّ: تقدير من المسافة المباشرة ×1.3، والسعر بيضل شغّال
  var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},7000);
  fetch('https://router.project-osrm.org/route/v1/driving/'+p(a)+';'+p(b)+'?overview=full&geometries=geojson',ctl?{signal:ctl.signal}:{}).then(function(r){return r.json()}).then(function(d){
   clearTimeout(tm);if(key!==last)return;
   var r=d&&d.routes&&d.routes[0];if(!r)throw new Error('no route');
   show(r.distance/1000,r.duration/60,L.geoJSON(r.geometry,{style:{color:'#CE1126',weight:5}}),false);
  }).catch(function(){
   clearTimeout(tm);if(key!==last)return;
   var A=Array.isArray(a)?a:[a.lat,a.lng],B=Array.isArray(b)?b:[b.lat,b.lng];
   var km=map.distance(A,B)/1000*1.3;
   show(km,km/25*60+3,L.polyline([A,B],{color:'#CE1126',weight:4,dashArray:'8 8'}),true);
  });
  function show(km,min,ln,approx){
   var rm=approx?0:min,fare=calcFare(km,rm);if(window.FARE&&FARE.mode==='all'&&FARE.wmin>0)min=rrMins(km,rm);window.routeFare={key:key,price:fare};window.tripPrice=fare;window.tripKey=key;var fv=document.getElementById('ylFareVal');if(fv&&window.noDestination!==true)fv.textContent=fare>0?rrMoney(fare):'عم نحسب السعر';
   line=ln.addTo(map);
   // الطريق كله فوق اللوحة، مش تحتها
   document.body.classList.add('has-dest');var sh=document.getElementById('sheet').offsetHeight||380,top=document.getElementById('top').offsetHeight||56;
   map.fitBounds(line.getBounds(),{paddingTopLeft:[44,top+56],paddingBottomRight:[44,Math.min(sh+18,innerHeight-top-190)],maxZoom:16});
   info.textContent=(approx?'حوالي ':'')+km.toFixed(1)+' كم · '+(window.fmtMin?fmtMin(min):Math.round(min)+' دقيقة');var eta=document.getElementById('ylEta');if(eta)eta.textContent='سيارة لـ 4 ركاب · '+(window.fmtMin?fmtMin(min,1):Math.round(min)+' د');
  }
 },1000);
})();

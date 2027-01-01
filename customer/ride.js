(function(){
window.FARE=null;var FARE=null; function estMin(km){km=Math.max(km,0);return Math.min(km,6)*3+Math.max(0,km-6)*1.5;} function calcFare(km,min){if(!FARE)return null;var x=FARE.opening_fee+Math.max(0,km-FARE.free_km)*FARE.per_km;if(FARE.time_mode==='all'&&FARE.wait_per_minute>0){var m=Math.round(Math.max(estMin(km),min!=null?min*1.3:0));x+=m*FARE.wait_per_minute;}return rr2(Math.max(x,FARE.min_fare));} 
 // أسعار اللوحة: محاولة ورا محاولة لحد ما توصل، وبعدها تحديث كل 5 دقايق. أي تغيير بيعيد حساب السعر
 var fareSig='';
 function gotFare(d){var g=JSON.stringify(d);if(g===fareSig)return;fareSig=g;window.FARE=FARE=d;last='';if(!line&&window.updatePriceUI)updatePriceUI()}
 (function load(n){
  var done=false,next=function(ok){if(done)return;done=true;clearTimeout(tm);setTimeout(function(){load(ok?0:n+1)},ok?300000:Math.min(1500*(n+1),10000))},tm=setTimeout(function(){next(false)},8000);
  if(typeof sb==='undefined')return next(false);
  function fallFS(){sb.from('fare_settings').select('*').eq('id',1).maybeSingle().then(function(r){var d=r.data;if(d&&d.per_km!=null&&d.opening_fee!=null&&d.min_fare!=null)gotFare(d),next(true);else next(false)},function(){next(false)});}
  try{sb.rpc('fare_now').then(function(r2){if(r2.data&&r2.data.km!=null&&!r2.error){var d2=r2.data;gotFare({opening_fee:+d2.open,min_fare:+d2.min,free_km:+d2.free,per_km:+d2.km,wait_free_minutes:+d2.wfree,wait_per_minute:+d2.wmin,time_mode:d2.mode,night_on:!!d2.night});next(true)}else{fallFS()}},function(){fallFS()});}catch(e){fallFS()}
 })(0);
 window.rrFareReady=function(ms){return new Promise(function(ok){var t=Date.now();(function w(){if(window.FARE)return ok(true);if(Date.now()-t>ms)return ok(false);setTimeout(w,200)})()})};
 window.rrRouteReady=function(ms){return new Promise(function(ok){var t=Date.now();(function w(){if(window.routeFareNow&&window.routeFareNow()!=null)return ok(true);if(Date.now()-t>ms)return ok(false);setTimeout(w,300)})()})};
 var info=document.createElement('div');
 info.id='ylInfo';
 var m=document.getElementById('msg');m.parentNode.insertBefore(info,m.nextSibling);
 var last='',line=null;
 window.rrRouteClear=function(){if(line){map.removeLayer(line);line=null}last='';info.textContent=''};
 setInterval(function(){
  var a=window.pickupLatLng,b=window.destLatLng;if(!a||!b||window.activeRide){if(line){map.removeLayer(line);line=null}if(last){last="";info.textContent=""}return;}
  var key=String(a)+'|'+String(b);if(key===last)return;last=key;
  if(line){map.removeLayer(line);line=null}
  info.textContent='جاري حساب السعر...';
  var p=function(x){return Array.isArray(x)?[x[1],x[0]]:[x.lng,x.lat]};
  // طريق من سيرفر الخرائط (مع مهلة 7 ثواني). إذا ما ردّ: تقدير من المسافة المباشرة ×1.3، والسعر بيضل شغّال
  var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},7000);
  fetch('https://router.project-osrm.org/route/v1/driving/'+p(a)+';'+p(b)+'?overview=full&geometries=geojson',ctl?{signal:ctl.signal}:{}).then(function(r){return r.json()}).then(function(d){
   clearTimeout(tm);if(key!==last)return;
   var r=d&&d.routes&&d.routes[0];if(!r)throw new Error('no route');
   show(r.distance/1000,r.duration/60,L.geoJSON(r.geometry,{style:{color:'#1565F5',weight:6}}),false);
  }).catch(function(){
   clearTimeout(tm);if(key!==last)return;
   var A=Array.isArray(a)?a:[a.lat,a.lng],B=Array.isArray(b)?b:[b.lat,b.lng];
   var km=map.distance(A,B)/1000*1.3;
   show(km,km/25*60+3,L.polyline([A,B],{color:'#1565F5',weight:5,dashArray:'8 8'}),true);
  });
  function show(km,min,ln,approx){
   var fare=calcFare(km,approx?null:min);window.routeFare={key:key,price:fare};window.tripPrice=fare;window.tripKey=key;var fv=document.getElementById('ylFareVal');if(fv&&window.noDestination!==true)fv.textContent=fare>0?rrMoney(fare)+(window.ylLang==='en'?' JOD':' دينار'):'عم نحسب السعر';
   line=ln.addTo(map);
   // الطريق كله فوق اللوحة، مش تحتها
   document.body.classList.add('has-dest');var sh=document.getElementById('sheet').offsetHeight||380,top=document.getElementById('top').offsetHeight||56;
   if(!document.body.classList.contains('picking'))map.fitBounds(line.getBounds(),{paddingTopLeft:[44,top+56],paddingBottomRight:[44,Math.min(sh+40,innerHeight-top-130)],maxZoom:16});
   info.textContent=(approx?'حوالي ':'')+km.toFixed(1)+' كم · '+(window.fmtMin?fmtMin(min):Math.round(min)+' دقيقة');var eta=document.getElementById('ylEta');if(eta)eta.textContent='سيارة لـ 4 ركاب';
  }
 },1000);
})();

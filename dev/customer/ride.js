(function(){
var FARE={opening_fee:0.5,min_fare:1,free_km:1,per_km:0.3}; function calcFare(km){var x=FARE.opening_fee+Math.max(0,km-FARE.free_km)*FARE.per_km;return rr2(Math.max(x,FARE.min_fare));} if(typeof sb!=="undefined"){sb.from("fare_settings").select("*").eq("id",1).single().then(function(r){if(r.data&&!FARE.now)window.FARE=FARE=r.data;});}
 (function now(){if(typeof sb==="undefined")return;sb.rpc("fare_now").then(function(r){var d=r.data;if(r.error||!d||d.open==null)return;var was=FARE.night;window.FARE=FARE={now:1,opening_fee:+d.open,min_fare:+d.min,free_km:+d.free,per_km:+d.km,wmin:+d.wmin||0,mode:d.mode,night:!!d.night};if(was!==FARE.night)last="";rrTariff();setTimeout(now,60000)},function(){})})();
 // تحت السعر: نوع التعرفة، والوقوف
 window.rrTariff=function(){var e=document.getElementById("rrTf");if(!e||!FARE.now)return;var t=[];if(FARE.night)t.push("🌙 تعرفة ليلية");if(FARE.wmin>0)t.push(FARE.mode==="wait"?"الانتظار بينحسب لحاله إذا وقفت السيارة":"وقت المشوار بينحسب مع الأجرة");e.textContent=t.join(" · ");e.style.display=t.length?"block":"none"};
 setInterval(function(){window.rrTariff()},1500);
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
   var fare=calcFare(km);window.routeFare={key:key,price:fare};window.tripPrice=fare;window.tripKey=key;var fv=document.getElementById('ylFareVal');if(fv&&window.noDestination!==true)fv.textContent=rrMoney(fare);
   line=ln.addTo(map);
   // الطريق كله فوق اللوحة، مش تحتها
   document.body.classList.add('has-dest');var sh=document.getElementById('sheet').offsetHeight||380,top=document.getElementById('top').offsetHeight||56;
   map.fitBounds(line.getBounds(),{paddingTopLeft:[44,top+56],paddingBottomRight:[44,Math.min(sh+18,innerHeight-top-190)],maxZoom:16});
   info.textContent=(approx?'حوالي ':'')+km.toFixed(1)+' كم · '+(window.fmtMin?fmtMin(min):Math.round(min)+' دقيقة');var eta=document.getElementById('ylEta');if(eta)eta.textContent='سيارة لـ 4 ركاب · '+(window.fmtMin?fmtMin(min,1):Math.round(min)+' د');
  }
 },1000);
})();

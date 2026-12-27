// الخريطة: خرائط حديثة (WebGL) إذا الموبايل بيدعمها، وغير هيك خريطة صور عادية (للموبايلات القديمة)
// أول ما تفتح بتبيّن الأردن كاملة، ولما نلاقي موقع الزبون بتقرّب لعنده
var map=L.map('map',{zoomSnap:0.25}).fitBounds([[32.46,35.76],[32.64,36.03]]);
map.attributionControl.setPrefix(false);
(function(){
 var gl=false;try{var c=document.createElement('canvas');gl=!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')||c.getContext('experimental-webgl')));}catch(e){}
 if(gl&&window.maplibregl&&L.maplibreGL){
  try{maplibregl.setRTLTextPlugin(new URL('vendor/mapbox-gl-rtl-text.min.js',location.href).href,null,true);}catch(e){}
  var lay=L.maplibreGL({style:'https://tiles.openfreemap.org/styles/bright',attribution:'© OpenStreetMap'}).addTo(map);
  if(window.calmMap)calmMap(lay.getMaplibreMap());
 }else{
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  document.documentElement.classList.add('yl-raster');
 }
})();

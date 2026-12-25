// خريطة أهدى: بدون محلات وأيقونات، أسماء الشوارع الرئيسية بس، والأسماء بلغة التطبيق بس
window.calmMap=function(gl){
 if(!gl)return;
 var HIDE=/^(poi_|highway-name-path|highway-name-minor|road_oneway|highway-shield|road_shield|airport)/;
 var en=(window.ylLang==='en');
 var name=en?['coalesce',['get','name:en'],['get','name:latin'],['get','name']]:['coalesce',['get','name:ar'],['get','name']];
 function apply(){
  var st=gl.getStyle();if(!st||!st.layers)return;
  st.layers.forEach(function(l){
   try{
    var p=function(k,v){gl.setPaintProperty(l.id,k,v)};if(l.type==='background')p('background-color','#ECEDEF');if(l.type==='fill'&&/building/.test(l.id))p('fill-color','#E2E4E7');if(l.type==='fill'&&/park|wood|grass|green|cemetery/.test(l.id))p('fill-color','#CBE8C4');if(l.type==='fill'&&/residential|school|hospital|industrial|commercial|suburb/.test(l.id))p('fill-color','#ECEDEF');if(l.type==='line'&&/^(highway|road|bridge|tunnel)/.test(l.id))p('line-color',/casing/.test(l.id)?'#D3D6DB':'#FFFFFF');
    if(HIDE.test(l.id)){gl.setLayoutProperty(l.id,'visibility','none');return;}
    var f=l.layout&&l.layout['text-field'];
    if(f&&JSON.stringify(f).indexOf('name')>-1)gl.setLayoutProperty(l.id,'text-field',name);
   }catch(e){}
  });
 }
 if(gl.isStyleLoaded&&gl.isStyleLoaded())apply();else gl.once('styledata',apply);
};

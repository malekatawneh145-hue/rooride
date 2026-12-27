(function(){
 var btn=document.getElementById('go');
 if(!btn)return;
 function say(t){document.getElementById('msg').textContent=t}
 function ll(x){return Array.isArray(x)?{lat:+x[0],lng:+x[1]}:{lat:+x.lat,lng:+x.lng}}
 // نافذة بتطلب رقم الموبايل إذا الحساب ما فيه رقم (الكابتن بحاجته ليتواصل مع الزبون)
 function askPhone(){return new Promise(function(ok){
  var w=document.createElement('div');
  w.style.cssText='position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif';
  w.innerHTML='<div style="background:#fff;border-radius:18px;padding:20px;width:88%;max-width:360px;text-align:center"><b style="font-size:17px">رقم موبايلك</b><p style="color:#666;font-size:14px;margin:8px 0 12px">الكابتن رح يحتاجه ليتواصل معك</p><input type="tel" placeholder="07XXXXXXXX" style="width:100%;box-sizing:border-box;padding:14px;border:1px solid #ccc;border-radius:12px;font-size:17px;text-align:center;direction:ltr"><div class="e" style="color:#c00;min-height:20px;font-size:14px;margin:6px 0"></div><button class="s" style="width:100%;padding:14px;border:0;border-radius:12px;background:#E50920;color:#fff;font:700 16px Cairo,sans-serif">حفظ</button><button class="c" style="width:100%;padding:10px;border:0;background:none;color:#666;font:600 14px Cairo,sans-serif;margin-top:6px">إلغاء</button></div>';
  document.body.appendChild(w);
  if(window.Back)Back.push('askPh',function(){w.remove();ok(null)});
  var i=w.querySelector('input');setTimeout(function(){i.focus()},50);
  w.querySelector('.c').onclick=function(){w.remove();window.Back&&Back.pop('askPh');ok(null)};
  w.querySelector('.s').onclick=function(){var p=normJoPhone(i.value);if(!p){w.querySelector('.e').textContent='اكتب رقم أردني صحيح مثل 0791234567';return}w.remove();window.Back&&Back.pop('askPh');ok(p)};
 })}
 function here(){return new Promise(function(ok){navigator.geolocation.getCurrentPosition(function(p){ok({ll:[p.coords.latitude,p.coords.longitude],acc:Math.round(p.coords.accuracy||0)})},function(){ok(null)},{enableHighAccuracy:true,timeout:8000})})}
 // مهلة لكل طلب للسيرفر: النت الضعيف ما بيعلّق الزر للأبد
 function T(pr,ms){return Promise.race([pr,new Promise(function(_,no){setTimeout(function(){no(new Error('timeout'))},ms||15000)})])}
 // سطر الزبون بقاعدة البيانات: بينعمل أول مرة بيحتاجه (أول طلب أو كود دعوة). بيرجّع null إذا ما كتب رقم موبايل
 async function myCustomer(u,busy){
  var m=u.user_metadata||{};
  var name=m.name||((m.first_name||'')+' '+(m.last_name||'')).trim()||'زبون';
  var phone=normJoPhone(m.phone);
  if(!phone){
   if(busy)busy(false);
   phone=await askPhone();
   if(!phone)return null;
   if(busy)busy(true);
   sb.auth.updateUser({data:{phone:phone,name:name}});
  }
  var r=await T(sb.from('customers').select('id,name,phone').eq('auth_id',u.id).limit(1));
  if(r.error)throw r.error;
  var c=r.data[0];
  if(!c){
   var n=await T(sb.from('customers').insert({auth_id:u.id,name:name,phone:phone}).select('id').single());
   if(n.error)throw n.error;
   c=n.data;
  }else if(c.phone!==phone||c.name!==name){
   // الحسابات القديمة كانت تنحفظ باسم "زبون" والإيميل بدل الرقم
   await sb.from('customers').update({name:name,phone:phone}).eq('id',c.id);
  }
  return c;
 }
 // بدون نت getUser بترجّع فاضي، فما منقول "سجّل دخول"
 async function who(){var g=await T(sb.auth.getUser());if(!g.data.user&&g.error&&/fetch|network|load failed|retryable/i.test((g.error.name||'')+' '+(g.error.message||'')))throw new Error('network');return g.data.user}
 // كود الدعوة: بيرجّع {code} (كود خصم الترحيب) أو {error:'نص للزبون', invalid:true إذا الكود مش كود دعوة}
 window.ylUseInvite=async function(code){
  try{
   var u=await who();
   if(!u)return {error:'سجّل دخول أول'};
   if(!(await myCustomer(u)))return {error:'لازم رقم موبايلك لنفعّل الكود'};
   var r=await T(sb.rpc('use_invite',{p_code:code}));
   if(!r.error&&r.data)return {code:r.data};
   var m=r.error?r.error.message||'':'invite_invalid';
   return {invalid:/invalid/.test(m),error:/invalid/.test(m)?'الكود مش صحيح':/too_many/.test(m)?'جرّبت أكواد كتير، استنى ساعة وجرّب':/own/.test(m)?'هاد كودك إنت':/used/.test(m)?'استعملت كود دعوة من قبل':/not_new/.test(m)?'الكود بس للحسابات الجديدة':/limit/.test(m)?'هالكود استعمل كثير اليوم، جرّب بكرا':'ما زبط، جرّب كمان مرة'};
  }catch(e){return {error:/timeout|fetch|network|load failed/i.test(e.message||'')?'ما في نت. شغّل النت وجرّب كمان مرة':'ما زبط، جرّب كمان مرة'}}
 };
 btn.onclick=async function(){
  if(btn.disabled)return;
  if(navigator.onLine===false)return say('ما في نت. شغّل النت واطلب كمان مرة');
  btn.disabled=true; // من أول كبسة (حتى وقت تحديد الموقع)
  if(window.ylAskNotify)ylAskNotify();
  var nod=window.noDestination===true,b=window.destLatLng;
  var a=window.pickupLatLng;
  if(a&&window._pickGps&&Date.now()-window._pickGps.at>120000){var fresh=await here();if(fresh&&window.pickupLatLng===a){a=fresh.ll;window.setPick(a);window._pickGps={at:Date.now(),acc:fresh.acc};var pe=document.getElementById('pickupInput');if(pe)pe.value='موقعي الحالي';}}
  a=window.pickupLatLng||a;
  if(!a){var h=await here();if(h){a=h.ll;window._pickGps={at:Date.now(),acc:h.acc};}}
  if(!a){btn.disabled=false;return say('حدد موقعك أول')}
  if(!nod&&!b){btn.disabled=false;return say('حدد وجهتك أو اختار بدون وجهة')}
  var q0=document.getElementById('q'),p0=q0&&[].slice.call(q0.parentNode.querySelectorAll('input')).find(function(i){return i!==q0});
  if(window.confirmPickup&&!(await confirmPickup((p0&&p0.value)||'موقعك الحالي'))){btn.disabled=false;return}
  // السعر لازم يكون من أسعار اللوحة قبل ما ينبعت الطلب
  if(!nod&&!(window.FARE&&window.tripPrice>0)){say('عم نحسب السعر...');if(await rrFareReady(12000)){if(!window.tripPrice&&window.rrRouteReady){var got=await rrRouteReady(6000);if(!got&&window.applyTierAndFare){applyTierAndFare(window.selectedTier||'economy');var fv2=document.getElementById('ylFareVal');if(fv2&&window.tripPrice>0)fv2.textContent='تقريباً '+rrMoney(window.tripPrice)+(window.ylLang==='en'?' JOD':' دينار')}}}if(!nod&&!(window.FARE&&window.tripPrice>0)){btn.disabled=false;return say('ما وصلنا السعر. تأكد من النت واطلب كمان مرة')}}
  say('عم نبعت الطلب...');
  try{
   var q=document.getElementById('q');
   var p=[].slice.call(q.parentNode.querySelectorAll('input')).find(function(i){return i!==q});
   var from=ll(a),to=nod?{lat:null,lng:null}:ll(b);
   // أسماء الأماكن بتنجاب بنفس الوقت مع بيانات الزبون (كانوا ورا بعض، لحد 5 ثواني زيادة)
   var nm=function(v,x,d){return window.realPlaceName?T(realPlaceName(v,x.lat,x.lng),6000).catch(function(){return v||d}):Promise.resolve(v||d)};
   var names=Promise.all([nm(p&&p.value,from,'موقعي الحالي'),nod?'بدون وجهة':nm(q.value,to,'مكان ع الخريطة')]);
   var u=await who();
   if(!u)throw new Error('سجل دخول أول');
   var c=await myCustomer(u,function(on){btn.disabled=on;say(on?'عم نبعت الطلب...':'')});
   if(!c)return say('لازم رقم موبايل لتطلب سيارة');
   names=await names;var pname=names[0],dname=names[1];
   var o=await T(sb.from('orders').insert({customer_id:c.id,
    pickup_name:pname,pickup_lat:from.lat,pickup_lng:from.lng,
    dest_name:dname,dest_lat:to.lat,dest_lng:to.lng,
    price:nod?null:window.tripPrice,promo_code:window.promoCode||null,
    passengers:(window.orderExtras||{}).passengers||1,bags:(window.orderExtras||{}).bags||0,
    note:(window.orderExtras||{}).note||null,rider_name:(window.orderExtras||{}).rider_name||null,rider_phone:(window.orderExtras||{}).rider_phone||null}),20000);
   if(o.error)throw o.error;
   say('');if(window.clearPromo)clearPromo();if(window.resetOrderExtras)resetOrderExtras();if(window.ylPing)ylPing('orders');if(window.ylTick)ylTick();
  }catch(e){btn.disabled=false;var em=e.message||'';
   // غلط نت: يمكن الطلب وصل فعلاً. منشيّك قبل ما نقول "ما زبط"
   if(/timeout|fetch|network|load failed/i.test(em)&&window.ylTick){say('عم نتأكد إذا وصل طلبك...');try{await T(Promise.resolve(ylTick()),10000)}catch(x){}if(window.activeRide){say('');return}}
   if(em.indexOf('active_order')>-1&&window.ylTick)ylTick(); // بيبيّن طلبه الشغّال
   if(/customers_phone_key/.test(em)){say('');if(window.ylSheet){var ds=ylSheet('الرقم مسجّل'),dc=ds.c;dc.innerHTML='<p style="font-size:16px;margin:0 0 12px">هالرقم مسجّل بحساب ثاني.<br><span style="font-size:14px;color:#888">إذا الرقم إلك، احكي مع خدمة العملاء</span></p><button class="sec" type="button">أدخل رقم ثاني</button>';dc.querySelector('.sec').onclick=function(){ds.close();askPhone().then(function(ph){if(!ph)return;sb.auth.updateUser({data:{phone:ph}}).then(function(r){if(r.error){say(r.error.message||'ما زبط، جرّب كمان مرة');return}say('اطلب كمان مرة')})})}}else say('هالرقم مسجّل بحساب ثاني')}
   else say((window.promoErr&&promoErr(em))||(em.indexOf('too_many_orders')>-1?'طلبت كتير بآخر ساعة، جرّب بعد شوي':em.indexOf('driver_on_trip')>-1?'إنت بنص رحلة ككابتن، خلّصها وبعدين اطلب':em.indexOf('active_order')>-1?'عندك طلب شغّال، استنى لينتهي أو ألغيه':em.indexOf('customer_blocked')>-1?'حسابك موقوف، تواصل مع خدمة العملاء':(window.ylErr?ylErr(e):'صار خطأ، جرّب كمان مرة')))}
 };
})();

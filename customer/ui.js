(function(){
  var $=function(i){return document.getElementById(i);};
  var saved={};try{saved=JSON.parse(localStorage.getItem('rr_saved')||'{}')}catch(e){}

  window.createPickupIcon=function(){
    return L.divIcon({
      className:'',
      iconSize:[28,38],
      iconAnchor:[14,38],
      html:'<svg width="28" height="38" viewBox="0 0 28 38" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="#171717" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>'
    });
  };

  window.createDestIcon=function(){
    return L.divIcon({
      className:'',
      iconSize:[28,38],
      iconAnchor:[14,38],
      html:'<svg width="28" height="38" viewBox="0 0 28 38" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="#E50920" stroke="#fff" stroke-width="2"/><path d="M11 8v11M11 8h7l-1.5 3L18 14h-7" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>'
    });
  };

  var dest=null,me=null,meAcc=null,pending=null;
  window.setDest=function(ll){
    if(!ll){
      if(dest&&window.map){window.map.removeLayer(dest);dest=null;}
      window.destLatLng=null;if(typeof window.resetTierToFirst==='function'){window.resetTierToFirst();}else{updatePriceUI();}
      return;
    }
    var lat=ll.lat!==undefined?ll.lat:ll[0];
    var lng=ll.lng!==undefined?ll.lng:ll[1];
    if(dest)dest.setLatLng([lat,lng]);
    else dest=L.marker([lat,lng],{draggable:false,title:'الوجهة',icon:window.createDestIcon()}).addTo(window.map);
    dest.off('dragend').on('dragend',function(){
      var p=dest.getLatLng();
      window.destLatLng=[p.lat,p.lng];
      window.fillPlaceName([$('q'),$('dq')],p.lat,p.lng);
      updatePriceUI();
    });
    window._ylDestM=dest; // للتحكم من وضع التعديل
    dest.off('click').on('click',function(){ if(!window.ylEditMode.active&&!window.activeRide) window.ylStartEdit('dest'); });
    window.destLatLng=[lat,lng];
    if($('msg'))$('msg').textContent='';
    updatePriceUI();
    // تغيير الوجهة وهو بالرحلة
    if(window.ylChangingDest&&window.activeRide&&window.ylApplyNewDest){
      var nm=($('dq')&&$('dq').value)||($('q')&&$('q').value)||'';
      setTimeout(function(){window.realPlaceName(nm,lat,lng).then(function(rn){window.ylApplyNewDest(rn,[lat,lng])})},1500);
    }
  };

  function calcFare(){
    var F=window.FARE;if(!F)return null;
    var base=+F.opening_fee;
    var minFare=+F.min_fare;
    if(window.noDestination||!window.pickupLatLng||!window.destLatLng){
      return Math.max(minFare, base);
    }
    var p1=window.pickupLatLng, p2=window.destLatLng;
    var a1=Array.isArray(p1)?+p1[0]:+p1.lat, o1=Array.isArray(p1)?+p1[1]:+p1.lng;
    var a2=Array.isArray(p2)?+p2[0]:+p2.lat, o2=Array.isArray(p2)?+p2[1]:+p2.lng;
    var dLat=(a2-a1)*111, dLng=(o2-o1)*111*Math.cos(a1*Math.PI/180);
    var km=Math.sqrt(dLat*dLat+dLng*dLng);
    var distFare=Math.max(0,km-(+F.free_km))*(+F.per_km);
    var timeFare=0;
    if(F.time_mode==='all'&&(+F.wait_per_minute)>0){var em=Math.min(Math.max(km,0),6)*3+Math.max(0,km-6)*1.5;timeFare=Math.round(em)*(+F.wait_per_minute);}
    return Math.max(minFare, rr2(base+distFare+timeFare));
  }

  function updatePriceUI(){
    var fare=window.routeFareNow?window.routeFareNow():null;
    if(fare==null&&window.pickupLatLng&&window.destLatLng&&!window.noDestination){
      window.tripPrice=null;
      window.paymentMethod='cash';
      var el=document.getElementById('ylFareVal');
      if(el)el.textContent='عم نحسب السعر';
      return;
    }
    if(fare==null)fare=calcFare();
    window.tripPrice=fare;
    window.paymentMethod='cash';
    var el=document.getElementById('ylFareVal');
    if(el)el.textContent=fare>0?rrMoney(fare)+(window.ylLang==='en'?' JOD':' دينار'):'عم نحسب السعر';
  }

  window.selectedTier='economy';
  window.paymentMethod='cash';

  function buildSheetControls(){
    var quick=$('quick');
    var goBtn=$('go');
    if(!quick)return;

    // إخفاء أزرار البيت والشغل من البطاقة السفلية
    ['home','work'].forEach(function(id){
      var b=$(id);
      if(b)b.style.display='none';
    });

    if(document.getElementById('ylSheetBar'))return;
    var wrap=document.createElement('div');
    wrap.id='ylSheetBar';
    wrap.style.cssText='width:100%;margin-bottom:10px;font-family:Cairo,sans-serif';

    // بطاقة نوع السيارة + السعر، وتحتها طريقة الدفع
    wrap.innerHTML=''
      +'<button type="button" id="tierCar" style="display:none"></button>'
      +'<button type="button" id="tierEco" class="yl-opt">'
      +'  <span class="yl-opt-ic">'+ylCarSide(52,'#E50920')+'</span>'
      +'  <span class="yl-opt-tx"><b>اقتصادي</b><small id="ylEta">سيارة لـ 4 ركاب</small></span>'
      +'  <b class="yl-opt-pr" id="ylFareVal"></b>'
      +'</button>'
      +'<div class="yl-pay">'+ylIco('cash')+'<b>كاش للكابتن</b><small>السعر تقريبي، والنهائي حسب العداد</small></div>'
      +'<div style="text-align:center;font:8px/1 sans-serif;color:rgba(0,0,0,.3);margin-top:4px">\u00A9 <a href="https://www.openstreetmap.org/copyright" style="color:inherit" target="_blank">OpenStreetMap</a></div>';

    if(goBtn&&goBtn.parentNode===quick){
      quick.insertBefore(wrap,goBtn);
    }else{
      quick.appendChild(wrap);
    }

    var bCar=document.getElementById('tierCar');
    var bEco=document.getElementById('tierEco');
    function setTier(t){
      window.selectedTier=t;
      if(bCar&&bEco){
        if(t==='standard'){
          bCar.style.border='2px solid #E50920';bCar.style.background='#FFF0F1';bCar.style.color='#222';
          bEco.style.border='1.5px solid #e5e7eb';bEco.style.background='#fff';bEco.style.color='#4b5563';
        }else{
          bEco.style.border='2px solid #E50920';bEco.style.background='#FFF0F1';bEco.style.color='#222';
          bCar.style.border='1.5px solid #e5e7eb';bCar.style.background='#fff';bCar.style.color='#4b5563';
        }
      }
      updatePriceUI();
    }
    if(bCar)bCar.onclick=function(){setTier('standard');};
    if(bEco)bEco.onclick=function(){setTier('economy');};window.resetTierToFirst=function(){setTier('economy');};setTier('economy');
  }

  window.triggerSavedPlace=triggerSavedPlace;
  window.savePlaceOnMap=function(k){pending=k;if(window.toast)toast('اضغط على مكان '+(k==='home'?'البيت':'الشغل')+' بالخريطة لنحفظه',4000);};
  window.forgetPlace=function(k){delete saved[k];};
  window.setSavedPlace=function(k,ll){saved[k]=ll;try{localStorage.setItem('rr_saved',JSON.stringify(saved))}catch(e){}};
  function triggerSavedPlace(k){
    if(saved[k]){
      go(saved[k],true);
      if($('q'))$('q').value=(k==='home'?'البيت':'الشغل');
      window.hideSuggestions();
      return;
    }
    pending=k;
    if($('msg'))$('msg').textContent='اضغط على الخريطة لحفظ '+(k==='home'?'البيت':'الشغل');
    if(window.toast)toast('اضغط على مكان '+(k==='home'?'البيت':'الشغل')+' بالخريطة لنحفظه',4000);
  }

  var box=document.createElement('div');
  box.style.cssText='position:fixed;z-index:1001;left:12px;right:12px;top:max(70px,calc(env(safe-area-inset-top) + 66px));background:#fff;border-radius:14px;box-shadow:0 4px 16px rgba(0,0,0,.2);display:none;max-height:52vh;overflow:auto;font:500 15px Cairo,sans-serif';
  document.body.appendChild(box);

  var savedRow=document.createElement('div');
  savedRow.style.cssText='display:flex;gap:8px;padding:8px 12px;border-bottom:1px solid #f0f0f0;background:#fafafa';
  savedRow.innerHTML=''
    +'<button type="button" id="ylSavedHome" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid #e5e7eb;background:#fff;font:700 13px Cairo,sans-serif;cursor:pointer">'+ylIco('home',16)+' البيت</button>'
    +'<button type="button" id="ylSavedWork" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid #e5e7eb;background:#fff;font:700 13px Cairo,sans-serif;cursor:pointer">'+ylIco('work',16)+' الشغل</button>';

  var mapPickBtn=document.createElement('div');
  mapPickBtn.style.cssText='padding:10px 14px;border-bottom:1px solid #eee;cursor:pointer;font:700 14px Cairo,sans-serif;color:#E50920';
  mapPickBtn.innerHTML=ylIco('pin',16)+' حدد موقعك على الخريطة';
  mapPickBtn.onclick=function(){
    box.style.display='none';
    window._mapSelectTarget='dest';
    if($('msg'))$('msg').textContent='اضغط على الخريطة لتحديد الوجهة';
  };

  var resultsList=document.createElement('div');
  box.appendChild(savedRow);
  box.appendChild(mapPickBtn);
  box.appendChild(resultsList);

  document.getElementById('ylSavedHome').onclick=function(){triggerSavedPlace('home');};
  document.getElementById('ylSavedWork').onclick=function(){triggerSavedPlace('work');};

  function go(ll,pin){
    if(window.map)window.map.setView(ll,16);
    if(pin)window.setDest(ll);
  }

  function bindMapClick(m){
    m.on('click',function(e){
      var ll=[e.latlng.lat,e.latlng.lng];
      if(pending){
        saved[pending]=ll;
        try{localStorage.setItem('rr_saved',JSON.stringify(saved))}catch(e){}
        if($('msg'))$('msg').textContent='تم حفظ المكان';
        if(window.toast)toast('تم حفظ المكان — اضغطه مرة ثانية لتطلب عليه');
        pending=null;
        return;
      }
      if(window._mapSelectTarget==='pickup'){
        window.setPick(ll);
        window._mapSelectTarget=null;
        return;
      }
      if(window._mapSelectTarget==='dest'){
        window.setDest(ll);
        window._mapSelectTarget=null;
        return;
      }
    });
  }
  if(window.map&&window.map.on)bindMapClick(window.map);
  else{var prev=window.onMapReady;window.onMapReady=function(m){if(prev)prev(m);if(m&&m.on)bindMapClick(m)};}

  // الزبون رفض إذن الموقع (أو ما قدرنا نجيبه): شرح بسيط + يحدد مكانه بإيده
  var helpShown=false;
  // denied: true/false من المتصفح، أو off/refused/blocked من التطبيق (loc.js)
  function locationHelp(denied,tap){
    var nat=typeof denied==='string';
    // منستنى لنعرف إذا في رحلة شغّالة (لحد 6 ثواني)، ووقت الرحلة ما منغطيها
    if(window.activeRide===true)return;
    if(window.activeRide==null&&(locationHelp.n=(locationHelp.n||0)+1)<13){setTimeout(function(){locationHelp(denied)},500);return}
    if(helpShown||!window.ylSheet||(window.pickupLatLng&&!tap))return;var lg=document.getElementById('ab');if(lg&&lg.getClientRects().length){setTimeout(function(){locationHelp(denied)},1500);return}helpShown=true;
    var s=ylSheet(denied==='off'?'موقعك مطفي':denied?'الموقع مسكّر':'ما قدرنا نلاقي موقعك');
    var p=document.createElement('p');p.style.cssText='margin:0 0 12px;font:600 15px Cairo,sans-serif;color:var(--muted);white-space:pre-line';
    p.textContent=nat?(denied==='blocked'?'اكبس الزر، وبعدها: الأذونات ← الموقع ← السماح.':'مشان الكابتن يعرف وين يجي. ضغطة وحدة وبيشتغل.'):denied?'مشان الكابتن يعرف وين يجي، فعّل الموقع للتطبيق:\n• من إعدادات المتصفح ← الأذونات ← الموقع ← سماح\n• أو حدد مكانك على الخريطة بإيدك هلأ':'تأكد إن الـ GPS شغّال بالموبايل، أو حدد مكانك على الخريطة.';
    var a=document.createElement('button');a.type='button';a.className='ok';a.textContent='حدد مكاني على الخريطة';
    a.onclick=function(){s.close();if(window.pickPickupOnMap)pickPickupOnMap();};
    var b=document.createElement('button');b.type='button';b.className='sec';b.textContent='جرّب كمان مرة';
    b.onclick=function(){s.close();helpShown=false;locateMe(false);};
    if(nat){
      a.className='sec';b.className='ok';b.textContent=denied==='blocked'?'افتح إعدادات التطبيق':denied==='off'?'شغّل الموقع':'اسمح بالموقع';
      if(denied==='blocked')b.onclick=function(){rrPerm.settings(function(){rrPerm.ready().then(function(y){if(!y)return;s.close();helpShown=false;locateNow(false)})})};
      s.c.append(p,b,a);return}
    s.c.append(p,a,b);
  }
  // القراءة الأولى للـ GPS ممكن تكون بعيدة كيلو أو أكتر: منضل نحسّنها 20 ثانية، إلا إذا الزبون حرّك الدبوس بإيده
  function refine(first){
    if(!navigator.geolocation||refine.w!=null)return;
    var mine=first,best=1e9;
    refine.w=navigator.geolocation.watchPosition(function(p){
      var a=p.coords.accuracy||1e9,cur=window.pickupLatLng;
      var moved=cur&&mine&&(Math.abs((cur.lat!=null?cur.lat:cur[0])-mine[0])>1e-6||Math.abs((cur.lng!=null?cur.lng:cur[1])-mine[1])>1e-6);
      if(moved){stop();return}
      if(a>=best)return;best=a;
      var ll=[p.coords.latitude,p.coords.longitude];mine=ll;window.setPick(ll);window._pickGps={at:Date.now(),acc:Math.round(a)};
      if(me){me.setLatLng(ll);meAcc.setLatLng(ll).setRadius(a)}
      if(window.map&&!window.activeRide&&!window.destLatLng){var z=window.map.getZoom();window.map.setView(homeCenter(ll,z),z);}
      if($('msg'))$('msg').textContent=a>100?'موقعك تقريبي (± '+Math.round(a)+' متر). اسحب الخريطة لتحط الدبوس بمكانك بالزبط':'تم تحديد موقعك بدقة';
      if(a<=50)stop();
      updatePriceUI();
    },function(){stop()},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
    var t=setTimeout(stop,20000);
    function stop(){clearTimeout(t);if(refine.w!=null){navigator.geolocation.clearWatch(refine.w);refine.w=null}}
  }
  // بالتطبيق الجديد: منشغّل الموقع ومناخد الإذن من هون بضغطة، وبعدها منحدد المكان
  function locateMe(silent){
    if(!navigator.geolocation)return;
    var P=window.rrPerm;if(!P||!P.can)return locateNow(silent);
    if(!silent)helpShown=false;
    P.ready().then(function(y){
      if(y)return locateNow(silent);
      if(!silent)return askLoc();
      // أول ما يفتح: مرة وحدة، بس وهو داخل على حسابه، ومش برحلة، وبعد ما خلص شاشة الأذونات الأولى
      var n=0;(function w(){
        if(window.activeRide===true)return locateNow(true);
        if(window.activeRide==null&&++n<13)return setTimeout(w,500);
        // شاشة الأذونات الأولى (perms.js) بتسأل هي: منستناها، وما منطلع نافذة فوقها
        try{if(!localStorage.getItem('rr_perms_1'))return setTimeout(function(){if(!window.pickupLatLng)locateMe(true)},1000)}catch(e){}
        window.sb.auth.getSession().then(function(r){if(r.data.session&&!window.pickupLatLng)askLoc();else locateNow(true)},function(){locateNow(true)});
      })();
    });
    function askLoc(){P.loc().then(function(r){
      if(r==='ok')return locateNow(silent);
      if(!silent&&$('msg'))$('msg').textContent='';
      if(!window.pickupLatLng||!silent)locationHelp(r,!silent);
    })}
  }
  // مكانه بنص الجزء اللي مبيّن من الخريطة، مش تحت لوحة "وين رايح؟"
  // وهي مخفية (من تفاصيل الرحلة) منستعمل آخر ارتفاع كان إلها
  function homeH(){var hm=document.getElementById('ylHome'),h=hm&&document.body.dataset.scr==='home'?hm.getBoundingClientRect().height:0;if(h)homeH.last=h;return h}
  setInterval(function(){if(!document.hidden&&!window.destLatLng&&!window.activeRide)homeH()},1000);
  function homeCenter(ll,z){z=z||16;
    var hh=homeH()||homeH.last||0,mm=window.map;
    return hh?mm.unproject(mm.project(ll,z).add([0,(hh-60)/2]),z):ll;
  }
  // رجع من تفاصيل الرحلة: الوجهة والطريق بيروحوا فوراً، والخريطة بترجع على مكانه متل ما كانت
  window.rrUndoDest=function(){
    window.noDestination=false;
    if(window.destLatLng)window.setDest(null);
    ['q','dq'].forEach(function(i){var e=$(i);if(e)e.value=''});
    var d=$('dest');if(d)d.classList.remove('typing');
    if(window.activeRide)return;
    if(window.rrRouteClear)rrRouteClear();
    document.body.classList.remove('has-dest');
    var ll=window.pickupLatLng;
    if(ll&&window.map){window.map.stop();window.map.invalidateSize({animate:false});window.map.setView(homeCenter(ll),16,{animate:false});}
  };
  function locateNow(silent){
    if(!silent&&$('msg'))$('msg').textContent='جاري تحديد موقعك...';
    navigator.geolocation.getCurrentPosition(function(p){
      var ll=[p.coords.latitude,p.coords.longitude];
      if(window.map&&!(silent&&window.activeRide)){ // برحلة: الخريطة على السيارة والزبون (status.js)
        var mm=window.map,ct=homeCenter(ll);
        if(!locateNow.done&&mm.flyTo)mm.flyTo(ct,16,{duration:1.2});else mm.setView(ct,16);locateNow.done=1;}
      window.setPick(ll);window._pickGps={at:Date.now(),acc:Math.round(p.coords.accuracy||0)};
      var pickEl=$('pickupInput');
      if(pickEl&&!pickEl.value){
        pickEl.value='موقعي الحالي';
      }
      if(window.map){
        if(me){me.setLatLng(ll);meAcc.setLatLng(ll).setRadius(p.coords.accuracy)}
        else{
          meAcc=L.circle(ll,{radius:p.coords.accuracy,stroke:false,fillColor:'#1a73e8',fillOpacity:.14}).addTo(window.map);
          // علامة ثابتة الحجم: الدائرة المرسومة كانت تكبر وتغطي الشاشة والخريطة عم تقرّب
          me=L.marker(ll,{interactive:false,keyboard:false,zIndexOffset:-1000,icon:L.divIcon({className:'',iconSize:[21,21],iconAnchor:[10.5,10.5],html:'<div style="box-sizing:border-box;width:21px;height:21px;border-radius:50%;background:#1a73e8;border:3px solid #fff"></div>'})}).addTo(window.map);
        }
      }
      var acc=Math.round(p.coords.accuracy||0);
      if($('msg'))$('msg').textContent=acc>100?'موقعك تقريبي (± '+acc+' متر). اسحب الخريطة لتحط الدبوس بمكانك بالزبط':'تم تحديد موقعك الحالي تلقائياً';
      updatePriceUI();
      if(acc>100)refine(ll);
    },function(err){
      if(!silent&&$('msg'))$('msg').textContent='تعذر تحديد موقعك، تأكد من تفعيل الموقع';
      if(!window.pickupLatLng)locationHelp(err&&err.code===1);
    },{enableHighAccuracy:true,timeout:15000});
  }

  if($('fab'))$('fab').onclick=function(){locateMe(false);};

  var activeInput=null;
  function openSearchMenu(list,targetInput){
    activeInput=targetInput||$('q');
    var inDest=!!(activeInput.closest&&activeInput.closest('#dest'));
    resultsList.innerHTML='';
    if(list&&list.length){
      list.forEach(function(r){
        var d=document.createElement('div');
        if(r._head){
          d.style.cssText='padding:8px 14px;background:var(--brand-soft);color:var(--brand);font:800 13px Cairo,sans-serif';
          d.textContent=r.display_name;d.setAttribute('role','heading');d.setAttribute('aria-level','3');
          resultsList.appendChild(d);
          return;
        }
        if(r._disabled){
          d.style.cssText='padding:12px 14px;border-bottom:1px solid #eee;color:#6b6b70;font:600 14px Cairo,sans-serif;text-align:center';
          d.textContent=r.display_name;
          resultsList.appendChild(d);
          return;
        }
        d.style.cssText='padding:12px 14px;border-bottom:1px solid #eee;cursor:pointer';
        var parts=r.display_name.split(/[,،]/);
        var b=document.createElement('b');b.textContent=parts[0];
        var sub=document.createElement('span');sub.style.cssText='color:#6b6b70;font-size:13px';sub.textContent=parts.slice(1,3).join('،');
        d.append(b,document.createElement('br'),sub);
        d.onclick=function(){
          box.style.display='none';
          var ll=[+r.lat,+r.lon];
          if(activeInput){activeInput.value=parts[0];}
          if(activeInput===window._pickInput||activeInput.id==='dpick'){
            window.setPick(ll);
            if(window._pickInput)window._pickInput.value=parts[0];
            if(window.map)window.map.setView(ll,16);
            if(inDest&&$('dq'))$('dq').focus();
          }else{
            window.noDestination=false;
            go(ll,true);
            if($('q'))$('q').value=parts[0];
            if(window.addRecent)addRecent(parts[0],ll);
            if(window.closeDest)closeDest();
          }
          if(inDest){resultsList.innerHTML='';$('dresults').style.display='none';}
        };
        resultsList.appendChild(d);
      });
    }else if((activeInput.value||'').trim()){
      if($('msg'))$('msg').textContent='لا توجد نتائج مطابقة';
    }
    if(inDest){
      // صفحة "وين رايح؟" مفتوحة: النتائج بتنعرض جواها مش وراها
      $('dresults').appendChild(resultsList);
      $('dresults').style.display=resultsList.children.length?'block':'none';
      box.style.display='none';
      return;
    }
    if(resultsList.parentNode!==box)box.appendChild(resultsList);
    var card=activeInput.closest('.c')||$('top');
    var rect=card.getBoundingClientRect();
    box.style.top=(rect.bottom+6)+'px';
    box.style.display='block';
  }

  window.showSuggestions=function(list,targetInput){openSearchMenu(list,targetInput);};
  window.hideSuggestions=function(){box.style.display='none';};

  var pick=document.createElement('input');
  pick.type='search';
  pick.id='pickupInput';
  pick.placeholder='ادخل موقع بداية الرحلة';
  pick.style.cssText='flex:0 0 100%;width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #eee;outline:0;background:transparent;font:inherit;padding:8px 4px';
  var card=$('q').parentNode;
  card.style.flexWrap='wrap';
  card.style.height='auto';
  card.insertBefore(pick,card.firstChild);
  pick.style.display='none';
  window._pickInput=pick;

  var pickM=null;
  // وضع تعديل الموقع: الدبوس ثابت بشكل افتراضي، وبس نكبس "✏️ تعديل الموقع" بيصير قابل للتحريك
  // نحفظ الإحداثيات القديمة، ولو خرج من الوضع بدون "تم" بنرجّعها
  window.ylEditMode = { active: false, which: null, backup: null };
  window.ylStartEdit = function (which) {
    var m = which === 'pick' ? window._ylPickM : window._ylDestM;
    if (!m) return;
    var cur = m.getLatLng();
    window.ylEditMode = { active: true, which: which, backup: [cur.lat, cur.lng] };
    m.dragging && m.dragging.enable();
    m.setOpacity(1);
    showEditBar();
  };
  function cancelEdit() {
    if (!window.ylEditMode.active) return;
    var e = window.ylEditMode, m = e.which === 'pick' ? window._ylPickM : window._ylDestM;
    if (m && e.backup) { m.setLatLng(e.backup); if (e.which === 'pick') window.pickupLatLng = e.backup; else window.destLatLng = e.backup; updatePriceUI(); }
    endEdit();
  }
  function confirmEdit() {
    if (!window.ylEditMode.active) return;
    var e = window.ylEditMode, m = e.which === 'pick' ? window._ylPickM : window._ylDestM;
    if (m) {
      var p = m.getLatLng();
      if (e.which === 'pick') { window.pickupLatLng = [p.lat, p.lng]; window._pickGps = null; window.fillPlaceName && window.fillPlaceName([$('pickupInput'), $('dpick')].filter(Boolean), p.lat, p.lng); }
      else { window.destLatLng = [p.lat, p.lng]; window.fillPlaceName && window.fillPlaceName([$('q'), $('dq')].filter(Boolean), p.lat, p.lng); }
      updatePriceUI();
    }
    endEdit();
  }
  function endEdit() {
    var e = window.ylEditMode, m = e.which === 'pick' ? window._ylPickM : window._ylDestM;
    if (m && m.dragging) m.dragging.disable();
    window.ylEditMode = { active: false, which: null, backup: null };
    hideEditBar();
  }
  function showEditBar() {
    var b = document.getElementById('ylEditBar');
    if (!b) {
      b = document.createElement('div'); b.id = 'ylEditBar';
      b.style.cssText = 'position:fixed;top:calc(72px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:900;display:flex;gap:8px;background:rgba(18,22,20,.92);color:#fff;padding:8px 12px;border-radius:999px;font:700 14px Cairo,sans-serif;direction:rtl;box-shadow:0 6px 18px rgba(0,0,0,.3)';
      b.innerHTML = '<span>اسحب الدبوس على المكان الصح</span>' +
        '<button type="button" id="ylEditOk" style="border:0;background:#E50920;color:#fff;padding:6px 14px;border-radius:999px;font:800 14px Cairo,sans-serif;cursor:pointer">✓ تم</button>' +
        '<button type="button" id="ylEditNo" style="border:0;background:transparent;color:#fff;padding:6px 10px;font:700 14px Cairo,sans-serif;cursor:pointer;opacity:.8">إلغاء</button>';
      document.body.appendChild(b);
      document.getElementById('ylEditOk').onclick = confirmEdit;
      document.getElementById('ylEditNo').onclick = cancelEdit;
    }
    b.style.display = 'flex';
  }
  function hideEditBar() { var b = document.getElementById('ylEditBar'); if (b) b.style.display = 'none'; }

  window.setPick=function(ll){
    window._pickGps=null;
    if(!ll){
      if(pickM&&window.map){window.map.removeLayer(pickM);pickM=null;}
      window.pickupLatLng=null;
      updatePriceUI();
      return;
    }
    var lat=ll.lat!==undefined?ll.lat:ll[0];
    var lng=ll.lng!==undefined?ll.lng:ll[1];
    window.pickupLatLng=[lat,lng];
    updatePriceUI();
    if(!window.map)return;
    if(pickM)pickM.setLatLng([lat,lng]);
    else pickM=L.marker([lat,lng],{draggable:false,title:'مكان الانطلاق',icon:window.createPickupIcon()}).addTo(window.map);
    pickM.off('dragend').on('dragend',function(){
      var p=pickM.getLatLng();
      window.pickupLatLng=[p.lat,p.lng];window._pickGps=null;
      window.fillPlaceName([pick,$('dpick')],p.lat,p.lng);
      updatePriceUI();
    });
    window._ylPickM=pickM;
    pickM.off('click').on('click',function(){ if(!window.ylEditMode.active) window.ylStartEdit('pick'); });
  };

  // المطارات والبلدات والمدن اللي مش موجودة بقائمة الأحياء
  // الإحداثيات مركز البلدة من GeoNames
  var FAR=[];
  var HOODS=[{n:'وسط إربد',c:'إربد',lat:32.5556,lon:35.85},{n:'جامعة اليرموك',c:'إربد',lat:32.5380,lon:35.8540}];
  // قائمة الأحياء كبيرة (370KB): منجيبها بس لما الزبون يبلش يبحث، أو بعد ما يفتح التطبيق بـ 5 ثواني
  var hoodsP=null;
  window.loadHoods=function(){
    if(!hoodsP)hoodsP=Promise.all([
      fetch('hoods.json?v=3.40').then(function(r){return r.json()}),
      fetch('irbid_poi.json?v=4.20').then(function(r){return r.json()}).catch(function(){return[]})
    ]).then(function(a){
      // نفس الاسم لأماكن مختلفة (فروع) بيضلوا، والبحث بيشيل القريبين من بعض
      var had={};HOODS.forEach(function(x){had[x.n+'|'+x.c]=1});
      a[0].concat(a[1]).forEach(function(h){
        var k=h.n+'|'+h.c+(h.p?'|'+h.lat+','+h.lon:'');
        if(!had[k]&&!had[h.n+'|'+h.c]){had[k]=1;HOODS.push(h)}
      });
    }).catch(function(){hoodsP=null;});
    return hoodsP;
  };
  setTimeout(window.loadHoods,5000);
  // اسم المكان بدل الأرقام: أقرب حي فورًا، وبعدين اسم الشارع من الخريطة إذا في نت
  function hkm(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y));}
  window.nearHood=function(lat,lng){
    var best=null,bd=40;
    HOODS.forEach(function(h){if(h.p)return;var d=hkm(lat,lng,h.lat,h.lon);if(d<bd){bd=d;best=h;}});
    if(!best)return 'مكان على الخريطة';
    var city=best.c&&best.c!==best.n?'، '+best.c:'';
    if(bd>3)return 'قرب '+(best.c||best.n);
    return (bd<0.6?best.n:'قرب '+best.n)+city;
  };
  // أسماء الشوارع بتنحفظ بالموبايل (أقل طلبات لسيرفر الأسماء المجاني)
  var nameCache={},lastRev=0;
  try{nameCache=JSON.parse(localStorage.getItem('rr_pn')||'{}')||{}}catch(e){nameCache={}}
  function keepName(k,n){nameCache[k]=n;try{var ks=Object.keys(nameCache);if(ks.length>300)ks.slice(0,ks.length-300).forEach(function(x){delete nameCache[x]});localStorage.setItem('rr_pn',JSON.stringify(nameCache))}catch(e){}}
  window.placeName=function(lat,lng){
    var k=lat.toFixed(4)+','+lng.toFixed(4);
    if(nameCache[k])return Promise.resolve(nameCache[k]);
    var quick=window.nearHood(lat,lng);
    if(window.ylSaveData||!navigator.onLine)return Promise.resolve(quick);
    var wait=Math.max(0,1100-(Date.now()-lastRev));lastRev=Date.now()+wait; // ما منبعت أكثر من طلب بالثانية
    return new Promise(function(ok){setTimeout(ok,wait)}).then(function(){
      return fetch('https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ar&zoom=17&lat='+lat+'&lon='+lng);
    }).then(function(r){return r.json()}).then(function(j){
      var a=(j&&j.address)||{};
      var road=a.road||a.pedestrian||a.footway||'';
      var area=a.neighbourhood||a.suburb||a.quarter||a.city_district||'';
      var city=a.city||a.town||a.village||a.municipality||a.county||'';
      if(/^[\d\s.,-]+$/.test(road))road='';
      var parts=[road,area,city].filter(function(x,i,arr){return x&&arr.indexOf(x)===i});
      if(parts.length>2)parts=road?[road,city]:[area,city];
      var n=parts.length?parts.join('، '):((j&&j.name)||quick);
      if(/^\s*$/.test(n))n=quick;
      keepName(k,n);return n;
    }).catch(function(){return quick});
  };
  // بيحط اسم المكان بخانة، بس إذا ما تغيّرت بالنص
  // اسم حقيقي بدل "موقعي الحالي" (للطلب): بيستنى اسم الشارع ثانيتين بالكثير
  window.realPlaceName=function(v,lat,lng){
    v=(v||'').trim();
    var saved=false;try{var sn=JSON.parse(localStorage.getItem('rr_saved_names')||'{}');saved=/^(البيت|الشغل|المكان)$/.test(v)||Object.keys(sn).some(function(k){return sn[k]===v})}catch(e){}
    if(v&&!saved&&!/^(موقعي الحالي|موقعك الحالي|مكان ع(لى)? الخريطة)$/.test(v))return Promise.resolve(v);
    if(lat==null||lng==null)return Promise.resolve(saved?'مكان على الخريطة':v||'مكان على الخريطة');
    var q=window.nearHood(lat,lng);
    return Promise.race([window.placeName(lat,lng),new Promise(function(ok){setTimeout(function(){ok(q)},2500)})]).catch(function(){return q});
  };
  window.fillPlaceName=function(inputs,lat,lng){
    inputs=inputs.filter(Boolean);
    var q=window.nearHood(lat,lng);
    inputs.forEach(function(i){i.value=q});
    window.placeName(lat,lng).then(function(n){inputs.forEach(function(i){if(i.value===q)i.value=n})});
    return q;
  };
  document.addEventListener('focusin',function(e){if(e.target&&e.target.tagName==='INPUT')window.loadHoods();});

  var nz=function(s){
    return s.toLowerCase().replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^حي\s+/,'').replace(/(^|\s)ال/g,'$1').replace(/[^\u0621-\u064A0-9a-z,]/g,'');
  };

  // المدن الأردنية الرئيسية + bounding boxes (لحصر البحث)
  window.YL_CITIES = [
    {n:'إربد',minLat:32.456,maxLat:32.656,minLon:35.720,maxLon:35.980},
    {n:'الرمثا',minLat:32.529,maxLat:32.589,minLon:35.974,maxLon:36.044},
    {n:'عمّان',minLat:31.824,maxLat:32.084,minLon:35.771,maxLon:36.051},
    {n:'الزرقاء',minLat:32.023,maxLat:32.123,minLon:36.038,maxLon:36.138},
    {n:'المفرق',minLat:32.303,maxLat:32.383,minLon:36.168,maxLon:36.248},
    {n:'جرش',minLat:32.251,maxLat:32.311,minLon:35.869,maxLon:35.929},
    {n:'عجلون',minLat:32.303,maxLat:32.363,minLon:35.722,maxLon:35.782},
    {n:'السلط',minLat:32.009,maxLat:32.069,minLon:35.697,maxLon:35.757},
    {n:'مادبا',minLat:31.687,maxLat:31.747,minLon:35.770,maxLon:35.830},
    {n:'الكرك',minLat:31.155,maxLat:31.215,minLon:35.675,maxLon:35.735},
    {n:'الطفيلة',minLat:30.807,maxLat:30.867,minLon:35.574,maxLon:35.634},
    {n:'معان',minLat:30.156,maxLat:30.236,minLon:35.694,maxLon:35.774},
    {n:'العقبة',minLat:29.477,maxLat:29.577,minLon:34.968,maxLon:35.048}
  ];
  function cityFromLatLng(lat,lon){ for(var i=0;i<YL_CITIES.length;i++){ var c=YL_CITIES[i]; if(lat>=c.minLat&&lat<=c.maxLat&&lon>=c.minLon&&lon<=c.maxLon) return c; } return null; }
  function cityByName(name){ for(var i=0;i<YL_CITIES.length;i++) if(YL_CITIES[i].n===name) return YL_CITIES[i]; return null; }
  // مدينة الزبون حسب موقعه (مكان الانطلاق). الاختيار اليدوي بس إذا ما في موقع، مشان ما تعلق المدينة القديمة إذا سافر
  window.ylCurrentCity = function(){
    var here=window.pickupLatLng;
    if(here){
      var c=cityFromLatLng(here[0],here[1]); if(c) return c;
      var best=null,bd=40; // برّا حدود المدن: أقرب مدينة لحد 40 كم
      YL_CITIES.forEach(function(x){var d=hkm(here[0],here[1],(x.minLat+x.maxLat)/2,(x.minLon+x.maxLon)/2);if(d<bd){bd=d;best=x}});
      return best;
    }
    try{ return cityByName(localStorage.getItem('rr_city')); }catch(e){ return null; }
  };
  // اختيار المدينة يدوياً (قائمة منسدلة بسيطة)
  window.ylPickCity = function(){
    return new Promise(function(done){
      var bg=document.createElement('div'); bg.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(10,14,12,.55);display:flex;align-items:flex-end;justify-content:center';
      var m=document.createElement('div'); m.style.cssText='background:#fff;color:#171717;border-radius:20px 20px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));width:100%;max-width:460px;font:600 16px Cairo,sans-serif;direction:rtl';
      m.innerHTML='<h3 style="margin:0 0 12px;font:800 20px Cairo,sans-serif">بأي مدينة أنت؟</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="ylCityList"></div>';
      var list=m.querySelector('#ylCityList');
      YL_CITIES.forEach(function(c){ var b=document.createElement('button'); b.type='button'; b.textContent=c.n; b.style.cssText='padding:12px;border:1.5px solid #D8D8D3;border-radius:12px;background:#fff;color:#171717;font:700 16px Cairo,sans-serif;cursor:pointer'; b.onclick=function(){ try{localStorage.setItem('rr_city',c.n);}catch(e){} bg.remove(); window.Back&&Back.pop('city'); done(c); }; list.appendChild(b); });
      bg.appendChild(m); bg.onclick=function(e){ if(e.target===bg){ bg.remove(); window.Back&&Back.pop('city'); done(null); } };
      if(window.Back)Back.push('city',function(){bg.remove();done(null)});
      document.body.appendChild(bg);
    });
  };

  window.runSearch=function(inp){
    if(!hoodsP||!hoodsP.done){var lp=window.loadHoods();if(lp&&!lp.hooked){lp.hooked=1;lp.then(function(){lp.done=1;if(document.activeElement===inp&&inp.value.trim())window.runSearch(inp);});}}
    var val=(inp.value||'').trim();
    if(!val){openSearchMenu([],inp);return;}
    var k=nz(val);if(!k){openSearchMenu([],inp);return;}
    var city = window.ylCurrentCity();
    // ما في موقع ولا مدينة محفوظة: نطلب من الزبون يختارها (مرة وحدة)
    if(!city && !window.pickupLatLng && !window._ylCityAsked){
      window._ylCityAsked = true;
      window.ylPickCity().then(function(c){ if(c) window.runSearch(inp); });
      return;
    }
    var here=window.pickupLatLng||(city?[(city.minLat+city.maxLat)/2,(city.minLon+city.maxLon)/2]:window.map&&[window.map.getCenter().lat,window.map.getCenter().lng]);
    var cname=city&&city.n;
    // الترتيب: كل شي بمدينته أول، وبعده برّا المدينة من الأقرب للأبعد
    var inside=[],outside=[],seen=[],by={}; // by: نفس الاسم، بدل ما ندوّر على كل النتائج
    var ptl={hospital:'مستشفى',university:'جامعة',school:'مدرسة',bank:'بنك',restaurant:'مطعم',mosque:'مسجد',mall:'مول',pharmacy:'صيدلية',cafe:'مقهى',market:'سوبرماركت',street:'شارع',roundabout:'دوار',complex:'مجمع',park:'حديقة',fuel:'محطة وقود',hotel:'فندق',clinic:'عيادة',lab:'مختبر',gym:'نادي رياضي',salon:'صالون',kg:'روضة',edu:'مركز تعليمي',library:'مكتبة',car:'خدمات سيارات',hall:'صالة مناسبات',shop:'محل',government:'حكومة'};
    HOODS.concat(FAR).forEach(function(h){
      if(h.p&&k.length<2)return; // أول حرف: أحياء ومدن بس
      var t=h._t||(h._t=nz(h.n)),i=t.indexOf(k);if(i<0)return;
      var own=!!cname&&h.c===cname;
      // برّا المدينة: الكلمة لازم تكون بأول كلمة من الاسم، مش بنصها
      var ws=h.n.split(/\s+/).some(function(w,n,a){var r=a.slice(n).join(' ');return nz(r).indexOf(k)===0||(n&&w[0]==='و'&&nz(r.slice(1)).indexOf(k)===0)});
      if(!own&&(k.length<2||!ws))return;
      var sm=by[t]||(by[t]=[]);if(sm.some(function(x){return Math.abs(x.h.lat-h.lat)+Math.abs(x.h.lon-h.lon)<0.03}))return;
      var x={h:h,t:t,ws:ws,full:t===k,s:(t===k?0:i===0?1:3)+(h.p?1:0)+(h.q?5:0),d:here?hkm(here[0],here[1],h.lat,h.lon):0,display_name:h.n+'، '+(h.p?(ptl[h.p]||h.c)+(h.q?' · موقع تقريبي':''):h.c||'الأردن'),lat:h.lat,lon:h.lon};
      seen.push(x);sm.push(x);(own?inside:outside).push(x);
    });
    // الحروف بنص الكلمة ("مزة" جوّا "حمزة") بس إذا ما في شي أوضح
    if(seen.some(function(x){return x.ws}))inside=inside.filter(function(x){return x.ws});
    inside.sort(function(a,b){return a.s-b.s||a.d-b.d});inside=inside.slice(0,12);
    // الأقرب أول. الأماكن اللي بنفس المنطقة (15 كم): الاسم المطابق قبل غيره ("إربد" قبل "جامعة إربد")
    var near=function(a,b){return Math.round(a.d/15)-Math.round(b.d/15)||b.full-a.full||a.d-b.d};
    outside.sort(near);
    var full=outside.filter(function(x){return x.full}).slice(0,4); // الاسم المطابق ما بينقصّ من القائمة لو كان بعيد
    outside=full.concat(outside.filter(function(x){return full.indexOf(x)<0}).slice(0,8-full.length)).sort(near);
    var T=function(t){return window.ylT?ylT(t):t};
    var show=function(top){
      var l=top.slice();
      if(outside.length){if(cname)l.push({_head:true,display_name:T('برّا')+' '+T(cname)+' · '+T('الأقرب أول')});l=l.concat(outside)}
      window.showSuggestions(l,inp);
    };
    clearTimeout(window._ylSrchT);
    if(inside.length||(!cname&&outside.length)){show(inside);return;}
    // ما في شي بمدينته بقائمتنا: منسأل الخريطة عن مدينته أول، والأماكن البعيدة بتضل تحت
    if(outside.length)show([{display_name:T('عم ندوّر ب')+T(cname)+'...',_disabled:true}]);
    else if($('msg'))$('msg').textContent='جاري البحث...';
    // منستنى ليوقف كتابة قبل ما نسأل سيرفر الخرائط المجاني (كان طلب لكل حرف)، وما منعرض نتيجة لكلمة قديمة
    var same=function(){return (inp.value||'').trim()===val};
    var none=function(t){return {display_name:t,lat:null,lon:null,_disabled:true}};
    window._ylSrchT=setTimeout(function(){if(!same())return;
    var url='https://nominatim.openstreetmap.org/search?format=json&accept-language=ar&countrycodes=jo&limit=6&q='+encodeURIComponent(val);
    var get=function(u){return fetch(u).then(function(r){return r.json()})};
    (city?get(url+'&viewbox='+city.minLon+','+city.minLat+','+city.maxLon+','+city.maxLat+'&bounded=1'):Promise.resolve([]))
      .then(function(list){
        if(!same())return;
        if(list.length||outside.length){show(list.length?list:[none(T('ما لقينا ب')+T(cname)+'. '+T('فيك تختار من الخريطة'))]);return;}
        // ولا شي بمدينته ولا بقائمتنا: منجرّب مرة وحدة بكل الأردن (بعد ثانية، حد السيرفر المجاني)، من الأقرب للأبعد
        return new Promise(function(ok){setTimeout(ok,city?1100:0)}).then(function(){return same()?get(url):[]}).then(function(l){
          if(!same())return;
          if(here)l.sort(function(a,b){return hkm(here[0],here[1],+a.lat,+a.lon)-hkm(here[0],here[1],+b.lat,+b.lon)});
          var rif=[];
          outside=l.filter(function(x){return rif.indexOf(x)<0});
          if(rif.length){show(rif);return;}
          show(l.length?(cname?[none(T('ما لقينا ب')+T(cname)+'. '+T('فيك تختار من الخريطة'))]:[]):[none('ما لقينا نتائج. تأكد من كتابة الاسم أو اختر من الخريطة.')]);
        });
      })
      .catch(function(){if(same()&&outside.length)show([]);else if($('msg'))$('msg').textContent='تعذر البحث، تحقق من الاتصال';});
    },600);
  };

  $('q').addEventListener('focus',function(){openSearchMenu([],$('q'));});
  $('q').addEventListener('input',function(){window.runSearch($('q'));});
  pick.addEventListener('input',function(){window.runSearch(pick);});
  $('q').addEventListener('keydown',function(e){if(e.key==='Enter')window.runSearch($('q'));});
  pick.addEventListener('keydown',function(e){if(e.key==='Enter')window.runSearch(pick);});
  function bindMoveHide(m){m.on('movestart',function(){window.hideSuggestions();});}
  if(window.map&&window.map.on)bindMoveHide(window.map);
  else{var pm2=window.onMapReady;window.onMapReady=function(m){if(pm2)pm2(m);if(m&&m.on)bindMoveHide(m)};}

  buildSheetControls();
  setTimeout(function(){locateMe(true);}, 800);
})();
setTimeout(function(){
  try{
    ['home','work'].forEach(function(id){
      var b=document.getElementById(id);
      if(b)b.style.display='none';
    });
    var quick=document.getElementById('quick');
    var goBtn=document.getElementById('go');
    if(quick&&!document.getElementById('ylSheetBar')){
      var wrap=document.createElement('div');
      wrap.id='ylSheetBar';
      wrap.style.cssText='width:100%;margin-bottom:10px;font-family:Cairo,sans-serif';
      wrap.innerHTML=''
        +'<div style=\"display:flex;gap:10px;margin-bottom:10px\">'
        +'  <button type=\"button\" id=\"tierCar\" style=\"flex:1;padding:10px 8px;border-radius:12px;border:2px solid #E50920;background:#FFF0F1;color:#222;font:700 14px Cairo,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px\">'
        +'    '+ylIco('car',20)+'<span>سيارة</span>'
        +'  </button>'
        +'  <button type=\"button\" id=\"tierEco\" style=\"flex:1;padding:10px 8px;border-radius:12px;border:1.5px solid #e5e7eb;background:#fff;color:#4b5563;font:700 14px Cairo,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px\">'
        +'    '+ylIco('car',20)+'<span>اقتصادي</span>'
        +'  </button>'
        +'</div>'
        +'<div style=\"display:flex;align-items:center;justify-content:space-between;background:#f9fafb;border:1px solid #eceef2;border-radius:12px;padding:10px 14px\">'
        +'  <div style=\"display:flex;align-items:center;gap:8px;font:700 14px Cairo,sans-serif;color:#111827\">'
        +'    '+ylIco('cash',18)+'<span>نقداً</span>'
        +'  </div>'
        +'  <div style=\"display:flex;align-items:center;gap:6px;font:700 14px Cairo,sans-serif;color:#E50920\">'
        +'    '+ylIco('cash',18)+'<span id=\"ylFareVal\">'+(window.tripPrice?rrMoney(Number(window.tripPrice))+(window.ylLang==='en'?' JOD':' دينار'):'...')+'</span>'
        +'  </div>'
        +'</div>';
      if(goBtn&&goBtn.parentNode===quick)quick.insertBefore(wrap,goBtn);
      else quick.appendChild(wrap);
      var bCar=document.getElementById('tierCar');
      var bEco=document.getElementById('tierEco');
      function pickTier(t){
        window.selectedTier=t;
        if(bCar&&bEco){
          bCar.style.border=t==='standard'?'2px solid #E50920':'1.5px solid #e5e7eb';
          bCar.style.background=t==='standard'?'#FFF0F1':'#fff';
          bEco.style.border=t==='economy'?'2px solid #E50920':'1.5px solid #e5e7eb';
          bEco.style.background=t==='economy'?'#FFF0F1':'#fff';
        }
        var fv=document.getElementById('ylFareVal');
        var p=(typeof window.tripPrice==='number'&&window.tripPrice>0)?window.tripPrice:getBaseJordanianFare();
        window.tripPrice=p;
        if(fv)fv.textContent=p>0?rrMoney(p)+(window.ylLang==='en'?' JOD':' دينار'):'عم نحسب السعر';
      }
      if(bCar)bCar.onclick=function(){pickTier('standard');};
      if(bEco)bEco.onclick=function(){pickTier('economy');};
    }
  }catch(e){}
}, 1200);


(function(){
  var $=function(i){return document.getElementById(i);};
  setTimeout(function(){
    var quick=$('quick');
    var goBtn=$('go');
    if(quick && !document.getElementById('ylSheetBar')){
      var wrap=document.createElement('div');
      wrap.id='ylSheetBar';
      wrap.style.cssText='width:100%;margin-bottom:10px;font-family:Cairo,sans-serif';
      wrap.innerHTML=''
        +'<div style="display:flex;gap:10px;margin-bottom:10px">'
        +'  <button type="button" id="tierCar" style="flex:1;padding:10px 8px;border-radius:12px;border:2px solid #E50920;background:#FFF0F1;color:#222;font:700 14px Cairo,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px">'
        +'    '+ylIco('car',20)+'<span>سيارة</span>'
        +'  </button>'
        +'  <button type="button" id="tierEco" style="flex:1;padding:10px 8px;border-radius:12px;border:1.5px solid #e5e7eb;background:#fff;color:#4b5563;font:700 14px Cairo,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px">'
        +'    '+ylIco('car',20)+'<span>اقتصادي</span>'
        +'  </button>'
        +'</div>'
        +'<div style="display:flex;align-items:center;justify-content:space-between;background:#f9fafb;border:1px solid #eceef2;border-radius:12px;padding:10px 14px">'
        +'  <div style="display:flex;align-items:center;gap:8px;font:700 14px Cairo,sans-serif;color:#111827">'
        +'    '+ylIco('cash',18)+'<span>نقداً</span>'
        +'  </div>'
        +'  <div style="display:flex;align-items:center;gap:6px;font:700 14px Cairo,sans-serif;color:#E50920">'
        +'    '+ylIco('cash',18)+'<span id="ylFareVal"></span>'
        +'  </div>'
        +'</div>';
      if(goBtn && goBtn.parentNode===quick)quick.insertBefore(wrap,goBtn);
      else quick.appendChild(wrap);

      var bCar=document.getElementById('tierCar');
      var bEco=document.getElementById('tierEco');
      if(bCar)bCar.onclick=function(){
        window.selectedTier='standard';
        bCar.style.border='2px solid #E50920';bCar.style.background='#FFF0F1';bCar.style.color='#222';
        if(bEco){bEco.style.border='1.5px solid #e5e7eb';bEco.style.background='#fff';bEco.style.color='#4b5563';}
      };
      if(bEco)bEco.onclick=function(){
        window.selectedTier='economy';
        bEco.style.border='2px solid #E50920';bEco.style.background='#FFF0F1';bEco.style.color='#222';
        if(bCar){bCar.style.border='1.5px solid #e5e7eb';bCar.style.background='#fff';bCar.style.color='#4b5563';}
      };
    }
  }, 1000);
})();

// === SECOND TIER ACTIVATION ===
// تفعيل الفئة الثانية (standard) وتحديث السعر تلقائياً
window.tierMultiplier = window.tierMultiplier || 1.3; // عدّل النسبة حسب ما بدك (مثلاً 1.3 = زيادة 30%)

// السعر حسب الطريق الفعلي (من ride.js) إذا كان محسوب لنفس النقطتين
window.routeFareNow=function(){
  var rf=window.routeFare;
  if(!rf||!window.pickupLatLng||!window.destLatLng||window.noDestination===true)return null;
  return rf.key===String(window.pickupLatLng)+'|'+String(window.destLatLng)?rf.price:null;
};

function getBaseJordanianFare(){
  var rf=window.routeFareNow();
  if(rf!=null)return rf;
  // الأسعار من إعدادات الإدارة (fare_settings) مش أرقام ثابتة
  var F = window.FARE; if (!F) return null;
  var base = +F.opening_fee, minFare = +F.min_fare;
  var stopSec = Number(window.stoppedSeconds || 0);
  if (!stopSec && window.stoppedMinutes) {
    stopSec = Number(window.stoppedMinutes) * 60;
  }
  if (window.noDestination || !window.pickupLatLng || !window.destLatLng) {
    return Math.max(minFare, base);
  }
  var p1 = window.pickupLatLng, p2 = window.destLatLng;
  var a1 = Array.isArray(p1) ? +p1[0] : +p1.lat, o1 = Array.isArray(p1) ? +p1[1] : +p1.lng;
  var a2 = Array.isArray(p2) ? +p2[0] : +p2.lat, o2 = Array.isArray(p2) ? +p2[1] : +p2.lng;
  var dLat = (a2 - a1) * 111, dLng = (o2 - o1) * 111 * Math.cos(a1 * Math.PI / 180);
  var km = Math.sqrt(dLat * dLat + dLng * dLng);
  var distFare = Math.max(0, km - (+F.free_km)) * (+F.per_km);
  var timeFare = 0;
  if (F.time_mode === 'all' && +F.wait_per_minute > 0) {
    var estMin = Math.min(Math.max(km, 0), 6) * 3 + Math.max(0, km - 6) * 1.5;
    timeFare = Math.round(estMin) * (+F.wait_per_minute);
  }
  return Math.max(minFare, rr2(base + distFare + timeFare));
}

function applyTierAndFare(tier){
  var chosen = (tier === 'standard') ? 'standard' : 'economy';
  window.selectedTier = chosen;

  var rawFare = getBaseJordanianFare();
  if (!(rawFare > 0)) { window.tripPrice = null; document.querySelectorAll('#ylFareVal').forEach(function (e) { e.textContent = 'عم نحسب السعر'; }); return; }
  var finalFare = chosen === 'standard'
    ? rr2(rawFare * (Number(window.tierMultiplier) || 1.3))
    : rr2(rawFare); // الحد الأدنى من الإعدادات انحسب جوّا getBaseJordanianFare

  window.tripPrice = finalFare;

  var bCar = document.getElementById('tierCar');
  var bEco = document.getElementById('tierEco');
  if (bCar && bEco) {
    bCar.style.border = chosen === 'standard' ? '2px solid #E50920' : '1.5px solid #e5e7eb';
    bCar.style.background = chosen === 'standard' ? '#FFF0F1' : '#fff';
    bEco.style.border = chosen === 'economy' ? '2px solid #E50920' : '1.5px solid #e5e7eb';
    bEco.style.background = chosen === 'economy' ? '#FFF0F1' : '#fff';
  }

  var fv = document.getElementById('ylFareVal');
  if (fv) {
    fv.textContent = rrMoney(finalFare) + (window.ylLang === 'en' ? ' JOD' : ' دينار');
  }
  return finalFare;
}

window.activateSecondTier = function(multiplier){
  if (typeof multiplier === 'number' && multiplier > 0) {
    window.tierMultiplier = multiplier;
  }
  return applyTierAndFare('standard');
};

document.addEventListener('click', function(e){
  var carBtn = e.target.closest('#tierCar, [data-tier="standard"]');
  if (carBtn) {
    setTimeout(function(){ applyTierAndFare('standard'); }, 0);
  }
  var ecoBtn = e.target.closest('#tierEco, [data-tier="economy"]');
  if (ecoBtn) {
    setTimeout(function(){ applyTierAndFare('economy'); }, 0);
  }
});

// === HIDE CAR TIER ===
(function(){
  var st = document.createElement('style');
  st.textContent = '#tierCar{display:none !important}#tierEco{flex:1 1 100% !important}';
  document.head.appendChild(st);
})();

// === HIDE SHEET UNTIL DEST ===
(function(){
  var st = document.createElement('style');
  st.textContent = '#sheet{display:none !important}body.has-dest #sheet{display:block !important}';
  document.head.appendChild(st);
  // (الحالتين: في وجهة أو بدون وجهة) — فحص واحد بدل اتنين، وبيوقف لما التطبيق بالخلفية
  setInterval(function(){
    if(document.hidden)return;
    document.body.classList.toggle('has-dest', (!!window.destLatLng || window.noDestination === true || window.activeRide === true));
  }, 300);
})();

// === no price when no destination ===
(function(){var c=document.createElement('style');c.textContent='#ylFareVal.approx::after{content:" تقريباً";font-size:.72em;font-weight:600;opacity:.75}';document.head.appendChild(c);})();
setInterval(function(){
  if(document.hidden)return; // التطبيق بالخلفية: ما في داعي
  document.querySelectorAll('#ylFareVal').forEach(function(el){
    var p=el.parentElement;
    var mt=el.textContent.trim(),isMeter=mt==='حسب العداد'||mt==='By meter';
    if(window.noDestination===true&&!isMeter)el.textContent='حسب العداد';
    el.classList.toggle('approx',window.noDestination!==true&&/\d/.test(el.textContent));
    el.classList.toggle('txt',!/\d/.test(el.textContent));
    if(!el.dataset.obs){el.dataset.obs=1;
      new MutationObserver(function(){var t=el.textContent.trim();if(window.noDestination===true&&t!=='حسب العداد'&&t!=='By meter')el.textContent='حسب العداد';}).observe(el,{childList:true,characterData:true,subtree:true});}
  });
},300);

// === BACK: undo destination step ===
(function () {
  var pushed = false, prev = '';
  function key() { return window.destLatLng ? 'd' : (window.noDestination === true ? 'n' : ''); }
  function undo() {
    pushed = false;
    window.rrUndoDest();
  }
  setInterval(function () {
    if (document.hidden) return;
    var k = key();
    if (k !== '' && prev === '') {
      setTimeout(function () {
        if (key() !== '' && !pushed && window.Back) { pushed = true; Back.push('order', undo); }
      }, 400);
    } else if (k === '' && prev !== '' && pushed) {
      pushed = false;
      if (window.Back) Back.pop('order');
    }
    prev = k;
  }, 250);
})();

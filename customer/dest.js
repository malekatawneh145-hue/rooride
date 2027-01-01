(function(){
  var css=document.createElement('style');
  css.textContent='#dest{display:none;position:fixed;inset:0;z-index:99999;background:var(--ivory,#F4F5F7);direction:rtl;font-family:Cairo,sans-serif;overflow:auto}'+
    '#dest .h{display:flex;align-items:center;gap:14px;padding:calc(14px + env(safe-area-inset-top)) 16px 6px;font:800 21px Cairo;color:var(--ink)}'+
    '#dest .h #dback{font-size:24px;cursor:pointer}'+
    '#dest .box{position:relative;margin:10px 14px 6px;padding:6px 14px;border-radius:18px;background:#fff;box-shadow:0 6px 22px rgba(0,0,0,.12)}'+
    '#dest .row{display:flex;align-items:center;gap:12px;padding:8px 0}'+
    '#dest .row input{flex:1;border:0;background:transparent;outline:0;font:700 17px Cairo;color:var(--ink);min-width:0;padding:6px 0}'+
    '#dest .row input::placeholder{color:#A69C96;font-weight:600}'+
    '#dest .dot{width:12px;height:12px;border-radius:50%;background:#087443;box-shadow:0 0 0 4px #E3F4EB;flex:none;margin:0 4px}'+
    '#dest .sq{width:12px;height:12px;border-radius:3px;background:var(--red);box-shadow:0 0 0 4px var(--red-soft);flex:none;margin:0 4px}'+
    '#dest .ln{position:absolute;right:23px;top:44px;bottom:44px;border-right:2px dotted #CFC5BF}'+
    '#dest .sep{height:1px;background:var(--line,#eee);margin-right:32px}'+
    '#dest .clr{border:0;background:#EEF2EF;color:#7A706A;width:28px;height:28px;border-radius:50%;font:700 14px Cairo;cursor:pointer;flex:none;display:none}'+
    '#dest .pin{border:0;background:#E50920;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;flex:none;display:grid;place-items:center;font:700 14px Cairo;transition:transform .15s}'+
    '#dest .pin:active{transform:scale(.92)}'+
    '#dest .pin.spin svg{animation:yl-pin-spin 1s linear infinite}'+
    '@keyframes yl-pin-spin{to{transform:rotate(360deg)}}'+
    '#dest .row input:not(:placeholder-shown)+.clr{display:block}'+
    '#dest .sec{margin:14px 14px 0;background:#fff;border-radius:18px;box-shadow:0 2px 12px rgba(0,0,0,.06);overflow:hidden}'+
    '#dest .ttl{margin:18px 22px 6px;font:800 14px Cairo;color:var(--muted)}'+
    '#dest .opt{display:flex;align-items:center;gap:14px;padding:13px 16px;cursor:pointer;border-bottom:1px solid var(--line,#eee)}'+
    '#dest .opt:last-child{border-bottom:0}'+
    '#dest .opt:active{background:var(--brand-soft)}'+
    '#dest .opt .i{width:42px;height:42px;border-radius:12px;background:var(--brand-soft);display:grid;place-items:center;color:var(--brand);flex:none}'+
    '#dest .opt .t{flex:1;min-width:0}'+
    '#dest .opt b{display:block;font:800 16px Cairo;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '#dest .opt small{display:block;font:600 13px Cairo;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '#dest #dresults{margin:10px 14px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.06)}'+
    '#dest #dresults:empty{display:none}'+
    '#dest #dresults>div>div{padding:13px 16px!important;border-bottom:1px solid var(--line,#eee)!important;line-height:1.6}'+
    '#dest.typing #dhome{display:none}'+
    '#mapPickerBar{display:none;position:fixed;left:12px;right:12px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:100000;background:#fff;padding:12px;border-radius:18px;box-shadow:0 4px 18px rgba(0,0,0,.22);direction:rtl;font-family:Cairo,sans-serif}'+
    '#mapPickerPin{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-100%);z-index:100000;pointer-events:none}'+
    '#confirmMapPinBtn{width:100%;height:50px;border:0;border-radius:14px;background:#E50920;color:#fff;font:700 17px Cairo;cursor:pointer}';
  // ترتيب الشاشة: العنوان بالنص، والاختيارات المهمة فوق، والأماكن بأسطر أنحف
  css.textContent+='html #dest .h{position:relative;justify-content:center;min-height:56px;padding:calc(10px + env(safe-area-inset-top)) 60px 4px;font:800 21px Cairo}'+
    'html #dest .h #dback{position:absolute;inset-inline-start:10px;bottom:4px;width:48px;height:48px;border:0;background:none;color:var(--ink);display:grid;place-items:center;padding:0}'+
    'html #dest .box{margin:6px 16px 0;padding:6px 12px;border-radius:20px;box-shadow:0 4px 18px rgba(20,24,31,.08)}'+
    'html #dest .row{min-height:52px;padding:0}html #dest .ln{right:auto;inset-inline-start:21px;top:40px;bottom:40px}html #dest .sep{margin:0;margin-inline-start:32px}'+
    'html #dest .row input::placeholder{color:#6B7280}'+
    'html #dest .qk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin:12px 16px 0}'+
    'html #dest .qk .opt{position:relative;gap:10px;min-height:64px;padding:8px 12px;border:0;border-radius:16px;background:var(--card,#fff);box-shadow:0 2px 10px rgba(20,24,31,.06)}'+
    'html #dest .qk .opt .i{width:38px;height:38px;border-radius:12px;background:#ECEEF1}html #dest .qk .opt b{font-size:15px}html #dest .qk .opt small{font-size:12px}html #dest .opt small:empty{display:none}html #dest .qk .opt:not(.sv)[data-add] small{color:#B90718;font-weight:700}html #dest [data-add]:not(.sv) small::before{content:"";display:inline-block;width:11px;height:11px;margin-inline-end:5px;vertical-align:-1px;background:linear-gradient(currentColor,currentColor) center/11px 2px no-repeat,linear-gradient(currentColor,currentColor) center/2px 11px no-repeat}html.yl-dark #dest .qk .opt:not(.sv)[data-add] small{color:#FF9AA3}'+
    'html #dest #dmap .i{background:#FDECEE;color:#E50920}html #dest #dmap b,html #dest .qk .opt b{white-space:normal;line-height:1.35}'+
    'html #dest .opt .ed{flex:none;width:36px;height:44px;border:0;background:none!important;padding:0;display:grid;place-items:center;cursor:pointer}'+
    'html #dest .qk .opt .ed{position:absolute;inset-inline-end:2px;top:50%;transform:translateY(-50%);width:40px;height:48px}html #dest .qk .opt.sv .t{padding-inline-end:28px}html #dest .ttl{margin:18px 22px 8px}html #dest .sec{margin:12px 16px 0;border-radius:18px;box-shadow:0 2px 10px rgba(20,24,31,.06)}html #dest .ttl+.sec{margin-top:0}html #dest #dsFav:empty{display:none}'+
    'html #dest .sec .opt{min-height:54px;padding:6px 14px;gap:12px}html #dest .sec .opt .i{width:34px;height:34px;border-radius:50%;background:#ECEEF1;color:#5B6270}html #dest .sec .opt .i svg{width:19px;height:19px}html #dest .sec .opt b{font-size:15.5px;font-weight:700}'+
    'html #dest #dhome{padding-bottom:calc(20px + env(safe-area-inset-bottom))}'+
    'html.yl-dark #dest .qk .opt{background:#1E2125}html.yl-dark #dest .qk .opt .i,html.yl-dark #dest .sec .opt .i{background:#2A2E34;color:#EDEFF2}html.yl-dark #dest .row input::placeholder{color:#A9AFB9}html.yl-dark #dest #dmap .i{background:#3A2126;color:#FF7A86}html.yl-dark #dest .opt .ed{background:none!important}@media(max-width:350px){html #dest .qk{margin-inline:12px;gap:8px}html #dest .qk .opt{padding:8px;gap:8px}html #dest .qk .opt .i{width:32px;height:32px}html #dest .qk .opt b{font-size:13.5px}html #dest .qk .opt small{font-size:11.5px}}html[dir=ltr] #dest #dback svg,html.yl-en #dest #dback svg{transform:scaleX(-1)}';
  document.head.appendChild(css);

  function opt(id,icon,title,sub){return '<div class="opt" id="'+id+'"><span class="i">'+icon+'</span><span class="t"><b>'+title+'</b><small>'+sub+'</small></span></div>';}
  var o=document.createElement('div');
  o.id='dest';
  o.innerHTML=
    '<div class="h"><button type="button" id="dback" aria-label="رجوع"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span>الوجهة</span></div>'+
    '<div class="box"><span class="ln"></span>'+
      '<div class="row"><span class="dot"></span><input id="dpick" placeholder="حدد مكان الانطلاق"><button type="button" class="pin" id="pickPin" aria-label="تحديث موقعي" title="تحديث موقعي"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="4"/></svg></button><button type="button" class="clr" id="clearPick" aria-label="مسح">✕</button></div>'+
      '<div class="sep"></div>'+
      '<div class="row"><span class="sq"></span><input id="dq" placeholder="إلى أين تريد الذهاب؟"><button type="button" class="clr" id="clearDest" aria-label="مسح">✕</button></div>'+
    '</div>'+
    '<div id="dresults"></div>'+
    '<div id="dhome">'+
      '<div class="qk">'+opt('dmap',ylIco('map'),'اختار من الخريطة','حدد الموقع بدقة')+opt('dskip',ylIco('meter'),'بدون وجهة','')+'</div>'+
      '<div class="qk">'+opt('dsHome',ylIco('home'),'البيت','')+opt('dsWork',ylIco('work'),'الشغل','')+'</div>'+
      '<div id="dsFav" class="sec"></div>'+
      '<div id="drecentW" style="display:none"><div class="ttl rch"><span>آخر الأماكن</span><button type="button" id="drclr">مسح الكل</button></div><div class="sec" id="drecent"></div></div>'+
    '</div>';
  document.body.appendChild(o);

  var pinEl=document.createElement('div');
  pinEl.id='mapPickerPin';
  pinEl.innerHTML='<svg width="34" height="44" viewBox="0 0 28 38" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="#171717" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>';
  document.body.appendChild(pinEl);

  var barEl=document.createElement('div');
  barEl.id='mapPickerBar';
  barEl.innerHTML=
    '<div id="mapPickerAsk"><b></b><span></span></div>'+
    '<div id="mapPickerAddr" style="font-size:14px;font-weight:700;margin-bottom:8px;text-align:center;color:#1d1d1f">حرّك الخريطة لتحديد الموقع</div>'+
    '<button type="button" id="confirmMapPinBtn">تأكيد</button>'+
    '<button type="button" id="editMapPinBtn">تعديل المكان</button>'+
    '<button type="button" id="cancelMapPinBtn" style="width:100%;margin-top:6px;height:40px;border:0;background:none;color:#6b6b6b;font:600 15px Cairo;cursor:pointer">إلغاء</button>';
  document.body.appendChild(barEl);

  var mainQ=document.getElementById('q');
  var mainPick=document.getElementById('pickupInput');
  var dpick=document.getElementById('dpick');
  var dq=document.getElementById('dq');
  var pickerMode=null; // 'pickup' or 'dest'

  function showOverlay(focusField){
    if(mainPick&&mainPick.value)dpick.value=mainPick.value;
    if(mainQ&&mainQ.value)dq.value=mainQ.value;
    o.style.display='block'; window.Back&&Back.push('dest',hideOverlay);
    setTimeout(function(){
      if(focusField==='pickup')dpick.focus();
      else dq.focus();
    },80);
  }

  window.openDest=function(){
    showOverlay('dest');
    // أول ما تفتح الشاشة: لو ما في موقع ولا الزبون كتب، منطلب GPS تلقائياً (بصمت)
    var d=document.getElementById('dpick');
    if(d && !d.value.trim() && !window.pickupLatLng){
      var b=document.getElementById('pickPin');
      if(b) b.click();
    } else if(d && !d.value.trim() && window.pickupLatLng){
      d.value='موقعي الحالي';
    }
  };
  function hideOverlay(){
    o.style.display='none'; window.Back&&Back.pop('dest');
    if(typeof window.hideSuggestions==='function')window.hideSuggestions();
  }

  function saveKind(){return pickerMode&&pickerMode.indexOf('save:')===0?pickerMode.slice(5):null;}
  function placeName(k){if(k==='home')return 'البيت';if(k==='work')return 'الشغل';try{return (JSON.parse(localStorage.getItem('rr_saved_names')||'{}')[k])||'المكان'}catch(e){return 'المكان'}}
  function startMapPicker(mode){
    var wasOpen=o.style.display==='block';
    if(pickerMode&&window.Back)Back.pop('picker');
    pickerMode=mode;document.body.classList.add('picking');
    // نبدّل صفحة "وين رايح" بالدبوس بنفس خطوة الرجوع (مشان زر الرجوع بالموبايل)
    if(wasOpen){o.style.display='none';if(window.hideSuggestions)hideSuggestions();window.Back&&Back.swap('dest','picker',stopMapPicker);}
    else window.Back&&Back.push('picker',stopMapPicker);
    pinEl.style.display='block';
    barEl.style.display='block';
    var sk=saveKind();
    document.getElementById('confirmMapPinBtn').textContent=sk?'احفظ مكان '+placeName(sk)+' ✓':window.ylLang==='en'?'Confirm':'تأكيد';
    if(window.map){
      if(sk){
        var sv=readSaved(),start=sv[sk]||window.pickupLatLng;
        if(start)window.map.setView(start,17);
      }
      var c=window.map.getCenter();
      if(sk)document.getElementById('mapPickerAddr').textContent='حرّك الخريطة لحد ما الدبوس يوقف على '+placeName(sk);
      else showAddr();
    }
  }
  // حفظ البيت/الشغل: دبوس ثابت بالنص والزبون بيحرك الخريطة من تحته
  window.savePlaceOnMap=function(k){startMapPicker('save:'+k);};
  // أي مكان بيختاره (بيت، شغل، مفضلة، آخر الأماكن، بحث): بيشوفه على الخريطة وبيأكده، وبعدها تفاصيل الرحلة
  // المكان ثابت وبس للمشاهدة. "تعديل المكان" بتفتح تحريك الدبوس
  var edit=false,chkM=null;
  function unlock(){if(chkM&&window.map)window.map.removeLayer(chkM);chkM=null;}
  var chk=null,touched=false; // touched: حرّك الخريطة بإيده. ما لمسها = المكان اللي اختاره بالزبط
  ['pointerdown','touchstart','wheel'].forEach(function(t){var m=document.getElementById('map');if(m)m.addEventListener(t,function(){if(pickerMode)touched=true},{passive:true,capture:true})});
  function metres(a,b){var r=Math.PI/180,x=(b[1]-a[1])*Math.cos(a[0]*r),y=b[0]-a[0];return Math.sqrt(x*x+y*y)*111320;}
  window.rrCheckDest=function(name,ll,key){
    ll=[+(ll.lat!==undefined?ll.lat:ll[0]),+(ll.lng!==undefined?ll.lng:ll[1])];
    if(!window.map){window.noDestination=false;if(window.setDest)window.setDest(ll);if(mainQ)mainQ.value=name;dq.value=name;return;}
    window.noDestination=false;
    startMapPicker('dest');touched=edit=false;chk={n:name,ll:ll,key:key||null};
    window.map.stop&&window.map.stop();window.map.invalidateSize({animate:false});window.map.setView(ll,17,{animate:false});
    unlock();pinEl.style.display='none';chkM=window.L.marker(ll,{interactive:false,icon:window.createDestIcon()}).addTo(window.map);
    showAsk();showAddr();
    // مقفول: المكان بنص الجزء الظاهر فوق اللوحة (العرض بس، التأكيد بياخد المكان نفسه)
    var mm=window.map,bh=innerHeight-barEl.getBoundingClientRect().top;if(mm.project&&bh>0)mm.setView(mm.unproject(mm.project(ll,17).add([0,(bh-44)/2]),17),17,{animate:false});
  };
  function atChk(){if(!chk)return false;if(!edit||!touched)return true;var c=window.map.getCenter();return metres(chk.ll,[c.lat,c.lng])<20;}
  function showAsk(){
    var k=document.getElementById('mapPickerAsk'),on=!!chk;k.style.display=on?'block':'none';document.getElementById('editMapPinBtn').style.display=on&&!edit?'block':'none';if(!on)return;
    var same=atChk();k.firstChild.textContent=same?chk.n:'مكان جديد';k.lastChild.textContent=!edit?'هل هذا هو المكان الصحيح؟':same?'حرّك الخريطة حتى يصبح الدبوس على المكان الصحيح':'الدبوس على المكان الجديد';
  }
  window.pickPickupOnMap=function(){startMapPicker('pickup');};

  // اسم الشارع تحت الدبوس (بنستنى توقف الخريطة شوي قبل ما نسأل عن الاسم)
  var addrT=null;
  function showAddr(){
    var fix=!!chk&&!edit,at=function(){var g=window.map.getCenter();return fix?{lat:chk?chk.ll[0]:0,lng:chk?chk.ll[1]:0}:g};
    var c=at(),box=document.getElementById('mapPickerAddr');
    box.textContent=window.nearHood?window.nearHood(c.lat,c.lng):'مكان على الخريطة';
    clearTimeout(addrT);
    addrT=setTimeout(function(){
      if(!pickerMode||saveKind()||!window.placeName)return;
      var k=c.lat.toFixed(4)+','+c.lng.toFixed(4);
      window.placeName(c.lat,c.lng).then(function(n){var d=at();if(fix!==(!!chk&&!edit))return;if(pickerMode&&!saveKind()&&d.lat.toFixed(4)+','+d.lng.toFixed(4)===k)box.textContent=n;});
    },700);
  }
  function stopMapPicker(){
    if(pickerMode&&window.Back)Back.pop('picker');
    pickerMode=null;document.body.classList.remove('picking');
    pinEl.style.display='none';
    barEl.style.display='none';
    unlock();edit=false;if(chk){chk=null;if(!window.destLatLng){if(window.rrUndoDest)rrUndoDest();else{if(mainQ)mainQ.value='';dq.value='';}}}showAsk();
  }

  function bindPickerMove(m){
    m.on('move',function(){
      if(!pickerMode||saveKind()||(chk&&!edit))return;
      showAddr();showAsk();
    });
  }
  if(window.map&&window.map.on)bindPickerMove(window.map);
  else{var pm=window.onMapReady;window.onMapReady=function(m){if(pm)pm(m);if(m&&m.on)bindPickerMove(m)};}

  document.getElementById('editMapPinBtn').onclick=function(){
    if(!chk)return;edit=true;touched=false;unlock();pinEl.style.display='block';
    window.map.stop&&window.map.stop();window.map.setView(chk.ll,17,{animate:false});showAsk();showAddr();
  };
  document.getElementById('confirmMapPinBtn').onclick=function(){
    if(!pickerMode||!window.map){stopMapPicker();return;}
    var c=window.map.getCenter();
    var ll=[c.lat,c.lng];
    var shown=document.getElementById('mapPickerAddr').textContent;
    var txt=shown&&!/حرّك/.test(shown)?shown:(window.nearHood?window.nearHood(c.lat,c.lng):'مكان على الخريطة');
    var sk=saveKind();
    if(sk){
      if(window.setSavedPlace)window.setSavedPlace(sk,ll);
      else try{var sv=readSaved();sv[sk]=ll;localStorage.setItem('rr_saved',JSON.stringify(sv))}catch(e){}
      drawSaved();if(window.ylHomeDraw)ylHomeDraw();
      if(window.toast)toast('انحفظ مكان '+placeName(sk));
      if(document.getElementById('msg'))document.getElementById('msg').textContent='انحفظ مكان '+placeName(sk);
    }else if(pickerMode==='pickup'){
      if(typeof window.setPick==='function')window.setPick(ll);
      if(mainPick){mainPick.style.display='block';mainPick.value=txt;}
      dpick.value=txt;
      if(document.getElementById('msg'))document.getElementById('msg').textContent='تم تحديد موقع بداية الرحلة';
    }else{
      window.noDestination=false;
      var was=chk;
      if(was&&atChk()){txt=was.n;ll=was.ll;}
      else if(was&&was.key&&window.ylAsk){ // البيت كان محفوظ غلط: منعرض نصلّحه
        ylAsk('هل تريد حفظ المكان الجديد بدل القديم؟','نعم، احفظه','لهذه الرحلة فقط').then(function(y){if(!y)return;if(window.setSavedPlace)window.setSavedPlace(was.key,ll);drawSaved();if(window.ylHomeDraw)ylHomeDraw();if(window.toast)toast('تم حفظ المكان الجديد');});
      }
      if(was&&!was.key&&window.addRecent)window.addRecent(txt,ll);
      if(mainQ)mainQ.value=txt;
      dq.value=txt;
      if(typeof window.setDest==='function')window.setDest(ll);
      if(document.getElementById('msg'))document.getElementById('msg').textContent='';
    }
    stopMapPicker();
  };

  if(mainQ){
    mainQ.setAttribute('readonly','');
    mainQ.addEventListener('click',function(e){
      e.preventDefault();
      e.stopPropagation();
      showOverlay('dest');
    },true);
  }
  if(mainPick){
    mainPick.addEventListener('click',function(e){
      e.preventDefault();
      e.stopPropagation();
      showOverlay('pickup');
    },true);
  }

  document.getElementById('dback').onclick=hideOverlay;
  document.getElementById('cancelMapPinBtn').onclick=stopMapPicker;

  document.getElementById('pickPin').onclick=function(){
    var b=document.getElementById('pickPin');
    if(b.classList.contains('spin'))return;
    b.classList.add('spin');
    // تحديث الموقع: الزبون كبس الدبوس
    function done(ok){ b.classList.remove('spin'); if(ok&&window.toast)toast('تم تحديث موقعك'); else if(!ok&&window.toast)toast('ما قدرنا نجيب موقعك. تأكد من تفعيل GPS'); }
    if(!navigator.geolocation){done(false);return;}
    navigator.geolocation.getCurrentPosition(function(p){
      // الزبون خلال الـ15 ثانية ممكن يكون كتب عنوان تاني أو اختار اقتراح. ما نلمس الإحداثيات ولا الدبوس ولا نطلّع رسالة
      var cur=dpick.value.trim();
      if(cur&&cur!=='موقعي الحالي'){ b.classList.remove('spin'); return; }
      var ll=[p.coords.latitude,p.coords.longitude];
      if(window.setPick)window.setPick(ll);window._pickGps={at:Date.now()};
      if(window.map){if(window.map.flyTo)window.map.flyTo(ll,16,{duration:.8});else window.map.setView(ll,16);}
      dpick.value='موقعي الحالي'; if(mainPick)mainPick.value='موقعي الحالي';
      done(true);
    },function(){ done(false); },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  };
  document.getElementById('clearPick').onclick=function(){
    dpick.value='';
    if(mainPick)mainPick.value='';
    if(typeof window.setPick==='function')window.setPick(null);
    dpick.focus();o.classList.remove('typing');if(window.hideSuggestions)hideSuggestions();
  };

  document.getElementById('clearDest').onclick=function(){
    dq.value='';
    if(mainQ)mainQ.value='';
    window.noDestination=false;
    if(typeof window.setDest==='function')window.setDest(null);
    dq.focus();o.classList.remove('typing');if(window.hideSuggestions)hideSuggestions();
  };

  var lastFocus=dq;
  dpick.addEventListener('focus',function(){lastFocus=dpick;});
  dq.addEventListener('focus',function(){lastFocus=dq;});
  function typing(){o.classList.toggle('typing',!!(lastFocus.value||'').trim());}
  dpick.addEventListener('input',typing);
  dq.addEventListener('input',typing);
  dpick.addEventListener('input',function(){
    if(mainPick){mainPick.style.display='block';mainPick.value=dpick.value;}
    if(typeof window.runSearch==='function')window.runSearch(dpick);
  });

  dq.addEventListener('input',function(){
    window.noDestination=false;
    if(mainQ)mainQ.value=dq.value;
    if(typeof window.runSearch==='function')window.runSearch(dq);
  });

  document.getElementById('dmap').onclick=function(){
    var target=lastFocus===dpick?'pickup':'dest';
    startMapPicker(target);
  };

  document.getElementById('dskip').onclick=function(){
    window.noDestination=true;
    if(typeof window.setDest==='function')window.setDest(null);
    if(mainQ)mainQ.value='بدون وجهة محددة';
    dq.value='';
    hideOverlay();
    var fv=document.getElementById('ylFareVal');if(fv)fv.textContent='حسب العداد';
    if(document.getElementById('msg'))document.getElementById('msg').textContent='';
  };

  window.closeDest=function(){if(o.style.display==='block')hideOverlay();};

  // أماكني: البيت والشغل
  function readSaved(){try{return JSON.parse(localStorage.getItem('rr_saved')||'{}')}catch(e){return {}}}
  function drawSaved(){
    var sv=readSaved();
    document.querySelector('#dsHome small').textContent=sv.home?'':'أضف المكان';
    document.querySelector('#dsWork small').textContent=sv.work?'':'أضف المكان';
    ['home','work'].forEach(function(k){
      var row=document.getElementById(k==='home'?'dsHome':'dsWork'),b=row.querySelector('.ed');
      if(!b){
        b=document.createElement('button');b.type='button';b.className='ed';b.innerHTML=ylIco('edit',18);b.setAttribute('aria-label','تعديل');
        b.onclick=function(e){e.stopPropagation();window.savePlaceOnMap(k);};
        row.appendChild(b);
      }
      b.style.display=sv[k]?'':'none';row.classList.toggle('sv',!!sv[k]);row.dataset.add='';
    });
    // الأماكن المفضلة الزيادة (غير البيت والشغل)
    var fv=document.getElementById('dsFav');fv.innerHTML='';
    Object.keys(sv).filter(function(k){return k.indexOf('fav_')===0&&sv[k]}).forEach(function(k){
      var w=document.createElement('div');w.innerHTML=opt('ds_'+k,ylIco('star'),'','اضغط وروح لهون');var o=w.firstChild;
      o.querySelector('b').textContent=placeName(k);
      o.onclick=function(){useSaved(k)};fv.appendChild(o);
    });
  }
  function useSaved(k){
    var sv=readSaved(),name=placeName(k);
    if(!sv[k])return window.savePlaceOnMap(k); // بيسكّر الصفحة لحاله
    if(sv[k]){
      rrCheckDest(name,sv[k],k);
    }else window.savePlaceOnMap(k);
  }
  document.getElementById('dsHome').onclick=function(){useSaved('home');};
  document.getElementById('dsWork').onclick=function(){useSaved('work');};

  // آخر الأماكن اللي رحتلها
  function readRecent(){try{return JSON.parse(localStorage.getItem('rr_recent')||'[]')}catch(e){return []}}
  // اللي حذفه الزبون: بيختفي حتى لو إجا من السيرفر (رحلاته نفسها ما بتنمسح). بيرجع بس إذا اختار المكان من جديد
  function hidden(){try{return JSON.parse(localStorage.getItem('rr_recent_hide')||'[]')}catch(e){return []}}
  function setHidden(h){try{localStorage.setItem('rr_recent_hide',JSON.stringify(h.slice(-60)))}catch(e){}}
  function dropRecent(names){
    try{localStorage.setItem('rr_recent',JSON.stringify(readRecent().filter(function(x){return names.indexOf(x.n)<0})))}catch(e){}
    setHidden(hidden().filter(function(n){return names.indexOf(n)<0}).concat(names));
    drawRecent();if(window.ylHomeDraw)ylHomeDraw();
  }
  document.getElementById('drclr').onclick=function(){
    (window.ylAsk?ylAsk('هل تريد مسح كل آخر الأماكن؟','مسح','رجوع'):Promise.resolve(confirm('هل تريد مسح كل آخر الأماكن؟'))).then(function(y){
      if(y)dropRecent(readRecent().concat(srvRecent||[]).map(function(x){return x.n}).filter(function(n,i,a){return a.indexOf(n)===i}));
    });
  };
  window.addRecent=function(name,ll){
    if(!name||!ll)return;
    setHidden(hidden().filter(function(n){return n!==name}));
    var r=readRecent().filter(function(x){return x.n!==name});
    r.unshift({n:name,ll:[+ll[0],+ll[1]]});
    try{localStorage.setItem('rr_recent',JSON.stringify(r.slice(0,5)))}catch(e){}
  };
  // من السيرفر كمان (آخر وجهات الزبون)، مشان القائمة ما تضيع إذا غيّر موبايله
  var srvRecent=null;
  function loadSrvRecent(){
    if(srvRecent||!window.sb)return;srvRecent=[];
    sb.rpc('my_recent_places').then(function(r){
      if(!Array.isArray(r.data)||!r.data.length)return;
      srvRecent=r.data.filter(function(x){return x&&x.n&&x.ll&&isFinite(+x.ll[0])&&isFinite(+x.ll[1])});
      drawRecent();if(window.ylHomeDraw)ylHomeDraw();
    },function(){});
  }
  function allRecent(){
    var seen={},out=[];hidden().forEach(function(n){seen[n]=1});
    readRecent().concat(srvRecent||[]).forEach(function(x){if(!seen[x.n]&&out.length<5){seen[x.n]=1;out.push(x)}});
    return out;
  }
  function goRecent(x){
    rrCheckDest(x.n,x.ll);
  }
  // للشاشة الرئيسية (home.js)
  window.ylPlaces={saved:readSaved,recent:allRecent,go:goRecent,use:useSaved};
  function drawRecent(){
    loadSrvRecent();
    var r=allRecent(),box=document.getElementById('drecent');
    box.innerHTML='';
    document.getElementById('drecentW').style.display=r.length?'block':'none';
    r.forEach(function(x){
      var d=document.createElement('div');d.className='opt';
      var i=document.createElement('span');i.className='i';i.innerHTML=ylIco('clock');
      var t=document.createElement('span');t.className='t';
      var b=document.createElement('b');b.textContent=x.n;t.appendChild(b);
      var z=document.createElement('button');z.type='button';z.className='rx';z.setAttribute('aria-label',(window.ylLang==='en'?'Remove ':'حذف ')+x.n);z.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      z.onclick=function(e){e.stopPropagation();dropRecent([x.n])};
      d.append(i,t,z);
      d.onclick=function(){goRecent(x)};
      box.appendChild(d);
    });
  }
  // آخر الأماكن من السيرفر بعد الدخول، لتبيّن بالرئيسية
  if(window.sb)sb.auth.onAuthStateChange(function(e,s){if(s)setTimeout(loadSrvRecent,1500)});
  var _show=showOverlay;
  showOverlay=function(f){// برحلة ما في "بدون وجهة": السيرفر ما بيقبلها
    var cg=!!(window.ylChangingDest&&window.activeRide);document.getElementById('dskip').style.display=cg?'none':'';document.getElementById('dmap').style.gridColumn=cg?'1/-1':'';drawSaved();drawRecent();document.getElementById('dresults').style.display='none';_show(f);typing();};
})();

// تتبع حي للزبون أثناء الرحلة: خط المسار + الخريطة تتبع السيارة
(function () {
  var line = null, following = true, destLL = null, lastFetch = 0, fetchKey = '';
  var MIN_REROUTE_M = 150, MIN_REROUTE_MS = 20000;
  var recenterBtn = null;
  var prevStep = window.ylRideStep;

  function dist(a, b) {
    if (!a || !b) return 9e9;
    var R = 6371000, rad = Math.PI / 180;
    var dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }

  function nearestOnLine(pt, coords) {
    if (!coords || coords.length < 2) return 9e9;
    var best = 9e9;
    for (var i = 0; i < coords.length - 1; i++) {
      var a = coords[i], b = coords[i + 1];
      var dx = b[1] - a[1], dy = b[0] - a[0], len2 = dx * dx + dy * dy;
      if (len2 === 0) { best = Math.min(best, dist(pt, a)); continue; }
      var t = Math.max(0, Math.min(1, ((pt[1] - a[1]) * dx + (pt[0] - a[0]) * dy) / len2));
      best = Math.min(best, dist(pt, [a[0] + dy * t, a[1] + dx * t]));
    }
    return best;
  }

  function clearLine() {
    if (line && line._l && window.map) { try { map.removeLayer(line._l); } catch (e) {} }
    line = null;
  }

  function drawOSRM(from, to) {
    var key = from[0].toFixed(4) + ',' + from[1].toFixed(4) + '>' + to[0].toFixed(4) + ',' + to[1].toFixed(4);
    if (key === fetchKey && line) return;
    if (Date.now() - lastFetch < MIN_REROUTE_MS) return;
    fetchKey = key; lastFetch = Date.now();
    var ctl = window.AbortController ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    fetch('https://router.project-osrm.org/route/v1/driving/' + from[1] + ',' + from[0] + ';' + to[1] + ',' + to[0] + '?overview=full&geometries=geojson', ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(tm);
        if (fetchKey !== key) return;
        var r = d && d.routes && d.routes[0];
        if (!r) return;
        clearLine();
        line = { _coords: r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }) }; window.ylPlan = r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
        // الطريق من السيارة للوجهة. اللي انمشى منه بينقص مع الحركة
        line._l = L.polyline(line._coords, { color: '#1565F5', weight: 6, opacity: .55, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
      })
      .catch(function () { clearTimeout(tm); if (fetchKey === key) { fetchKey = ''; lastFetch = Date.now() - MIN_REROUTE_MS + 6000; } }); // ما ردّت: محاولة بعد 6 ثواني
  }

  // بيشيل من الخط الجزء اللي صار ورا السيارة
  function cutLine(p) {
    if (!line || !line._l) return;
    var c = line._coords, kx = Math.cos(p[0] * Math.PI / 180), bi = 0, bd = 1e9;
    for (var i = 1; i < c.length; i++) {
      var ax = (c[i - 1][1] - p[1]) * kx, ay = c[i - 1][0] - p[0], dx = (c[i][1] - c[i - 1][1]) * kx, dy = c[i][0] - c[i - 1][0], l = dx * dx + dy * dy, u = l ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)) : 0, d = Math.hypot(ax + u * dx, ay + u * dy);
      if (d < bd) { bd = d; bi = i; }
    }
    if (bi) line._l.setLatLngs([p].concat(c.slice(bi)));
  }

  function ensureRecenter() {
    if (recenterBtn) return;
    recenterBtn = document.createElement('button');
    recenterBtn.type = 'button';
    recenterBtn.setAttribute('aria-label', 'تتبع السيارة');
    recenterBtn.style.cssText = 'display:none;position:fixed;left:50%;transform:translateX(-50%);z-index:1001;border:0;border-radius:999px;background:#fff;color:var(--brand,#E50920);box-shadow:0 2px 10px rgba(0,0,0,.18);padding:8px 16px;font:700 14px Cairo,sans-serif;cursor:pointer';
    recenterBtn.innerHTML = ylIco('pin',16) + ' تتبع السيارة';
    recenterBtn.onclick = function () { following = true; recenterBtn.style.display = 'none'; };
    document.body.appendChild(recenterBtn);
  }

  function onUserInteract() {
    if (!following) return;
    following = false;
    ensureRecenter();
    if (recenterBtn) {
      var sh = document.getElementById('sheet');
      recenterBtn.style.bottom = ((sh ? (innerHeight - sh.getBoundingClientRect().top) : 200) + 16) + 'px';
      recenterBtn.style.display = 'block';
    }
  }

  var dragBound = false;
  function bindDrag() {
    if (dragBound || !window.map || !window.map.on) return;
    dragBound = true;
    map.on('dragstart', onUserInteract);
    map.on('zoomstart', function () {
      if (map._userZoom) onUserInteract();
    });
    map.getContainer().addEventListener('touchstart', function () { map._userZoom = true; }, { passive: true });
    map.getContainer().addEventListener('touchend', function () { setTimeout(function () { map._userZoom = false; }, 300); }, { passive: true });
    map.getContainer().addEventListener('wheel', function () { map._userZoom = true; setTimeout(function () { map._userZoom = false; }, 300); }, { passive: true });
  }

  // خلصت الرحلة: شيل الدبوس والطريق المحفوظ
  window.ylTripEnd = function () { clearLine(); destLL = null; fetchKey = ''; window.ylPlan = null; if (window.ylGoalM) { map.removeLayer(ylGoalM); window.ylGoalM = null; } document.body.classList.remove('has-goal'); };
  window.ylRideStep = function (x, prev) {
    if (prevStep) try { prevStep(x, prev); } catch (e) {}
    if (!window.map || !window.L) return;
    bindDrag();
    var s = x.status;

    if (s === 'finished' || s === 'cancelled') {
      clearLine(); following = true; destLL = null; fetchKey = ''; window.ylPlan = null; if (window.ylGoalM) { map.removeLayer(ylGoalM); window.ylGoalM = null; }
      document.body.classList.remove('has-goal');
      if (recenterBtn) recenterBtn.style.display = 'none';
      return;
    }

    if (s !== 'started' && s !== 'coming' && s !== 'arrived') return;

    var carLat = +x.drv_lat, carLng = +x.drv_lng;
    if (!carLat || !carLng) return;
    var carLL = [carLat, carLng];

    var goalLat = s === 'started' ? +x.dest_lat : +x.pickup_lat;
    var goalLng = s === 'started' ? +x.dest_lng : +x.pickup_lng;

    if (s === 'started' && (!goalLat || !goalLng)) {
      clearLine(); destLL = null; fetchKey = ''; window.ylPlan = null; if (window.ylGoalM) { map.removeLayer(ylGoalM); window.ylGoalM = null; document.body.classList.remove('has-goal'); }
    } else if (goalLat && goalLng) {
      var gLL = [goalLat, goalLng];
      if (!destLL || dist(destLL, gLL) > 50) {
        destLL = gLL; if (window.ylGoalM) map.removeLayer(ylGoalM); window.ylGoalM = L.marker(gLL, { interactive: false, icon: L.divIcon({ className: '', iconSize: [30, 40], iconAnchor: [15, 38], html: '<svg width="30" height="40" viewBox="0 0 28 38"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="' + (s === 'started' ? '#E50920' : '#087443') + '" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>' }) }).addTo(map);
        document.body.classList.add('has-goal');
        fetchKey = ''; lastFetch = 0; // وجهة جديدة: الطريق فوراً، بلا انتظار
        clearLine();
        drawOSRM(carLL, destLL);
      }
    }

    if (destLL) {
      var offRoute = !line || !line._coords || nearestOnLine(carLL, line._coords) > MIN_REROUTE_M;
      if (offRoute || !line) drawOSRM(carLL, destLL); else cutLine(carLL);
    }

    // الزبون عم يختار مكان على الخريطة: ولا شي بيحرّكها من تحت الدبوس
    if (following && map.project && !document.body.classList.contains('picking')) {
      var sh = document.getElementById('sheet');
      var shTop = sh ? sh.getBoundingClientRect().top : (innerHeight - 200);
      var topEl = document.getElementById('top'), topH = topEl ? topEl.offsetHeight : 56;
      var z = map.getZoom();
      var centerY = topH + (shTop - topH) / 2;
      var carPt = map.project(carLL, z);
      carPt.y += (innerHeight / 2 - centerY);
      var viewLL = map.unproject(carPt, z);
      map.setView(viewLL, z, { animate: true, duration: 1 });
    }
  };
})();

// نقطتين على نفس الطريق: امشي مع الشارع بينهم. برّا الطريق: خط عادي قصير
window.ylRoad=function(A,B){var C=window.ylPlan;if(!C||C.length<3)return null;
function near(p){var kx=111320*Math.cos(p[0]*Math.PI/180),ky=111320,b=null,bd=35;for(var i=1;i<C.length;i++){var ax=(C[i-1][1]-p[1])*kx,ay=(C[i-1][0]-p[0])*ky,dx=(C[i][1]-C[i-1][1])*kx,dy=(C[i][0]-C[i-1][0])*ky,l=dx*dx+dy*dy;if(!l)continue;var u=Math.min(1,Math.max(0,-(ax*dx+ay*dy)/l)),d=Math.hypot(ax+u*dx,ay+u*dy);if(d<bd){bd=d;b=i}}return b}
var i=near(A),j=near(B);if(!i||!j||j<=i||j-i>60)return null;var P=[A].concat(C.slice(i,j),[B]),L=[0];for(var n=1;n<P.length;n++)L.push(L[n-1]+map.distance(P[n-1],P[n]));if(L[L.length-1]>map.distance(A,B)*2+60)return null;
return function(k){var w=L[L.length-1]*k;for(var n=1;n<P.length-1&&L[n]<w;n++);var u=Math.min(1,Math.max(0,(w-L[n-1])/((L[n]-L[n-1])||1)));return[P[n-1][0]+(P[n][0]-P[n-1][0])*u,P[n-1][1]+(P[n][1]-P[n-1][1])*u]}};
// أثر السيارة: خط بينرسم وراها. فراغ بالموقع بيبلّش خط جديد. محفوظ بالموبايل لو تسكّر التطبيق
(function(){var segs=[],last=null,key=null,sv=0,KEY='rr_ride_trail';
function ln(p){return L.polyline(p,{color:'#1565F5',weight:6,lineCap:'round',lineJoin:'round',interactive:false}).addTo(map)}
window.ylTrail=function(p,k){
 if(!p){k=null;if(window.ylTripEnd)ylTripEnd()}
 if(!p&&key===null){try{localStorage.removeItem(KEY)}catch(e){}return}
 if(k!==key){segs.forEach(function(s){s.l&&map.removeLayer(s.l)});segs=[];last=null;
  try{if(!k)localStorage.removeItem(KEY);else{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.k===k)o.s.forEach(function(q){segs.push({p:q,l:q.length>1?ln(q):null});last=q[q.length-1]})}}catch(e){}
  key=k}
 if(!k)return;
 var q=[p.lat,p.lng],d=last?map.distance(last,q):0,s=segs[segs.length-1];
 // التحديث كل 10 ثواني، يعني أكثر من 100 متر بالسرعة العادية: منوصلها عالطريق، والفراغ الكبير بس بيقطع الخط
 if(!s||d>1500)segs.push({p:[q],l:null});
 else if(d>60){var rd=window.ylRoad&&ylRoad(last,q);if(rd)for(var h=1;h<8;h++)s.p.push(rd(h/8));s.p.push(q);if(s.l)s.l.setLatLngs(s.p);else s.l=ln(s.p)}
 else if(d<5)return;
 else{s.p.push(q);if(s.p.length>1200)s.p=s.p.filter(function(x,n){return n%2===0||n>1190});if(s.l)s.l.setLatLngs(s.p);else s.l=ln(s.p)}
 last=q;
 if(Date.now()-sv>5000)save();
};
function save(){if(!key||!segs.length)return;sv=Date.now();try{localStorage.setItem(KEY,JSON.stringify({k:key,s:segs.map(function(s){return s.p.map(function(x){return[+x[0].toFixed(5),+x[1].toFixed(5)]})})}))}catch(e){}}
document.addEventListener('visibilitychange',function(){if(document.hidden)save()});window.addEventListener('pagehide',save)})();

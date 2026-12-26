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
    if (line && window.map) { try { map.removeLayer(line); } catch (e) {} }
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
        line = L.geoJSON(r.geometry, { style: { color: '#1565F5', weight: 6 } }).addTo(map);
        line._coords = r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
      })
      .catch(function () { clearTimeout(tm); fetchKey = ''; });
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

  window.ylRideStep = function (x, prev) {
    if (prevStep) try { prevStep(x, prev); } catch (e) {}
    if (!window.map || !window.L) return;
    bindDrag();
    var s = x.status;

    if (s === 'finished' || s === 'cancelled') {
      clearLine(); following = true; destLL = null; fetchKey = '';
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
      clearLine(); destLL = null; fetchKey = '';
    } else if (goalLat && goalLng) {
      var gLL = [goalLat, goalLng];
      if (!destLL || dist(destLL, gLL) > 50) {
        destLL = gLL;
        fetchKey = '';
        clearLine();
        drawOSRM(carLL, destLL);
      }
    }

    if (destLL) {
      var offRoute = !line || !line._coords || nearestOnLine(carLL, line._coords) > MIN_REROUTE_M;
      if (offRoute || !line) drawOSRM(carLL, destLL);
    }

    if (following && map.project) {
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

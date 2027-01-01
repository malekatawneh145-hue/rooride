// خريطة الكابتن: MapLibre (بتلفّ بالإصبعين والأسماء بتضل عدلة). موبايل قديم بلا WebGL: خريطة صور عادية (Leaflet) بلا لفّ.
// بترجع فوراً وبتشتغل قبل ما الخريطة تخلص تحميل: آخر مكان والعلامات والخط بينحفظوا وبينرسموا لما تجهز، فالطلبات ما بتستنى الخريطة.
window.capMap = function (box, load) {
  var impl = null, view = null, items = [], rot = [], held = false, heldT = 0;
  // إصبعه عالخريطة: ما منحرّكها من تحته
  box.addEventListener('pointerdown', function () { held = true; clearTimeout(heldT); }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (held) { clearTimeout(heldT); heldT = setTimeout(function () { held = false; }, 400); } }, true); });
  // فوق الخريطة شريط العنوان: الدبوس (40 بكسل) لازم يطلع تحته، بس من غير ما ناكل الخريطة الصغيرة
  function topPad(el) { var t = document.getElementById('cT'), h = t ? t.offsetHeight : 0; return Math.round(Math.min(Math.max(64, h + 50), el.clientHeight * 0.4)); }
  var api = {
    canRotate: false,
    setView: function (ll, z) { view = ['at', ll, z]; if (impl) impl.at(ll, z); },
    fit: function (pts) { view = ['fit', pts]; if (impl) impl.fit(pts); },
    // علامة بعنصر HTML. ax/ay: نقطة العنصر اللي بتقعد عالمكان
    mark: function (ll, html, w, h, ax, ay) {
      var el = document.createElement('div'); el.style.cssText = 'width:' + w + 'px;height:' + h + 'px'; el.innerHTML = html;
      return put({ t: 'mark', ll: ll, el: el, w: w, h: h, ax: ax, ay: ay, setLatLng: function (n) { this.ll = n; if (this.on) this.on.move(n); } });
    },
    // light: الطريق للوجهة، أفتح من أثر السيارة
    line: function (pts, light) { return put({ t: 'line', pts: pts, o: light ? .45 : 1, set: function (n) { this.pts = n; if (this.on && this.on.set) this.on.set(n); } }); },
    dashline: function (pts) { return put({ t: 'dashline', pts: pts, set: function (n) { this.pts = n; if (this.on && this.on.set) this.on.set(n); } }); },
    // دواير: [lat, lng, نصف القطر بالمتر, الشفافية]
    circles: function (list) { return put({ t: 'circles', list: list }); },
    remove: function (x) { if (!x) return; items = items.filter(function (i) { return i !== x; }); if (x.on) x.on.off(); x.on = null; },
    resize: function () { if (impl) impl.resize(); },
    bearing: function () { return impl && impl.bearing ? impl.bearing() : 0; },
    // o: {bearing, center} بحركة ناعمة
    ease: function (o) { if (impl && impl.ease) impl.ease(o); },
    // مكان وتقريب ولفّة مرة وحدة. dy: كم بكسل تحت نص الخريطة
    cam: function (ll, z, b, dy) { view = ['at', ll, z]; if (impl) impl.cam(ll, z, b, dy); },
    zoom: function () { return impl && impl.zoom ? impl.zoom() : 0; },
    held: function () { return held; },
    onRotate: function (f) { rot.push(f); }
  };
  function put(x) { items.push(x); if (impl) x.on = impl[x.t](x); return x; }
  function use(i) {
    impl = i;
    if (view) i[view[0]](view[1], view[2], true);
    items.forEach(function (x) { x.on = i[x.t](x); });
  }
  function drop() { items.forEach(function (x) { if (x.on) x.on.off(); x.on = null; }); impl = null; api.canRotate = false; }
  function P(ll) { return [ll[1], ll[0]]; }

  function gl() {
    var M = window.maplibregl;
    if (M.getRTLTextPluginStatus() === 'unavailable') M.setRTLTextPlugin(new URL('vendor/mapbox-gl-rtl-text.min.js', location.href).href, true);
    var m = new M.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/bright', center: [35.85, 32.5556], zoom: 10, attributionControl: false, pitchWithRotate: false, maxPitch: 0, dragRotate: true, fadeDuration: 150 });
    m.touchPitch.disable(); m.keyboard.disableRotation();
    if (window.calmMap) m.once('styledata', function () { calmMap(m); });
    var ready = false, wait = [], n = 0;
    m.once('style.load', function () { ready = true; wait.splice(0).forEach(function (f) { f(); }); });
    function layer(data, type, paint) {
      var id = 'yl' + (++n), dead = false;
      function go() { if (dead) return; m.addSource(id, { type: 'geojson', data: data }); m.addLayer({ id: id, type: type, source: id, paint: paint, layout: type === 'line' ? { 'line-cap': 'round', 'line-join': 'round' } : {} }); }
      if (ready) go(); else wait.push(go);
      return { set: function (p) { data = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p.map(P) } }; var s = m.getSource(id); if (s) s.setData(data); }, off: function () { dead = true; if (m.getLayer(id)) { m.removeLayer(id); m.removeSource(id); } } };
    }
    m.on('rotate', function (e) { rot.forEach(function (f) { f(!!e.originalEvent); }); });
    m.on('dragstart', function () { rot.forEach(function (f) { f(true); }); });
    m.on('zoomstart', function (e) { if (e.originalEvent) rot.forEach(function (f) { f(true); }); });
    api.canRotate = true;
    use({
      at: function (ll, z) { m.jumpTo({ center: P(ll), zoom: z - 1 }); },
      fit: function (pts) {
        m.resize(); // اللوحة تحت تغيّر طولها هلأ
        var b = new M.LngLatBounds(); pts.forEach(function (p) { b.extend(P(p)); });
        m.fitBounds(b, { padding: { top: topPad(m.getContainer()), bottom: 72, left: 76, right: 34 }, maxZoom: 16, bearing: m.getBearing(), duration: 500 });
      },
      mark: function (x) {
        var k = new M.Marker({ element: x.el, anchor: 'top-left', offset: [-x.ax, -x.ay] }).setLngLat(P(x.ll)).addTo(m);
        return { move: function (ll) { k.setLngLat(P(ll)); }, off: function () { k.remove(); } };
      },
      line: function (x) { return layer({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: x.pts.map(P) } }, 'line', { 'line-color': '#1565F5', 'line-width': 6, 'line-opacity': x.o }); },
      dashline: function (x) { return layer({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: x.pts.map(P) } }, 'line', { 'line-color': '#1565F5', 'line-width': 6 }); },
      circles: function (x) {
        return layer({ type: 'FeatureCollection', features: x.list.map(function (c) {
          var r = [], k = Math.PI / 180; for (var i = 0; i <= 32; i++) { var a = i / 16 * Math.PI; r.push([c[1] + c[2] * Math.cos(a) / (111320 * Math.cos(c[0] * k)), c[0] + c[2] * Math.sin(a) / 111320]); }
          return { type: 'Feature', properties: { o: c[3] }, geometry: { type: 'Polygon', coordinates: [r] } };
        }) }, 'fill', { 'fill-color': ['interpolate', ['linear'], ['get', 'o'], 0.15, '#FFC233', 0.38, '#FF7A1A', 0.6, '#E50920'], 'fill-opacity': ['get', 'o'] });
      },
      resize: function () { m.resize(); m.redraw(); }, bearing: function () { return m.getBearing(); }, zoom: function () { return m.getZoom() + 1; },
      cam: function (ll, z, b, dy) { m.easeTo({ center: P(ll), zoom: z - 1, bearing: b, offset: [0, dy], duration: 0 }); },
      ease: function (o) { var q = { duration: 300 }; if (o.bearing != null) q.bearing = o.bearing; if (o.center) q.center = P(o.center); m.easeTo(q); }
    });
    // خريطة الشوارع ما إجت (سيرفرها واقف): منرجع للعادية بدل شاشة فاضية
    setTimeout(function () { if (!ready && navigator.onLine) { drop(); m.remove(); flat().catch(function () {}); } }, 20000);
  }
  async function flat() {
    await capLeaflet(load);
    var m = L.map(box, { zoomControl: false, attributionControl: false }).setView([32.5556, 35.85], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(m);
    function l(x) { x.addTo(m); return { off: function () { m.removeLayer(x); } }; }
    m.on('dragstart', function () { rot.forEach(function (f) { f(true); }); });
    use({
      at: function (ll, z) { m.setView(ll, z); },
      fit: function (pts) { m.invalidateSize({ animate: false }); m.fitBounds(pts, { paddingTopLeft: [76, topPad(m.getContainer())], paddingBottomRight: [34, 72], maxZoom: 17 }); },
      mark: function (x) { var k = L.marker(x.ll, { keyboard: false, icon: L.divIcon({ className: '', html: x.el, iconSize: [x.w, x.h], iconAnchor: [x.ax, x.ay] }) }), o = l(k); o.move = function (ll) { k.setLatLng(ll); }; return o; },
      line: function (x) { var k = L.polyline(x.pts, { color: '#1565F5', weight: 6, opacity: x.o }), o = l(k); o.set = function (p) { k.setLatLngs(p); }; return o; },
      dashline: function (x) { var k = L.polyline(x.pts, { color: '#1565F5', weight: 6 }), o = l(k); o.set = function (p) { k.setLatLngs(p); }; return o; },
      circles: function (x) { return l(L.layerGroup(x.list.map(function (c) { return L.circle([c[0], c[1]], { radius: c[2], stroke: false, fillColor: c[3] > 0.45 ? '#E50920' : c[3] > 0.25 ? '#FF7A1A' : '#FFC233', fillOpacity: c[3], interactive: false }); }))); },
      resize: function () { m.invalidateSize(); }, zoom: function () { return m.getZoom(); },
      cam: function (ll, z, b, dy) { z = Math.round(z); var c = m.project(ll, z); c.y -= dy; m.setView(m.unproject(c, z), z, { animate: false }); }
    });
  }
  (async function () {
    try {
      var c = document.createElement('canvas');
      if (!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))) throw new Error('no webgl');
      await Promise.all([load('link', { rel: 'stylesheet', href: 'vendor/maplibre-gl.css' }), load('script', { src: 'vendor/maplibre-gl.js' })]);
      gl();
    } catch (e) { drop(); box.innerHTML = ''; await flat(); }
  })().catch(function () {});
  return api;
};
// Leaflet: للخريطة العادية ولنطاق الاستقبال (radius.js) وطريق الرحلات السابقة (routemap.js)
window.capLeaflet = function (load) {
  if (window.L) return Promise.resolve();
  return capLeaflet.p || (capLeaflet.p = Promise.all([load('link', { rel: 'stylesheet', href: 'vendor/leaflet.css' }), load('script', { src: 'vendor/leaflet.js' }).then(function () { return load('script', { src: 'vendor/leaflet-maplibre-gl.js' }).catch(function () {}); })]).catch(function (e) { capLeaflet.p = null; throw e; }));
};

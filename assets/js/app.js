/* Le nostre strade — comportamenti condivisi: apparizioni, contatori, mappe vettoriali, foto a schermo intero */
(function () {
  var SN = window.SN = window.SN || { q: [] };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  SN.ready = function (f) { SN.q.push(f); };
  SN.run = function () {
    var f; while ((f = SN.q.shift())) { try { f(); } catch (e) { console.error(e); } }
    SN.init();
  };

  /* ---------- effetti generali ---------- */
  var io, scrollBound = false;
  SN.init = function () {
    var nav = document.querySelector('.nav');
    if (nav) nav.classList.toggle('solid', window.scrollY > 8);

    var items = [].slice.call(document.querySelectorAll('.rv:not(.in)'));
    if (!('IntersectionObserver' in window) || reduce) { items.forEach(function (e) { e.classList.add('in'); }); }
    else {
      io = io || new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (e) { io.observe(e); });
    }

    [].forEach.call(document.querySelectorAll('[data-count]:not([data-done])'), function (el) {
      var to = +el.getAttribute('data-count'); el.setAttribute('data-done', '1');
      if (reduce) { el.textContent = to; return; }
      el.textContent = '0';
      var t0 = null, dur = 1400;
      function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }
      setTimeout(function () { requestAnimationFrame(step); }, 250);
    });

    [].forEach.call(document.querySelectorAll('.mtrack:not([data-cl])'), function (tr) {
      tr.setAttribute('data-cl', '1');
      [].slice.call(tr.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; tr.appendChild(k); });
    });

    if (!scrollBound) {
      scrollBound = true; var tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          tick = false;
          var n = document.querySelector('.nav'); if (n) n.classList.toggle('solid', window.scrollY > 8);
          if (reduce) return;
          var b = document.querySelector('.thero .bg'); if (b && window.scrollY < 1400) b.style.setProperty('--py', (window.scrollY * 0.22).toFixed(1));
        });
      }, { passive: true });
    }
  };

  /* ---------- foto a schermo intero ---------- */
  var lb, lbList = [], lbI = 0, lbImg, lbCap, lbX0 = null;
  function lbBuild() {
    if (lb) return;
    lb = document.createElement('dialog'); lb.className = 'lb';
    lb.innerHTML = '<button class="x" type="button" aria-label="Chiudi">✕</button><button class="p" type="button" aria-label="Precedente">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="nx" type="button" aria-label="Successiva">›</button>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img'); lbCap = lb.querySelector('figcaption');
    lb.querySelector('.x').onclick = function () { lb.close(); };
    lb.querySelector('.p').onclick = function () { lbShow(lbI - 1); };
    lb.querySelector('.nx').onclick = function () { lbShow(lbI + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1); });
    lb.addEventListener('pointerdown', function (e) { lbX0 = e.clientX; });
    lb.addEventListener('pointerup', function (e) { if (lbX0 === null) return; var d = e.clientX - lbX0; lbX0 = null; if (Math.abs(d) > 60) lbShow(lbI + (d < 0 ? 1 : -1)); });
  }
  function lbShow(i) {
    lbI = (i + lbList.length) % lbList.length; var it = lbList[lbI];
    lbImg.classList.add('sw');
    var im = new Image();
    im.onload = im.onerror = function () { lbImg.src = it.src; lbImg.classList.remove('sw'); };
    im.src = it.src;
    lbCap.innerHTML = it.cap || '';
    var nx = lbList[(lbI + 1) % lbList.length]; if (nx) (new Image()).src = nx.src;
  }
  SN.lightbox = function (list, i) { lbBuild(); lbList = list; lbShow(i); if (!lb.open) lb.showModal(); };

  /* ---------- mappe vettoriali (nessuna cartina scaricata: tutto incluso nel sito) ---------- */
  SN.baseMap = function (el, M, o) {
    o = o || {};
    var map = L.map(el, {
      zoomControl: false, attributionControl: false, scrollWheelZoom: false, zoomSnap: 0.25, zoomDelta: 0.5,
      dragging: o.dragging !== false, doubleClickZoom: o.dragging !== false, touchZoom: o.dragging !== false, boxZoom: false, keyboard: false,
      renderer: L.svg({ padding: 0.5 }), minZoom: o.minZoom || 1
    });
    if (o.bounds) map.fitBounds(o.bounds, { padding: o.padding || [40, 40], maxZoom: o.maxZoom || 12 });
    var sat = o.sat !== false && !window.IMGMAP;
    if (sat) {
      el.classList.add('sat');
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: 'Immagini: Esri, Maxar, Earthstar Geographics' }).addTo(map);
    }
    L.geoJSON(M.land, { interactive: false, style: function () { return { className: 'land' }; } }).addTo(map);
    if (M.borders && M.borders.length) L.geoJSON({ type: 'MultiLineString', coordinates: M.borders }, { interactive: false, style: function () { return { className: 'bord' }; } }).addTo(map);
    if (o.labels !== false) (M.labels || []).forEach(function (l) {
      L.marker([l.lat, l.lon], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'cn', html: '<span>' + l.n + '</span>', iconSize: [0, 0] }) }).addTo(map);
    });
    if (o.zoom !== false) L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.attribution({ prefix: false, position: 'bottomleft' }).addAttribution('Mappe: Natural Earth').addTo(map);
    return map;
  };

  function km(a, b) { var p = Math.PI / 180, x = Math.sin((b[0] - a[0]) * p / 2) * Math.sin((b[0] - a[0]) * p / 2) + Math.cos(a[0] * p) * Math.cos(b[0] * p) * Math.sin((b[1] - a[1]) * p / 2) * Math.sin((b[1] - a[1]) * p / 2); return 12742 * Math.asin(Math.sqrt(x)); }
  SN.km = km;

  /* mappa del mondo (home) */
  SN.worldMap = function (el, M, trips, o) {
    o = o || {};
    var map = SN.baseMap(el, M, { bounds: o.bounds || [[-42, -125], [64, 60]], padding: o.padding || [10, 10], maxZoom: o.maxZoom || 6, minZoom: 1, labels: !!o.labels });
    trips.forEach(function (t) {
      var m = L.marker([t.lat, t.lon], { icon: L.divIcon({ className: 'pin wpin', html: '<span style="--c:' + t.accent + '"></span>', iconSize: [16, 16] }) }).addTo(map);
      m.bindPopup('<a class="pop" href="' + t.url + '">' + (t.img ? '<img src="' + t.img + '" alt="">' : '') + '<div><b>' + t.title + '</b><small>' + t.paese + ' · ' + t.anno + '</small></div></a>', { closeButton: true, autoPanPadding: [20, 20] });
      m.bindTooltip(t.title, { direction: 'top', offset: [0, -8] });
    });
    SN.inView(el, function () { map.invalidateSize(); });
    return map;
  };

  SN.inView = function (el, f) {
    if (!('IntersectionObserver' in window)) { f(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: 0.25 });
    o.observe(el);
  };

  /* mappa del viaggio: percorso che si disegna, tappe numerate, tappa attiva evidenziata */
  SN.tripMap = function (el, M, T) {
    var s = T.stops, med = s.slice().sort(function (a, b) { return a[0] - b[0]; })[Math.floor(s.length / 2)], near = [];
    s.forEach(function (p) { if (km(med, p) < 3000) near.push(p); });
    if (!near.length) return null;
    var map = SN.baseMap(el, M, { bounds: L.latLngBounds(near), padding: [46, 46], maxZoom: near.length < 2 ? 9 : 12 });
    el.style.setProperty('--c', T.accent);
    var allB = L.latLngBounds(near);
    if (T.follow) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'mapall'; bt.textContent = 'Tutto l\'itinerario';
      el.appendChild(bt); L.DomEvent.disableClickPropagation(bt);
      bt.addEventListener('click', function () { map.flyToBounds(allB, { padding: [46, 46], maxZoom: near.length < 2 ? 9 : 12, duration: 0.8 }); });
    }
    if (T.track && T.track.length > 1) L.polyline(T.track, { className: 'track', interactive: false }).addTo(map);
    var segs = [];
    for (var k = 1; k < s.length; k++) {
      var fly = km(s[k - 1], s[k]) > 400;
      var pl = L.polyline([s[k - 1], s[k]], { className: fly ? 'flight' : 'route', interactive: false, dashArray: fly ? '2 10' : null }).addTo(map);
      segs.push({ pl: pl, fly: fly });
    }
    var pins = [];
    s.forEach(function (p, i) {
      var m = L.marker(p, { icon: L.divIcon({ className: 'pin', html: '<span>' + (i + 1) + '</span>', iconSize: [26, 26] }), zIndexOffset: 100 }).addTo(map);
      if (T.names && T.names[i]) m.bindTooltip(T.names[i], { direction: 'top', offset: [0, -14] });
      m.on('click', function () { if (T.onPin) T.onPin(i); });
      pins.push(m);
    });
    /* disegno progressivo del percorso */
    if (!reduce) {
      var lens = segs.map(function (g) { var e = g.pl.getElement(); return (!g.fly && e && e.getTotalLength) ? e.getTotalLength() : 0; });
      var tot = lens.reduce(function (a, b) { return a + b; }, 0) || 1;
      segs.forEach(function (g, i) { var e = g.pl.getElement(); if (!e) return; if (g.fly) { e.style.opacity = 0; } else { e.style.strokeDasharray = lens[i]; e.style.strokeDashoffset = lens[i]; } });
      SN.inView(el, function () {
        var t0 = 0, D = Math.min(3.2, 1 + s.length * 0.12);
        segs.forEach(function (g, i) {
          var e = g.pl.getElement(); if (!e) return; var d = (lens[i] / tot) * D;
          e.style.transition = g.fly ? 'opacity .8s ' + t0 + 's' : 'stroke-dashoffset ' + Math.max(d, 0.15) + 's ease-in-out ' + t0 + 's';
          requestAnimationFrame(function () { if (g.fly) e.style.opacity = ''; else e.style.strokeDashoffset = 0; });
          t0 += Math.max(d, 0.15);
        });
      });
    }
    var act = -1;
    return {
      map: map,
      setActive: function (i) {
        if (i === act) return;
        if (act >= 0 && pins[act]) { var o = pins[act].getElement(); if (o) o.classList.remove('on'); }
        act = i; var e = pins[i] && pins[i].getElement(); if (e) e.classList.add('on');
        if (T.follow) {
          var dn = 1e9; s.forEach(function (q, j) { if (j !== i) dn = Math.min(dn, km(s[i], q)); });
          map.flyTo(s[i], dn < 8 ? 14 : dn < 40 ? 12 : 10, { animate: !reduce, duration: 0.9 });
          return;
        }
        var b = map.getBounds().pad(-0.12); if (!b.contains(s[i])) map.panTo(s[i], { animate: !reduce, duration: 0.8 });
      },
      invalidate: function () { map.invalidateSize(); }
    };
  };

  /* mosaico foto sotto ogni tappa */
  SN.gallery = function (strip, photos, src, srcset, openAt) {
    var n = photos.length, rest = (n - 1) % 3;
    photos.forEach(function (ph, j) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Apri foto');
      var cls = '';
      if (n === 2) cls = 'h';
      else if (n === 1 || j === 0) cls = 'w';
      else if (rest === 1 && j === n - 1) cls = 'w';
      else if (rest === 2 && j >= n - 2) cls = 'h';
      if (cls) b.className = cls;
      var im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      im.src = src(ph.f, cls !== 'w' && cls !== 'h');
      var ss = srcset(ph); if (ss) { im.srcset = ss; im.sizes = cls === 'w' ? '(max-width:980px) 92vw, 720px' : cls === 'h' ? '(max-width:980px) 46vw, 360px' : '(max-width:980px) 30vw, 240px'; }
      im.onload = function () { im.classList.add('ok'); }; if (im.complete) im.classList.add('ok');
      b.appendChild(im);
      b.onclick = function () { openAt(ph); };
      strip.appendChild(b);
    });
  };

  document.addEventListener('DOMContentLoaded', function () { SN.run(); });
})();

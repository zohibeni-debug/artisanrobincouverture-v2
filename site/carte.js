// Artisan Robin : carte des communes où nous intervenons (Leaflet + OpenStreetMap).
(function () {
  var D = window.AR_CARTE;
  if (!window.L || !D) return;
  var RED = "#d10f18", INK = "#1c1c1c", BASE = "thorigny-sur-marne";
  var REPERES = ["Chelles", "Noisy-le-Grand", "Bussy-Saint-Georges", "Villeparisis", "Mitry-Mory", "Claye-Souilly", "Serris", "Esbly"];
  function ll(r) { return r.map(function (p) { return [p[1], p[0]]; }); }
  function polys(g) { return g.map(function (p) { return p.map(ll); }); }
  function url(s) { return s === BASE ? "/" : "/zone/couvreur-" + s; }
  function label(cls, txt) { return L.divIcon({ className: cls, html: "<span>" + txt + "</span>", iconSize: [0, 0] }); }

  function init(el) {
    var mode = el.dataset.mode || "grand", on = el.dataset.on || "";
    el.innerHTML = "";
    el.classList.add("osm-on");
    var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, minZoom: 9, maxZoom: 16 });
    map.attributionControl.setPrefix(false);

    var zone = L.featureGroup().addTo(map), actif = null, base = null;
    D.forEach(function (c) {
      var moi = c.s === on;
      var p = L.polygon(polys(c.g), { color: moi ? INK : RED, weight: moi ? 2.5 : 1.2, fillColor: moi ? INK : RED, fillOpacity: moi ? 0.45 : 0.16 });
      p.bindTooltip(c.n, { sticky: true, className: "osm-tip", direction: "top" });
      p.on("mouseover", function () { if (!moi) p.setStyle({ fillOpacity: 0.38 }); });
      p.on("mouseout", function () { if (!moi) p.setStyle({ fillOpacity: 0.16 }); });
      p.on("click", function () { location.href = url(c.s); });
      p.addTo(zone);
      if (moi) actif = { c: c, p: p };
      if (c.s === BASE) base = c;
    });
    if (base) L.marker([base.c[1], base.c[0]], { interactive: false, icon: L.divIcon({ className: "osm-base", html: mode === "grand" || on === BASE ? "<span>" + base.n + "</span>" : "", iconSize: [16, 16] }) }).addTo(map);
    if (actif && actif.c.s !== BASE) {
      actif.p.bringToFront();
      L.marker([actif.c.c[1], actif.c.c[0]], { interactive: false, icon: label("osm-on-lab", actif.c.n) }).addTo(map);
    }
    map.fitBounds(zone.getBounds(), { padding: [12, 12] });

    // Fond OpenStreetMap sur le site en ligne ; sinon (aperçu, tuiles bloquées), communes seules avec leurs noms.
    var dessin = false, vu = false;
    function fondSimple() {
      if (dessin) return; dessin = true;
      if (map.hasLayer(tuiles)) map.removeLayer(tuiles);
      el.classList.add("osm-dessin");
      if (mode === "grand") D.forEach(function (c) {
        if (REPERES.indexOf(c.n) > -1 && c.s !== on)
          L.marker([c.c[1], c.c[0]], { interactive: false, icon: label("osm-lab", c.n) }).addTo(map);
      });
    }
    var tuiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>'
    });
    tuiles.on("tileerror", fondSimple);
    tuiles.on("tileload", function () { vu = true; });
    var h = location.hostname;
    if (h === "couvreur-thorignysurmarne.fr" || h === "www.couvreur-thorignysurmarne.fr" || /[?&]osm/.test(location.search)) {
      tuiles.addTo(map);
      setTimeout(function () { if (!vu) fondSimple(); }, 4000);
    } else { fondSimple(); }
  }

  var els = document.querySelectorAll(".osm");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); init(e.target); } });
    }, { rootMargin: "300px" });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(init); }
})();

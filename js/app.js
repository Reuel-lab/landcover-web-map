// Land Cover Change Explorer
// Leaflet with a simple (non-geographic) coordinate system: one map unit is one
// 10 m pixel, measured from the south-west corner of the simulated study area.

(async function () {
  const stats = await fetch("data/stats.json").then((r) => r.json());
  const rows = stats.grid.rows;
  const cols = stats.grid.cols;
  const pixel = stats.grid.pixel_size_m;
  const bounds = [[0, 0], [rows, cols]];

  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: -1,
    maxZoom: 4,
    zoomSnap: 0.25,
    attributionControl: false,
  });
  map.fitBounds(bounds);
  map.setMaxBounds(L.latLngBounds(bounds).pad(0.25));

  const bases = {
    true_colour: L.imageOverlay("data/true_colour_2024.png", bounds),
    lc2018: L.imageOverlay("data/landcover_2018.png", bounds),
    lc2024: L.imageOverlay("data/landcover_2024.png", bounds),
  };
  let activeBase = bases.true_colour.addTo(map);

  const change = L.imageOverlay("data/change.png", bounds, { opacity: 0.85 }).addTo(map);

  const points = await fetch(`data/validation_points_${stats.years[1]}.geojson`).then((r) => r.json());
  const pointLayer = L.geoJSON(points, {
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 4,
        weight: 1,
        color: "#1a202c",
        fillColor: feature.properties.correct ? "#2f855a" : "#c53030",
        fillOpacity: 0.95,
      }),
    onEachFeature: (feature, layer) => {
      const p = feature.properties;
      layer.bindPopup(
        `<b>${p.correct ? "Correct" : "Error"}</b><br>Mapped: ${p.mapped}<br>Reference: ${p.reference}`
      );
    },
  });

  // Layer controls in the side panel
  document.querySelectorAll('input[name="base"]').forEach((input) => {
    input.addEventListener("change", () => {
      map.removeLayer(activeBase);
      activeBase = bases[input.value].addTo(map);
      activeBase.bringToBack();
    });
  });
  document.getElementById("toggle-change").addEventListener("change", (e) => {
    e.target.checked ? change.addTo(map) : map.removeLayer(change);
  });
  document.getElementById("change-opacity").addEventListener("input", (e) => {
    change.setOpacity(e.target.value / 100);
  });
  document.getElementById("toggle-points").addEventListener("change", (e) => {
    e.target.checked ? pointLayer.addTo(map) : map.removeLayer(pointLayer);
  });

  // Legends
  const swatch = (colour, label) =>
    `<span class="swatch" style="background:${colour}"></span>${label}<br>`;
  document.getElementById("legend-classes").innerHTML =
    "<b>Land cover</b><br>" +
    Object.entries(stats.classes).map(([k, v]) => swatch(v, k)).join("");
  document.getElementById("legend-change").innerHTML =
    "<b>Change</b><br>" +
    Object.entries(stats.change_classes).map(([k, v]) => swatch(v, k)).join("");

  // Results
  const acc = stats.accuracy
    .map(
      (a) =>
        `<div class="kpi"><b>${(a.overall_accuracy * 100).toFixed(1)}%</b><span>${a.year} accuracy, kappa ${a.kappa.toFixed(2)}</span></div>`
    )
    .join("");
  document.getElementById("accuracy").innerHTML = `<div class="kpis">${acc}</div>`;

  const [y0, y1] = stats.years.map(String);
  document.querySelector("#areas tbody").innerHTML = stats.areas_ha
    .map((r) => {
      const pct = r.change_pct > 0 ? `+${r.change_pct}%` : `${r.change_pct}%`;
      return `<tr><td>${r.class}</td><td>${r[y0].toFixed(1)}</td><td>${r[y1].toFixed(1)}</td><td>${pct}</td></tr>`;
    })
    .join("");
  document.getElementById("veg-loss").textContent =
    `NDVI fell by more than 0.2 over ${stats.vegetation_loss_ha} ha, matching the cleared forest and new built-up area.`;

  // Scale bar in metres
  const ScaleBar = L.Control.extend({
    options: { position: "bottomright" },
    onAdd() {
      this._div = L.DomUtil.create("div", "scale-bar");
      map.on("zoomend", () => this._update());
      this._update();
      return this._div;
    },
    _update() {
      const pxPerUnit = Math.pow(2, map.getZoom());
      const choices = [50, 100, 200, 250, 500, 1000];
      const metres = choices.find((m) => (m / pixel) * pxPerUnit >= 80) || 1000;
      this._div.style.width = `${(metres / pixel) * pxPerUnit}px`;
      this._div.textContent = metres >= 1000 ? `${metres / 1000} km` : `${metres} m`;
    },
  });
  map.addControl(new ScaleBar());

  // Cursor position on the local grid
  const coords = document.getElementById("coords");
  map.on("mousemove", (e) => {
    const x = e.latlng.lng * pixel;
    const y = e.latlng.lat * pixel;
    if (x < 0 || y < 0 || x > cols * pixel || y > rows * pixel) {
      coords.textContent = "";
      return;
    }
    coords.textContent = `E ${x.toFixed(0)} m, N ${y.toFixed(0)} m`;
  });
})();

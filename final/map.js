import { EventBus } from "./state.js";
import { eraColors } from "./data.js";

let map;
const markers = {};
let routeLine = null;

export function initMap(events) {
  map = L.map("map").setView([41.696, 44.800], 13);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  const coordsList = events.map(ev => ev.coords);
  routeLine = L.polyline(coordsList, {
    color: "#e11d48",
    weight: 2.5,
    dashArray: "6, 8",
    opacity: 0.75
  }).addTo(map);

  events.forEach(ev => {
    const color = eraColors[ev.era] || "#38bdf8";
    const marker = L.circleMarker(ev.coords, {
      radius: 10,
      fillColor: color,
      color: "#fff",
      weight: 2,
      opacity: 1,
      fillOpacity: 0.92
    }).addTo(map);

    marker.bindPopup(`
      <div class="map-popup-card">
        <img src="${ev.image}" alt="${ev.title}" class="map-popup-img" />
        <div class="map-popup-body">
          <div class="map-popup-meta" style="color:${color};">
            ${ev.year} • ${ev.category}
          </div>
          <h4>${ev.title}</h4>
          <p>${ev.description.slice(0, 110)}...</p>
          <div class="map-popup-footer">
            <span>${ev.coords[0].toFixed(4)}, ${ev.coords[1].toFixed(4)}</span>
          </div>
        </div>
      </div>
    `, {
      maxWidth: 270,
      className: "custom-leaflet-popup"
    });

    // Clicking a map marker updates Timeline, Detail Card, and Gallery
    marker.on("click", () => {
      EventBus.emit("eventSelected", { id: ev.id, source: "map" });
    });

    markers[ev.id] = marker;
  });

  const toggleRoute = document.getElementById("toggle-route");
  if (toggleRoute) {
    toggleRoute.addEventListener("change", (e) => {
      if (e.target.checked) {
        routeLine.addTo(map);
      } else {
        map.removeLayer(routeLine);
      }
    });
  }

  const legendEl = document.getElementById("map-legend");
  if (legendEl) {
    legendEl.innerHTML = Object.entries(eraColors).map(([era, color]) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${color};"></span>
        <span>${era}</span>
      </div>
    `).join("");
  }

  const quickBar = document.getElementById("map-quick-bar");
  if (quickBar) {
    quickBar.innerHTML = events.map(ev => `
      <button class="quick-pill" data-id="${ev.id}">
        <span class="legend-dot" style="background:${eraColors[ev.era] || "#38bdf8"};"></span>
        ${ev.title}
      </button>
    `).join("");

    quickBar.querySelectorAll(".quick-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        EventBus.emit("eventSelected", { id, source: "quickbar" });
      });
    });
  }

  setTimeout(() => map.invalidateSize(), 250);
}

export function focusMapMarker(events, id) {
  const ev = events.find(e => e.id === id);
  if (!ev || !markers[id]) return;

  // Highlight selected marker radius
  Object.entries(markers).forEach(([markerId, marker]) => {
    const isTarget = Number(markerId) === id;
    marker.setStyle({
      radius: isTarget ? 14 : 9,
      weight: isTarget ? 3 : 2
    });
  });

  map.flyTo(ev.coords, 15, { duration: 1.0 });
  markers[id].openPopup();

  document.querySelectorAll(".quick-pill").forEach(pill => {
    pill.classList.toggle("active", Number(pill.dataset.id) === id);
  });
}

export function filterMapByEra(events, era) {
  const matching = era ? events.filter(e => e.era === era) : events;
  const matchingIds = new Set(matching.map(e => e.id));

  Object.entries(markers).forEach(([markerId, marker]) => {
    const visible = matchingIds.has(Number(markerId));
    marker.setStyle({
      opacity: visible ? 1 : 0.2,
      fillOpacity: visible ? 0.92 : 0.15
    });
  });

  if (matching.length > 0 && map) {
    const bounds = L.latLngBounds(matching.map(e => e.coords));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
  }
}
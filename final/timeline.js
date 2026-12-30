import { EventBus } from "./state.js";
import { eraClasses, eraColors } from "./data.js";

let timeline = null;
let allItemsDataSet = null;
let currentSelectedId = 1;

export function initTimeline(events) {
  const container = document.getElementById("vis-timeline");
  currentSelectedId = events[0].id;

  const groups = new vis.DataSet([
    { id: "შუა საუკუნეები", content: "შუა საუკუნეები" },
    { id: "ფეოდალური", content: "ფეოდალური" },
    { id: "XIX-XX საუკუნე", content: "XIX-XX სს." },
    { id: "თანამედროვე / მოდერნიზმი", content: "მოდერნიზმი / თანამედროვე" }
  ]);

  const toVisItem = (ev) => ({
    id: ev.id,
    group: ev.era,
    content: `<strong>${ev.year}</strong> — ${ev.title}`,
    start: new Date(ev.yearNum, 0, 1),
    className: eraClasses[ev.era] || "era-modern",
    title: `${ev.title} (${ev.year}) — დააკლიკეთ რუკაზე სანახავად`
  });

  allItemsDataSet = new vis.DataSet(events.map(toVisItem));

  timeline = new vis.Timeline(container, allItemsDataSet, groups, {
    height: "310px",
    stack: true,
    zoomMin: 1000 * 60 * 60 * 24 * 365 * 20,
    zoomMax: 1000 * 60 * 60 * 24 * 365 * 2500,
    margin: { item: 14 },
    orientation: "top"
  });

  // Fit all 8 events cleanly on first load
  timeline.fit({ animation: false });

  // Timeline click -> syncs Map, Gallery, and Detail card
  timeline.on("select", (props) => {
    if (props.items && props.items.length > 0) {
      const id = Number(props.items[0]);
      currentSelectedId = id;
      EventBus.emit("eventSelected", { id, source: "timeline" });
    }
  });

  // Era Filter Pills above Timeline
  const filterBar = document.getElementById("era-filter-bar");
  if (filterBar) {
    const eras = ["ყველა", ...Object.keys(eraColors)];
    filterBar.innerHTML = eras.map(era => {
      const dot = era === "ყველა"
        ? ""
        : `<span class="legend-dot" style="background:${eraColors[era]};"></span>`;
      return `<button class="era-pill ${era === "ყველა" ? "active" : ""}" data-era="${era}">${dot}${era}</button>`;
    }).join("");

    filterBar.querySelectorAll(".era-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const era = btn.dataset.era;
        EventBus.emit("eraSelected", { era: era === "ყველა" ? null : era });
      });
    });
  }

  // Usability Control Buttons
  document.getElementById("tl-zoom-in")?.addEventListener("click", () => timeline.zoomIn(0.4));
  document.getElementById("tl-zoom-out")?.addEventListener("click", () => timeline.zoomOut(0.4));
  document.getElementById("tl-fit")?.addEventListener("click", () => timeline.fit({ animation: true }));

  document.getElementById("tl-prev")?.addEventListener("click", () => {
    const idx = events.findIndex(e => e.id === currentSelectedId);
    const prev = events[(idx - 1 + events.length) % events.length];
    EventBus.emit("eventSelected", { id: prev.id, source: "controls" });
  });

  document.getElementById("tl-next")?.addEventListener("click", () => {
    const idx = events.findIndex(e => e.id === currentSelectedId);
    const next = events[(idx + 1) % events.length];
    EventBus.emit("eventSelected", { id: next.id, source: "controls" });
  });

  timeline.setSelection(events[0].id);
  renderTimelineDetail(events, events[0].id);
}

export function focusTimelineItem(id) {
  if (!timeline) return;
  currentSelectedId = id;
  timeline.setSelection(id, { focus: true, animation: { duration: 600 } });
}

export function filterTimelineByEra(events, era) {
  if (!timeline || !allItemsDataSet) return;
  const filtered = era ? events.filter(e => e.era === era) : events;

  allItemsDataSet.clear();
  allItemsDataSet.add(
    filtered.map(ev => ({
      id: ev.id,
      group: ev.era,
      content: `<strong>${ev.year}</strong> — ${ev.title}`,
      start: new Date(ev.yearNum, 0, 1),
      className: eraClasses[ev.era] || "era-modern",
      title: `${ev.title} (${ev.year})`
    }))
  );

  timeline.fit({ animation: true });

  document.querySelectorAll(".era-pill").forEach(btn => {
    const isActive = (!era && btn.dataset.era === "ყველა") || btn.dataset.era === era;
    btn.classList.toggle("active", isActive);
  });
}

export function renderTimelineDetail(events, id) {
  const idx = events.findIndex(e => e.id === id);
  if (idx === -1) return;
  currentSelectedId = id;
  const ev = events[idx];
  const prevEv = events[(idx - 1 + events.length) % events.length];
  const nextEv = events[(idx + 1) % events.length];

  const detailEl = document.getElementById("timeline-detail");
  detailEl.innerHTML = `
    <img src="${ev.image}" alt="${ev.title}" class="zoomable-img" title="დააკლიკეთ გასადიდებლად" />
    <div>
      <div class="detail-meta">
        <span class="badge badge-accent">${ev.year}</span>
        <span class="badge">${ev.era}</span>
        <span class="badge">${ev.category}</span>
      </div>
      <h2>${ev.title}</h2>
      <p style="margin-top:0.75rem; color:#e2e8f0;">${ev.description}</p>
      <div class="detail-facts">
        <div><strong>არქიტექტორი / ეპოქა</strong>${ev.architect}</div>
        <div><strong>GPS კოორდინატები</strong>${ev.coords[0]}, ${ev.coords[1]}</div>
      </div>
      <div class="detail-nav">
        <button class="btn-secondary" id="prev-event-btn">← ${prevEv.title}</button>
        <button class="btn-primary" id="next-event-btn">${nextEv.title} →</button>
      </div>
    </div>
  `;

  detailEl.querySelector("#prev-event-btn").addEventListener("click", () => {
    EventBus.emit("eventSelected", { id: prevEv.id, source: "detail" });
  });
  detailEl.querySelector("#next-event-btn").addEventListener("click", () => {
    EventBus.emit("eventSelected", { id: nextEv.id, source: "detail" });
  });
}
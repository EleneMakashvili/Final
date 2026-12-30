import { eventsData, historicalDataset } from "./data.js";
import { EventBus } from "./state.js";
import { initGallery, goToSlideById } from "./gallery.js";
import { initTimeline, renderTimelineDetail, focusTimelineItem, filterTimelineByEra } from "./timeline.js";
import { initMap, focusMapMarker, filterMapByEra } from "./map.js";
import { initChart } from "./chart.js";

document.addEventListener("DOMContentLoaded", () => {
  initGallery(eventsData);
  initTimeline(eventsData);
  initMap(eventsData);
  initChart(historicalDataset);

  // GSAP Animations & Scroll Progress Bar
  gsap.registerPlugin(ScrollTrigger);
  gsap.from(".hero-content > *", { opacity: 0, y: 24, duration: 0.8, stagger: 0.12 });

  gsap.to("#progress-bar", {
    width: "100%",
    ease: "none",
    scrollTrigger: {
      scrub: 0.3,
      start: "top top",
      end: "bottom bottom"
    }
  });

  gsap.utils.toArray(".section-container").forEach(section => {
    gsap.from(section, {
      opacity: 0,
      y: 30,
      duration: 0.75,
      scrollTrigger: { trigger: section, start: "top 85%" }
    });
  });

  const activeEraBadge = document.getElementById("active-era-badge");
  const resetBtn = document.getElementById("reset-filter");

  // Full Cross-Component Sync: Map <-> vis-timeline <-> Gallery <-> Detail Card
  EventBus.on("eventSelected", ({ id, source }) => {
    renderTimelineDetail(eventsData, id);
    goToSlideById(eventsData, id);
    if (source !== "timeline") focusTimelineItem(id);
    if (source !== "map") focusMapMarker(eventsData, id);

    const ev = eventsData.find(e => e.id === id);
    if (ev) activeEraBadge.textContent = ev.era;
  });

  // Era Filter Sync: D3 Chart / Era Pills -> Timeline & Map
  EventBus.on("eraSelected", ({ era }) => {
    filterTimelineByEra(eventsData, era);
    filterMapByEra(eventsData, era);
    activeEraBadge.textContent = era || "ყველა";

    if (era) {
      resetBtn.classList.remove("hidden");
    } else {
      resetBtn.classList.add("hidden");
      d3.selectAll(".bar").classed("selected", false);
    }
  });

  resetBtn.addEventListener("click", () => {
    EventBus.emit("eraSelected", { era: null });
  });

  // Auto-Guided Tour
  const tourBtn = document.getElementById("tour-btn");
  let tourInterval = null;
  let tourIdx = 0;

  tourBtn.addEventListener("click", () => {
    if (tourInterval) {
      clearInterval(tourInterval);
      tourInterval = null;
      tourBtn.classList.remove("active");
      tourBtn.textContent = "ავტომატური ტური";
      return;
    }

    tourBtn.classList.add("active");
    tourBtn.textContent = "ტურის გაჩერება";
    EventBus.emit("eventSelected", { id: eventsData[tourIdx].id, source: "tour" });

    tourInterval = setInterval(() => {
      tourIdx = (tourIdx + 1) % eventsData.length;
      EventBus.emit("eventSelected", { id: eventsData[tourIdx].id, source: "tour" });
    }, 3500);
  });

  // Image Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("zoomable-img")) {
      lightboxImg.src = e.target.src;
      lightboxCaption.textContent = e.target.alt || "";
      lightbox.classList.remove("hidden");
    }
  });

  const closeLightbox = () => lightbox.classList.add("hidden");
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
});
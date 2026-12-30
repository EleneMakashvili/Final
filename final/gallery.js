let swiperInstance = null;

export function initGallery(events) {
  const wrapper = document.getElementById("gallery-wrapper");
  const counter = document.getElementById("gallery-counter");

  wrapper.innerHTML = events.map(ev => `
    <div class="swiper-slide" data-id="${ev.id}">
      <img src="${ev.image}" alt="${ev.title}" class="zoomable-img" />
      <div class="slide-caption">
        <span>${ev.year} • ${ev.category} • ${ev.era}</span>
        <h3>${ev.title}</h3>
        <p>${ev.description}</p>
      </div>
    </div>
  `).join("");

  swiperInstance = new Swiper(".mySwiper", {
    loop: true,
    speed: 650,
    effect: "slide",
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev"
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true
    },
    on: {
      slideChange(sw) {
        counter.textContent = `${sw.realIndex + 1} / ${events.length}`;
      }
    }
  });
}

export function goToSlideById(events, id) {
  const index = events.findIndex(e => e.id === id);
  if (index !== -1 && swiperInstance) {
    swiperInstance.slideToLoop(index);
  }
}
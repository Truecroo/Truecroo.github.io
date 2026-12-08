const cards = [...document.querySelectorAll('.work-cases .case-card[id]')];
const links = [...document.querySelectorAll('.work-links a[href^="#"]')];
const galleries = new Map();
const lightbox = document.createElement('dialog');
lightbox.className = 'case-lightbox';
lightbox.innerHTML = '<button type="button" aria-label="Закрыть изображение">×</button><img alt="">';
document.body.append(lightbox);
const lightboxImage = lightbox.querySelector('img');
lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

for (const image of document.querySelectorAll('.work-cases figure img')) {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Увеличить: ${image.alt}`);
  function openImage() {
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
  }
  image.addEventListener('click', openImage);
  image.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openImage();
  });
}

for (const gallery of document.querySelectorAll('.case-gallery')) {
  const track = gallery.querySelector('.case-gallery-track');
  const slides = [...track.querySelectorAll('.case-slide')];
  const controls = document.createElement('div');
  controls.className = 'case-gallery-controls';
  controls.innerHTML = '<button type="button" aria-label="Предыдущий кадр">←</button><span class="case-gallery-count" aria-live="polite"></span><button type="button" aria-label="Следующий кадр">→</button>';
  gallery.after(controls);

  const [previous, next] = controls.querySelectorAll('button');
  const count = controls.querySelector('.case-gallery-count');
  track.tabIndex = 0;
  track.setAttribute('aria-label', 'Листать изображения проекта');

  function currentIndex() {
    return Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth) || 0));
  }

  function update() {
    const index = currentIndex();
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    for (const [slideIndex, slide] of slides.entries()) {
      if (slideIndex !== index) slide.querySelector('video')?.pause();
    }
  }

  function goTo(index) {
    track.scrollTo({
      left: Math.max(0, Math.min(slides.length - 1, index)) * track.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  previous.addEventListener('click', () => goTo(currentIndex() - 1));
  next.addEventListener('click', () => goTo(currentIndex() + 1));
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goTo(currentIndex() + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('scroll', update, { passive: true });
  galleries.set(gallery.closest('.case-card'), { track, update });
  update();
}

function showCase() {
  const selected = cards.find((card) => `#${card.id}` === window.location.hash) ?? cards[0];
  if (!selected) return;

  for (const card of cards) {
    if (card !== selected) card.querySelectorAll('video').forEach((video) => video.pause());
    card.hidden = card !== selected;
  }
  for (const link of links) {
    const active = link.hash === `#${selected.id}`;
    link.classList.toggle('is-current', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  const gallery = galleries.get(selected);
  if (gallery) {
    gallery.track.scrollTo({ left: 0, behavior: 'instant' });
    gallery.update();
  }
}

window.addEventListener('hashchange', () => {
  showCase();
  const layout = document.querySelector('.work-layout');
  if (layout) window.scrollTo({ top: window.scrollY + layout.getBoundingClientRect().top - 24, behavior: 'instant' });
});
showCase();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  }, { once: true });
}

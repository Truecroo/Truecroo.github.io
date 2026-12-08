const media = document.querySelector('.home-media');
const previewLinks = [...document.querySelectorAll('[data-preview]')];

if (media) {
  const reset = () => {
    const focused = document.activeElement?.dataset?.preview;
    media.dataset.active = focused || 'portrait';
  };

  for (const link of previewLinks) {
    link.addEventListener('pointerenter', () => { media.dataset.active = link.dataset.preview; });
    link.addEventListener('pointerleave', reset);
    link.addEventListener('focus', () => { media.dataset.active = link.dataset.preview; });
    link.addEventListener('blur', reset);
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  }, { once: true });
}

import { initCommon } from './common.js';

function initHeadroom() {
  const header = document.querySelector('.site-header');
  let lastY = window.scrollY;
  let queued = false;

  const update = () => {
    const y = Math.max(window.scrollY, 0); // ignore iOS overscroll
    const delta = y - lastY;
    if (y <= header.offsetHeight || delta < 0) header.classList.remove('is-hidden');
    else if (delta > 4 && !header.matches(':focus-within')) header.classList.add('is-hidden');
    lastY = y;
    queued = false;
  };

  // At most one update per frame, however fast the scrolling is.
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

function initReveal() {
  const sections = document.querySelectorAll('.reveal');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // animate once only
    });
  }, { threshold: 0.1 });
  sections.forEach((section) => observer.observe(section));
}

// Some touch browsers do not focus a non-control element on tap.
function initDisabledCards() {
  document.querySelectorAll('.card--disabled').forEach((card) => {
    card.addEventListener('click', () => card.focus());
  });
}

initCommon();
initHeadroom();
initReveal();
initDisabledCards();

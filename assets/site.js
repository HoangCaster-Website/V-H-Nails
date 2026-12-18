const mobileMenu = document.querySelector('.mobile-nav');

mobileMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) mobileMenu.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenu.open) {
    mobileMenu.open = false;
    mobileMenu.querySelector('summary').focus();
  }
});

document.addEventListener('click', (event) => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});

function openLinkedPrice(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target instanceof HTMLDetailsElement && target.closest('.price-list')) {
    target.open = true;
    return target;
  }
}

document.querySelectorAll('.service-card').forEach((card) => {
  card.addEventListener('click', () => openLinkedPrice(card.hash));
});

window.addEventListener('hashchange', () => openLinkedPrice(window.location.hash));

const initialPrice = openLinkedPrice(window.location.hash);
if (initialPrice) {
  requestAnimationFrame(() => initialPrice.scrollIntoView({ behavior: 'instant' }));
}

const gallery = document.querySelector('.gallery-track');
const galleryItems = Array.from(gallery.children);
const galleryControls = document.querySelector('.gallery-controls');
const previousLook = galleryControls.querySelector('[data-gallery-previous]');
const nextLook = galleryControls.querySelector('[data-gallery-next]');
const galleryPosition = galleryControls.querySelector('.gallery-position');

function galleryStep() {
  return galleryItems[1].offsetLeft - galleryItems[0].offsetLeft;
}

function activeLook() {
  const end = gallery.scrollWidth - gallery.clientWidth;
  if (end <= 1) return 0;
  if (gallery.scrollLeft >= end - 1) return galleryItems.length - 1;
  return Math.round(gallery.scrollLeft / galleryStep());
}

function updateGalleryControls() {
  const index = activeLook();
  previousLook.disabled = index === 0;
  nextLook.disabled = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 1;
  galleryPosition.textContent = (index + 1) + ' / ' + galleryItems.length;
}

previousLook.addEventListener('click', () => gallery.scrollTo({ left: (activeLook() - 1) * galleryStep() }));
nextLook.addEventListener('click', () => gallery.scrollTo({ left: (activeLook() + 1) * galleryStep() }));
gallery.addEventListener('scroll', updateGalleryControls, { passive: true });
window.addEventListener('resize', updateGalleryControls);
galleryControls.hidden = false;
updateGalleryControls();

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('photo-pending');
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .14 });

  document.querySelectorAll('[data-reveal], [data-image-reveal]').forEach((element) => {
    if (element.hasAttribute('data-image-reveal')) element.classList.add('photo-pending');
    observer.observe(element);
  });
}

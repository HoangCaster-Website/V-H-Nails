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

const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');
const heroStage = document.querySelector('.hero-stage');
const heroSlides = Array.from(heroStage.querySelectorAll('.hero-photo'));
const heroControls = heroStage.querySelector('.hero-controls');
const heroChoices = Array.from(heroControls.querySelectorAll('[data-hero-select]'));
const heroLookName = heroControls.querySelector('.hero-look-name');
const heroVideo = heroStage.querySelector('.hero-video');
const videoButton = heroControls.querySelector('.hero-video-toggle');
let currentHero = 0;
let requestedHero = 0;
let wantsVideo = motionPreference.matches;
let heroVisible = !('IntersectionObserver' in window);

function updateHeroControls() {
  const showsVideo = heroVideo.classList.contains('is-visible');
  const playing = wantsVideo && !heroVideo.paused;
  videoButton.setAttribute('aria-label', playing ? 'Video pausieren' : 'Video abspielen');
  videoButton.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
  heroLookName.textContent = showsVideo ? 'Film' : heroChoices[currentHero].dataset.lookName;
  heroChoices.forEach((button, index) => {
    button.setAttribute('aria-pressed', String(!showsVideo && index === currentHero));
  });
}

async function showHero(index) {
  wantsVideo = false;
  heroVideo.pause();
  requestedHero = index;
  if (index !== currentHero) {
    const image = heroSlides[index].querySelector('img');
    const ready = await image.decode().then(() => true, () => false);
    if (wantsVideo || requestedHero !== index) return;
    if (!ready) index = currentHero;
  }
  if (index !== currentHero) {
    heroSlides.forEach((slide, position) => {
      const selected = position === index;
      slide.classList.toggle('is-previous', position === currentHero);
      slide.classList.toggle('is-current', selected);
      slide.classList.toggle('is-entering', selected);
      slide.setAttribute('aria-hidden', String(!selected));
    });
    currentHero = index;
  }
  heroVideo.classList.remove('is-visible');
  updateHeroControls();
}

function syncHeroVideo() {
  if (wantsVideo && heroVisible && !document.hidden) {
    if (!heroVideo.getAttribute('src')) heroVideo.src = heroVideo.dataset.src;
    heroVideo.play().catch(updateHeroControls);
  } else {
    heroVideo.pause();
  }
  updateHeroControls();
}

heroChoices.forEach((button) => {
  button.addEventListener('click', () => showHero(Number(button.dataset.heroSelect)));
});
videoButton.addEventListener('click', () => {
  wantsVideo = heroVideo.paused;
  syncHeroVideo();
});
heroVideo.addEventListener('playing', () => {
  if (wantsVideo) heroVideo.classList.add('is-visible');
  updateHeroControls();
});
heroVideo.addEventListener('pause', updateHeroControls);
heroVideo.addEventListener('error', () => {
  heroVideo.classList.remove('is-visible');
  updateHeroControls();
});
motionPreference.addEventListener('change', ({ matches }) => {
  if (!matches) {
    wantsVideo = false;
    heroVideo.classList.remove('is-visible');
    syncHeroVideo();
  }
});
document.addEventListener('visibilitychange', syncHeroVideo);
heroControls.hidden = false;
syncHeroVideo();

if ('IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.intersectionRatio >= .35;
    syncHeroVideo();
  }, { threshold: .35 });
  heroObserver.observe(heroStage);
}

if ('IntersectionObserver' in window && motionPreference.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      observer.unobserve(element);
      const reveal = () => {
        element.classList.remove('photo-pending');
        element.classList.add('in-view');
      };
      const photo = element.querySelector('.photo-reveal img');
      if (photo) photo.decode().then(reveal, reveal);
      else reveal();
    });
  }, { threshold: .14 });

  document.querySelectorAll('[data-reveal], [data-image-reveal]').forEach((element) => {
    if (element.hasAttribute('data-image-reveal')) element.classList.add('photo-pending');
    observer.observe(element);
  });
}

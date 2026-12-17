const preloader = document.querySelector('#sitePreloader');
const preloaderBar = document.querySelector('#preloaderBar');
const preloaderCount = document.querySelector('#preloaderCount');
const loaderReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const loaderStartedAt = performance.now();
const loaderMinDuration = loaderReducedMotion ? 250 : 1450;
let loaderProgress = 0;
let pageHasLoaded = false;
let loaderFinished = false;

function completePreloader() {
  if (loaderFinished) return;
  loaderFinished = true;
  loaderProgress = 100;
  preloaderBar.style.transform = 'scaleX(1)';
  preloaderCount.textContent = '100';
  setTimeout(() => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('page-ready');
    preloader.classList.add('is-leaving');
    preloader.addEventListener('transitionend', () => preloader.remove(), { once: true });
    setTimeout(() => preloader.remove(), 1200);
  }, loaderReducedMotion ? 40 : 220);
}

function updatePreloader() {
  const target = pageHasLoaded ? 100 : Math.min(88, (performance.now() - loaderStartedAt) / 15);
  loaderProgress += (target - loaderProgress) * (pageHasLoaded ? 0.14 : 0.055);
  if (pageHasLoaded && loaderProgress > 99.25) {
    completePreloader();
    return;
  }
  const rounded = Math.min(99, Math.round(loaderProgress));
  preloaderBar.style.transform = `scaleX(${loaderProgress / 100})`;
  preloaderCount.textContent = String(rounded).padStart(2, '0');
  requestAnimationFrame(updatePreloader);
}

function markPageLoaded() {
  const remaining = Math.max(0, loaderMinDuration - (performance.now() - loaderStartedAt));
  setTimeout(() => { pageHasLoaded = true; }, remaining);
}

if (document.readyState === 'complete') markPageLoaded();
else window.addEventListener('load', markPageLoaded, { once: true });
setTimeout(() => { pageHasLoaded = true; }, 4500);
requestAnimationFrame(updatePreloader);

const flavours = {
  mango: { name: 'Mango', color: '#f7ad18', emoji: '🥭', image: 'assets/products/mango.png' },
  orange: { name: 'Orange', color: '#f36b21', emoji: '🍊', image: 'assets/products/orange.png' },
  strawberry: { name: 'Strawberry', color: '#ed5574', emoji: '🍓', image: 'assets/products/strawberry.png' },
  lychee: { name: 'Lychee', color: '#e8719a', emoji: '', image: 'assets/products/lychee.png' },
  pomegranate: { name: 'Pomegranate', color: '#b91746', emoji: '', image: 'assets/products/pomegranate.png' }
};

const hero = document.querySelector('.hero');
const heroProduct = document.querySelector('.hero-product');
const heroBottle = document.querySelector('#heroBottle');
const flavourName = document.querySelector('#flavourName');
const fruitEls = document.querySelectorAll('.fruit');
const dots = document.querySelectorAll('.flavour-dot');
const flavourControl = document.querySelector('.flavour-control');
const flavourKeys = Object.keys(flavours);
const flavourTimer = document.querySelector('.flavour-timer i');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const autoDelay = 4800;
let autoTimer;
let switchTimer;
let heroIsVisible = true;
let interactionPaused = false;

function selectFlavour(key, { resetAutoplay = true } = {}) {
  const flavour = flavours[key];
  if (!flavour) return;
  if (hero.dataset.flavour === key) {
    if (resetAutoplay) scheduleAutoplay();
    return;
  }
  clearTimeout(switchTimer);
  heroProduct.classList.add('switching');
  dots.forEach(dot => {
    const active = dot.dataset.flavour === key;
    dot.classList.toggle('active', active);
    dot.setAttribute('aria-pressed', String(active));
  });
  switchTimer = setTimeout(() => {
    hero.style.setProperty('--hero', flavour.color);
    hero.dataset.flavour = key;
    heroBottle.src = flavour.image;
    heroBottle.alt = `Suncoolz ${flavour.name} Basil Seed Drink bottle`;
    flavourName.textContent = flavour.name;
    fruitEls.forEach(el => {
      el.textContent = flavour.emoji;
      el.dataset.fruit = key;
    });
    heroProduct.classList.remove('switching');
  }, 260);
  if (resetAutoplay) scheduleAutoplay();
}

function advanceFlavour() {
  const currentIndex = flavourKeys.indexOf(hero.dataset.flavour);
  const nextKey = flavourKeys[(currentIndex + 1) % flavourKeys.length];
  selectFlavour(nextKey, { resetAutoplay: false });
  scheduleAutoplay();
}

function scheduleAutoplay() {
  clearTimeout(autoTimer);
  flavourTimer.classList.remove('running');
  void flavourTimer.offsetWidth;
  if (reducedMotion.matches || document.hidden || interactionPaused || !heroIsVisible) return;
  flavourTimer.style.setProperty('--auto-delay', `${autoDelay}ms`);
  flavourTimer.classList.add('running');
  autoTimer = setTimeout(advanceFlavour, autoDelay);
}

dots.forEach(dot => {
  dot.setAttribute('aria-pressed', String(dot.classList.contains('active')));
  dot.addEventListener('click', () => selectFlavour(dot.dataset.flavour));
});

heroProduct.addEventListener('click', advanceFlavour);
heroProduct.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    advanceFlavour();
  }
});

flavourControl.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') {
    interactionPaused = true;
    scheduleAutoplay();
  }
});
flavourControl.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') {
    interactionPaused = false;
    scheduleAutoplay();
  }
});
flavourControl.addEventListener('focusin', () => { interactionPaused = true; scheduleAutoplay(); });
flavourControl.addEventListener('focusout', event => {
  if (!flavourControl.contains(event.relatedTarget)) {
    interactionPaused = false;
    scheduleAutoplay();
  }
});
document.addEventListener('visibilitychange', scheduleAutoplay);
reducedMotion.addEventListener('change', scheduleAutoplay);

new IntersectionObserver(([entry]) => {
  heroIsVisible = entry.isIntersecting;
  scheduleAutoplay();
}, { threshold: 0.16 }).observe(hero);

document.querySelectorAll('[data-card-flavour]').forEach(card => {
  card.addEventListener('click', () => {
    selectFlavour(card.dataset.cardFlavour);
    document.querySelector('#home').scrollIntoView({ behavior: 'smooth' });
  });
});

const menuButton = document.querySelector('.menu-button');
const mobileMenu = document.querySelector('.mobile-menu');
function toggleMenu(force) {
  const isOpen = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', isOpen);
  menuButton.classList.toggle('open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}
menuButton.addEventListener('click', () => toggleMenu());
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMenu(false)));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, index) => {
  if (el.classList.contains('product-card')) {
    el.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`);
  }
  observer.observe(el);
});

const pageProgress = document.querySelector('.page-progress span');
const siteHeader = document.querySelector('.site-header');
const parallaxItems = [
  ...document.querySelectorAll('.fruit'),
  document.querySelector('.hero-product'),
  document.querySelector('.goodness-art img'),
  document.querySelector('.story-visual img'),
  ...document.querySelectorAll('.bottle-line img')
].filter(Boolean);
let ticking = false;

function updateScrollMotion() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  pageProgress.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
  siteHeader.classList.toggle('scrolled', window.scrollY > 70);

  if (!reducedMotion.matches) {
    const viewportCenter = window.innerHeight / 2;
    parallaxItems.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      const distance = rect.top + rect.height / 2 - viewportCenter;
      const speed = item.classList.contains('hero-product') ? -0.045 : (index % 2 ? 0.035 : -0.028);
      const offset = Math.max(-34, Math.min(34, distance * speed));
      item.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
    });
  }
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateScrollMotion);
    ticking = true;
  }
}, { passive: true });

updateScrollMotion();
scheduleAutoplay();

const cursorRoot = document.querySelector('.sun-cursor');
const cursorBlob = document.querySelector('.sun-cursor-blob');
const cursorDot = document.querySelector('.sun-cursor-dot');
const cursorLabel = cursorBlob.querySelector('span');
const finePointer = window.matchMedia('(pointer: fine)');
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;
let followerX = pointerX;
let followerY = pointerY;
let dotX = pointerX;
let dotY = pointerY;
let cursorAngle = 0;
let cursorStretch = 1;
let lastCursorTime = performance.now();
let cursorInitialized = false;
let cursorFrame;

function renderCursor(time) {
  const deltaTime = Math.min(Math.max((time - lastCursorTime) / 1000, 0), 0.034);
  lastCursorTime = time;

  const followerEase = 1 - Math.exp(-13.5 * deltaTime);
  const dotEase = 1 - Math.exp(-34 * deltaTime);
  followerX += (pointerX - followerX) * followerEase;
  followerY += (pointerY - followerY) * followerEase;
  dotX += (pointerX - dotX) * dotEase;
  dotY += (pointerY - dotY) * dotEase;

  const lagX = pointerX - followerX;
  const lagY = pointerY - followerY;
  const lagDistance = Math.hypot(lagX, lagY);
  if (lagDistance > 1.5) {
    const targetAngle = Math.atan2(lagY, lagX) * 180 / Math.PI;
    const angleDelta = ((targetAngle - cursorAngle + 540) % 360) - 180;
    cursorAngle += angleDelta * (1 - Math.exp(-11 * deltaTime));
  }

  const maxStretch = cursorRoot.classList.contains('active') ? 0.045 : 0.11;
  const targetStretch = 1 + Math.min(maxStretch, lagDistance * 0.0018);
  cursorStretch += (targetStretch - cursorStretch) * (1 - Math.exp(-10 * deltaTime));

  cursorBlob.style.transform = `translate3d(${followerX.toFixed(2)}px,${followerY.toFixed(2)}px,0) translate(-50%,-50%) rotate(${cursorAngle.toFixed(2)}deg) scaleX(${cursorStretch.toFixed(3)})`;
  cursorDot.style.transform = `translate3d(${dotX.toFixed(2)}px,${dotY.toFixed(2)}px,0) translate(-50%,-50%)`;
  cursorLabel.style.transform = `rotate(${-cursorAngle.toFixed(2)}deg)`;
  cursorFrame = requestAnimationFrame(renderCursor);
}

function enableCursor() {
  if (!finePointer.matches || reducedMotion.matches) return;
  document.documentElement.classList.add('custom-cursor-ready');
  if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);
}

function disableCursor() {
  document.documentElement.classList.remove('custom-cursor-ready');
  cursorRoot.classList.remove('visible', 'active', 'pressed');
  cancelAnimationFrame(cursorFrame);
  cursorFrame = null;
}

window.addEventListener('pointermove', event => {
  if (!finePointer.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  if (!cursorInitialized) {
    followerX = dotX = pointerX;
    followerY = dotY = pointerY;
    cursorAngle = 0;
    cursorStretch = 1;
    lastCursorTime = performance.now();
    cursorInitialized = true;
  }
  cursorRoot.classList.add('visible');
}, { passive: true });

document.addEventListener('pointerover', event => {
  const target = event.target.closest('[data-cursor],a,button');
  if (!target) return;
  cursorLabel.textContent = target.dataset.cursor || (target.matches('a') ? 'Go' : 'Tap');
  cursorRoot.classList.add('active');
});

document.addEventListener('pointerout', event => {
  const target = event.target.closest('[data-cursor],a,button');
  if (target && !target.contains(event.relatedTarget)) cursorRoot.classList.remove('active');
});

document.addEventListener('pointerdown', () => cursorRoot.classList.add('pressed'));
document.addEventListener('pointerup', () => cursorRoot.classList.remove('pressed'));
document.documentElement.addEventListener('mouseleave', () => {
  cursorRoot.classList.remove('visible');
  cursorInitialized = false;
});
finePointer.addEventListener('change', event => event.matches ? enableCursor() : disableCursor());
reducedMotion.addEventListener('change', event => event.matches ? disableCursor() : enableCursor());
enableCursor();

document.querySelector('#year').textContent = new Date().getFullYear();

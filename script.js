const flavours = {
  mango: { name: 'Mango', color: '#f7ad18', emoji: '🥭', image: 'assets/products/mango.png' },
  orange: { name: 'Orange', color: '#f36b21', emoji: '🍊', image: 'assets/products/orange.png' },
  strawberry: { name: 'Strawberry', color: '#ed5574', emoji: '🍓', image: 'assets/products/strawberry.png' },
  lychee: { name: 'Lychee', color: '#e8719a', emoji: '●', image: 'assets/products/lychee.png' },
  pomegranate: { name: 'Pomegranate', color: '#b91746', emoji: '🔴', image: 'assets/products/pomegranate.png' }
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
    fruitEls.forEach(el => el.textContent = flavour.emoji);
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
let previousX = pointerX;
let previousY = pointerY;
let cursorFrame;

function renderCursor() {
  followerX += (pointerX - followerX) * 0.16;
  followerY += (pointerY - followerY) * 0.16;
  const velocityX = pointerX - previousX;
  const velocityY = pointerY - previousY;
  const speed = Math.min(10, Math.hypot(velocityX, velocityY) * 0.045);
  const angle = Math.atan2(velocityY, velocityX) * 180 / Math.PI;
  cursorBlob.style.transform = `translate3d(${followerX}px,${followerY}px,0) translate(-50%,-50%) rotate(${angle}deg) scaleX(${1 + speed * 0.025})`;
  cursorLabel.style.transform = `rotate(${-angle}deg)`;
  previousX = pointerX;
  previousY = pointerY;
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
  cursorDot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0) translate(-50%,-50%)`;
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
document.documentElement.addEventListener('mouseleave', () => cursorRoot.classList.remove('visible'));
finePointer.addEventListener('change', event => event.matches ? enableCursor() : disableCursor());
reducedMotion.addEventListener('change', event => event.matches ? disableCursor() : enableCursor());
enableCursor();

document.querySelector('#year').textContent = new Date().getFullYear();

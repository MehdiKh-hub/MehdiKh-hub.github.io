import { mountCity } from './city.js';

function setupMenu(signal) {
  const toggle = document.querySelector('#menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  const desktop = matchMedia('(min-width: 990px)');
  const lockScroll = () => { document.body.style.overflow = 'hidden'; };
  const unlockScroll = () => { document.body.style.overflow = ''; };
  document.documentElement.classList.add('enhanced');
  toggle.hidden = false;

  toggle.addEventListener('click', () => {
    toggle.focus({preventScroll: true});
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    lockScroll();
  }, {signal});

  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    unlockScroll();
  }, {signal});

  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) {
      // Remove the scroll lock before the default anchor navigation.
      unlockScroll();
      menu.close();
    } else if (event.target === menu) {
      const bounds = menu.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right) menu.close();
    }
  }, {signal});

  desktop.addEventListener('change', () => {
    if (desktop.matches && menu.open) menu.close();
  }, {signal});

  signal.addEventListener('abort', () => {
    if (menu.open) menu.close();
    toggle.setAttribute('aria-expanded', 'false');
    unlockScroll();
  }, {once: true});
}

function setupScroll(signal) {
  const root = document.documentElement;
  const sections = [...document.querySelectorAll('main section[id]')];
  const nav = document.querySelectorAll('[data-section]');
  const progress = document.querySelector('.progress');
  const alternate = document.querySelector('[data-language-switch]');
  let frame = 0;
  let active;

  function update() {
    frame = 0;
    const offset = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.setProperty('--scroll-progress', max > 0 ? Math.min(1, Math.max(0, offset / max)) : 0);
    const edge = window.innerHeight * .38;
    let current = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top > edge) break;
      current = section.id;
    }
    if (max > 0 && offset >= max - 3) current = sections.at(-1).id;
    if (current === active) return;
    active = current;
    nav.forEach((link) => {
      if (link.dataset.section === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    alternate.hash = active === 'home' ? '' : active;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  const layout = new ResizeObserver(schedule);
  layout.observe(document.body);
  window.addEventListener('scroll', schedule, {passive: true, signal});
  window.addEventListener('resize', schedule, {signal});
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    layout.disconnect();
  }, {once: true});
  update();
}

function setupDetails(signal) {
  const timeline = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.1});
  document.querySelectorAll('.timeline-item').forEach((item) => timeline.observe(item));
  signal.addEventListener('abort', () => timeline.disconnect(), {once: true});

  const pointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  document.querySelectorAll('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (!pointer.matches || event.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--light-x', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--light-y', `${event.clientY - bounds.top}px`);
    }, {passive: true, signal});
  });
}

function setupActions(signal) {
  const copy = document.querySelector('#copy-email');
  const address = document.querySelector('#email-address');
  const status = document.querySelector('#copy-status');
  const print = document.querySelector('[data-print]');
  let toastTimer;
  let printDetails = [];
  copy.hidden = false;
  print.hidden = false;

  copy.addEventListener('click', async () => {
    clearTimeout(toastTimer);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = copy.dataset.success;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = copy.dataset.error;
    }
    if (!signal.aborted) {
      toastTimer = setTimeout(() => { status.textContent = ''; }, 4500);
    }
  }, {signal});
  signal.addEventListener('abort', () => clearTimeout(toastTimer), {once: true});

  window.addEventListener('beforeprint', () => {
    printDetails = [...document.querySelectorAll('details:not([open])')];
    printDetails.forEach((item) => { item.open = true; });
  }, {signal});
  window.addEventListener('afterprint', () => {
    printDetails.forEach((item) => { item.open = false; });
    printDetails = [];
  }, {signal});
  print.addEventListener('click', () => window.print(), {signal});
}

function start() {
  const controller = new AbortController();
  const { signal } = controller;
  setupMenu(signal);
  setupScroll(signal);
  setupDetails(signal);
  setupActions(signal);
  mountCity(document.querySelector('#city'), signal);
  window.addEventListener('pagehide', () => controller.abort(), {once: true, signal});
}

start();
window.addEventListener('pageshow', (event) => { if (event.persisted) start(); });

/* =========================================================
   FABÍOLA K"BELOS — configuração e interações
   ========================================================= */

/* ---------------------------------------------------------
   CONFIGURAÇÃO — edite apenas aqui
   whatsappNumber: código do país + DDD + número, só dígitos.
   address: também usado no link do Google Maps do rodapé.
   --------------------------------------------------------- */
const CONFIG = {
  whatsappNumber: '5584994053317', // (84) 99405-3317
  instagramUrl: 'https://www.instagram.com/fabiolakbelos/',
  instagramHandle: '@fabiolakbelos',
  address: 'Rua Manoel Monteiro Filho, 200 — Passagem de Areia, Parnamirim/RN',
  messages: {
    main: 'Olá! Conheci seu site e gostaria de saber mais sobre os serviços e consultar os horários disponíveis para agendamento.',
    services: 'Olá! Tenho interesse em realizar um procedimento no meu cabelo e gostaria de saber mais sobre valores e disponibilidade.',
    // Usada nos cards de serviço; {servico} é substituído pelo nome do serviço.
    service: 'Olá! Tenho interesse no serviço de {servico} e gostaria de saber mais sobre valores e disponibilidade.'
  }
};

document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- WhatsApp ---------- */
function waLink(message) {
  const number = CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll('[data-wa]').forEach((el) => {
  const type = el.dataset.wa;
  const service = el.dataset.service;
  const message = service
    ? CONFIG.messages.service.replace('{servico}', service.toLowerCase())
    : CONFIG.messages[type] || CONFIG.messages.main;
  el.href = waLink(message);
});

/* ---------- Dados de contato ---------- */
document.querySelectorAll('[data-config="address"]').forEach((el) => { el.textContent = CONFIG.address; });
document.querySelectorAll('[data-config="instagramHandle"]').forEach((el) => { el.textContent = CONFIG.instagramHandle; });
document.querySelectorAll('[data-config="maps"]').forEach((el) => { el.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.address)}`; });
document.querySelectorAll('[data-config="instagram"]').forEach((el) => { el.href = CONFIG.instagramUrl; });
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Fallback de imagens ---------- */
document.querySelectorAll('main img').forEach((img) => {
  const set = (failed) => {
    img.classList.toggle('img-fallback', failed);
    img.parentElement.classList.toggle('has-fallback', failed);
  };
  img.addEventListener('error', () => set(true));
  img.addEventListener('load', () => set(false));
});

/* ---------- Header ---------- */
const header = document.getElementById('header');
const nav = document.getElementById('nav');
const toggle = document.getElementById('menuToggle');
let lastY = window.scrollY;
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 24);
  const menuOpen = nav.classList.contains('is-open');
  header.classList.toggle('is-hidden', !menuOpen && y > 520 && y > lastY + 4);
  if (y < lastY - 4 || y < 520) header.classList.remove('is-hidden');
  lastY = y;
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('no-scroll', open);
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });
window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

/* ---------- Link ativo no menu ---------- */
const navLinks = [...document.querySelectorAll('.nav__link')];
const sections = navLinks.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach((s) => spy.observe(s));

/* ---------- Animações de entrada ---------- */
// Quando os efeitos avançados (fx.js + GSAP) estão ativos, eles cuidam das entradas.
// Se o fx.js não carregar, o <head> chama window.startReveal() como reserva.
window.startReveal = () => {
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  // Escalonamento suave entre elementos irmãos
  document.querySelectorAll('.services__grid, .gallery, .features__grid, .hero__content').forEach((group) => {
    group.querySelectorAll(':scope > .reveal').forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`));
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el) => io.observe(el));
}
};
if (!document.documentElement.classList.contains('fx')) window.startReveal();

/* ---------- Fotos com profundidade (hero e sobre): paralaxe suave ---------- */
(() => {
  const blocks = [...document.querySelectorAll('[data-depth]')];
  if (!blocks.length || reduceMotion) return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, lim = 1) => Math.max(-lim, Math.min(lim, v));

  blocks.forEach((depth) => {
    const area = depth.closest('section') || depth;
    let frame = 0;
    const set = (mx, my) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        depth.style.setProperty('--mx', mx.toFixed(3));
        depth.style.setProperty('--my', my.toFixed(3));
      });
    };
    if (finePointer) {
      area.addEventListener('pointermove', (e) => {
        const r = depth.getBoundingClientRect();
        set(clamp((e.clientX - (r.left + r.width / 2)) / r.width), clamp((e.clientY - (r.top + r.height / 2)) / r.height));
      });
      area.addEventListener('pointerleave', () => set(0, 0));
    }
  });

  // Rolagem: elementos de fundo se movem mais devagar (--sy = distância até o centro da tela)
  let sFrame = 0;
  const onScroll = () => {
    cancelAnimationFrame(sFrame);
    sFrame = requestAnimationFrame(() => {
      blocks.forEach((depth) => {
        const r = depth.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        const sy = clamp(window.innerHeight / 2 - (r.top + r.height / 2), 900);
        depth.style.setProperty('--sy', sy.toFixed(0));
      });
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- FAQ (accordion) ---------- */
document.querySelectorAll('[data-accordion] .acc-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.acc-item');
    const open = !item.classList.contains('is-open');
    item.parentElement.querySelectorAll('.acc-item.is-open').forEach((other) => {
      if (other !== item) {
        other.classList.remove('is-open');
        other.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
      }
    });
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });
});

/* ---------- Carrossel de avaliações (todas as telas) ---------- */
document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('[data-track]');
  const slides = [...track.children];
  const dotsWrap = carousel.querySelector('[data-dots]');
  const prev = carousel.querySelector('[data-prev]');
  const next = carousel.querySelector('[data-next]');
  const AUTOPLAY_MS = 6000;
  let dots = [];

  const pad = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const posOf = (i) => slides[i].offsetLeft - track.offsetLeft - pad();
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  // Quantas posições o carrossel consegue alcançar (ex.: 12 cards, 3 visíveis = 10 posições)
  const stops = () => {
    const max = maxScroll();
    const n = slides.findIndex((_, i) => posOf(i) >= max - 2);
    return n === -1 ? slides.length : n + 1;
  };
  const current = () => {
    const left = track.scrollLeft;
    if (left >= maxScroll() - 2) return stops() - 1;
    let idx = 0; let best = Infinity;
    slides.forEach((_, i) => { const d = Math.abs(posOf(i) - left); if (d < best) { best = d; idx = i; } });
    return idx;
  };
  const goTo = (i) => {
    const target = Math.max(0, Math.min(stops() - 1, i));
    track.scrollTo({ left: Math.min(posOf(target), maxScroll()), behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const buildDots = () => {
    const n = stops();
    if (dots.length === n) return;
    dotsWrap.innerHTML = '';
    dots = Array.from({ length: n }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Ir para a avaliação ${i + 1}`);
      b.addEventListener('click', () => { goTo(i); pauseFor(12000); });
      dotsWrap.appendChild(b);
      return b;
    });
  };
  const update = () => {
    const i = current();
    dots.forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll() - 2;
  };

  prev.addEventListener('click', () => { goTo(current() - 1); pauseFor(12000); });
  next.addEventListener('click', () => { goTo(current() + 1); pauseFor(12000); });
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current() - 1); }
  });
  window.addEventListener('resize', () => { buildDots(); update(); });
  buildDots(); update();

  // Autoplay suave: pausa com mouse em cima, foco, toque, fora da tela ou aba oculta
  if (reduceMotion) return;
  let hovering = false, focused = false, visible = false, pausedUntil = 0;
  function pauseFor(ms) { pausedUntil = Date.now() + ms; }
  carousel.addEventListener('pointerenter', () => { hovering = true; });
  carousel.addEventListener('pointerleave', () => { hovering = false; });
  carousel.addEventListener('focusin', () => { focused = true; });
  carousel.addEventListener('focusout', () => { focused = false; });
  track.addEventListener('touchstart', () => pauseFor(10000), { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .4 }).observe(carousel);
  setInterval(() => {
    if (!visible || hovering || focused || document.hidden || Date.now() < pausedUntil) return;
    const i = current();
    goTo(i >= stops() - 1 ? 0 : i + 1);
  }, AUTOPLAY_MS);
});

/* ---------- Galeria com ampliação ---------- */
(() => {
  const items = [...document.querySelectorAll('#gallery .g-item')];
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  if (!items.length || !lb) return;
  let index = 0;
  let lastFocus = null;

  function show(i) {
    index = (i + items.length) % items.length;
    const item = items[index];
    img.style.opacity = '0';
    img.onload = () => { img.style.opacity = '1'; };
    img.src = item.dataset.full || item.querySelector('img').src;
    img.alt = item.querySelector('img').alt;
    cap.textContent = item.dataset.caption || '';
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    lb.querySelector('[data-lb-close]').focus();
  }
  function close() {
    lb.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { lb.hidden = true; }, reduceMotion ? 0 : 300);
    if (lastFocus) lastFocus.focus();
  }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(index - 1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => show(index + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__figure')) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'Tab') { // mantém o foco dentro do lightbox
      const f = [...lb.querySelectorAll('button')];
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Swipe no celular
  let startX = 0;
  lb.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

/* =========================================================
   FABÍOLA K"BELOS — efeitos avançados (experimental)
   - Three.js: fundo de "seda" em movimento (topo e CTA final)
   - GSAP + ScrollTrigger + SplitText: animações de entrada
   - Motion: microinterações (botões magnéticos, mola ao clicar, inclinação dos cards)

   Para desligar tudo: abra o site com ?fx=0 no endereço,
   ou remova as 4 tags <script> do fim do index.html.
   ========================================================= */

import { animate, hover, press } from './assets/vendor/motion-lite.min.js';

const root = document.documentElement;
const { gsap, ScrollTrigger, SplitText } = window;

if (root.classList.contains('fx') && gsap && ScrollTrigger && SplitText) {
  window.__fxReady = true;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initGsap();
  initMotion(finePointer);
  initProgressBar();
  scheduleSilk();
} else if (root.classList.contains('fx')) {
  // Bibliotecas não carregaram: volta para as animações simples do script.js
  root.classList.remove('fx');
  window.startReveal?.();
}

/* ---------------------------------------------------------
   GSAP — entradas
   --------------------------------------------------------- */
function initGsap() {
  const ease = 'power3.out';
  const heroBits = '.hero .reveal';

  // Estado inicial de tudo que entra com animação (o CSS já esconde .reveal)
  gsap.set('.reveal', { autoAlpha: 0, y: 32 });

  // 1) Hero: abertura em sequência
  document.fonts.ready.then(() => {
    const tl = gsap.timeline({ defaults: { ease, duration: 1 } });
    const title = document.querySelector('.hero__title');

    tl.to('.hero .eyebrow', { autoAlpha: 1, y: 0, duration: .8 }, .1);

    if (title) {
      gsap.set(title, { autoAlpha: 1, y: 0 });
      const split = SplitText.create(title, { type: 'lines,words', mask: 'lines' });
      tl.from(split.words, { yPercent: 110, duration: 1.1, stagger: .07, ease: 'power4.out' }, .2);
    }

    tl.to(['.hero__text', '.hero__actions', '.hero__note'], { autoAlpha: 1, y: 0, stagger: .12 }, .6)
      .to('.hero__media', { autoAlpha: 1, y: 0, duration: 1.2 }, .3)
      // a figura "emerge" de trás da base do arco (o corte da base fica parado)
      .fromTo('.hero__stage', { '--rise': '120px' }, { '--rise': '0px', duration: 1.6, ease: 'expo.out' }, .5);
  });

  // 2) Demais elementos: entram em lotes ao rolar
  ScrollTrigger.batch(gsap.utils.toArray('.reveal').filter((el) => !el.matches(heroBits)), {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease, stagger: .1, overwrite: true }),
  });

  // 3) Títulos de seção: linhas sobem por trás de uma máscara
  document.fonts.ready.then(() => {
    gsap.utils.toArray('.section-title, .cta-final__title').forEach((el) => {
      if (el.closest('.hero')) return;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: .1,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });
  });

  // 4) Diferenciais: ícones giram de leve ao entrar
  gsap.utils.toArray('.feature__icon svg').forEach((icon) => {
    gsap.from(icon, {
      rotate: -90, scale: .4, autoAlpha: 0, duration: 1, ease: 'back.out(2)',
      scrollTrigger: { trigger: icon, start: 'top 90%', once: true },
    });
  });

  // 5) Galeria: as fotos se deslocam devagar dentro da moldura (paralaxe)
  gsap.utils.toArray('.g-item').forEach((item) => {
    const wrap = document.createElement('span');
    wrap.className = 'g-item__parallax';
    const img = item.querySelector('img');
    img.replaceWith(wrap);
    wrap.appendChild(img);
    gsap.fromTo(wrap, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Recalcula posições quando as imagens terminam de carregar
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------------------------------------------------------
   Barra de progresso de leitura (GSAP scrub)
   --------------------------------------------------------- */
function initProgressBar() {
  const bar = document.createElement('div');
  bar.className = 'fx-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.to(bar, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: .3 },
  });
}

/* ---------------------------------------------------------
   Motion — microinterações
   --------------------------------------------------------- */
function initMotion(finePointer) {
  const springy = { type: 'spring', stiffness: 260, damping: 18 };

  // Mola ao pressionar botões e links de WhatsApp
  press('.btn, .wa-float, .carousel__btn, .acc-trigger .acc-icon', (el) => {
    animate(el, { scale: .94 }, { type: 'spring', stiffness: 600, damping: 30 });
    return () => animate(el, { scale: 1 }, springy);
  });

  if (!finePointer) return;

  // Botões "magnéticos": seguem o cursor de leve
  document.querySelectorAll('.btn--primary, .btn--light, .wa-float').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const lim = (v, max) => Math.max(-max, Math.min(max, v));
      animate(el, { x: lim(dx * .18, 12), y: lim(dy * .3, 8) }, { type: 'spring', stiffness: 350, damping: 22 });
    });
    el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 220, damping: 12 }));
  });

  // Cards de serviço: inclinação 3D acompanhando o mouse
  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      animate(card, { rotateY: px * 7, rotateX: -py * 7, y: -6 }, { type: 'spring', stiffness: 200, damping: 20 });
    });
  });
  hover('.service-card', (card) => () => animate(card, { rotateX: 0, rotateY: 0, y: 0 }, springy));

  // Botão flutuante: entra com mola e dá um "aceno" depois de alguns segundos
  const wa = document.querySelector('.wa-float');
  if (wa) {
    wa.style.transform = 'scale(0)';
    animate(wa, { scale: [0, 1], rotate: [-30, 0] }, { type: 'spring', stiffness: 220, damping: 14, delay: 1.4 });
    setTimeout(() => animate(wa, { rotate: [0, -12, 10, -6, 0] }, { duration: .9 }), 7000);
  }
}

/* ---------------------------------------------------------
   Three.js — fundo de seda (carregado só depois da página)
   --------------------------------------------------------- */
function scheduleSilk() {
  const run = () => initSilk().catch(() => {});
  if (document.readyState === 'complete') idle(run);
  else window.addEventListener('load', () => idle(run), { once: true });
}
function idle(fn) {
  ('requestIdleCallback' in window) ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 600);
}

async function initSilk() {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
  if (navigator.connection?.saveData) return;

  const THREE = await import('./assets/vendor/three-lite.min.js');

  const targets = [
    { el: document.querySelector('.hero'), cls: 'fx-silk fx-silk--hero',
      c1: '#F9F4F5', c2: '#E9C9D5', c3: '#FFFFFF', alpha: .8, side: 1 },
    { el: document.querySelector('.cta-final'), cls: 'fx-silk fx-silk--cta',
      c1: '#4A1C32', c2: '#8E3F60', c3: '#EBD4DC', alpha: .85, side: 0 },
  ];

  targets.forEach((t) => t.el && createSilk(THREE, t));
}

function createSilk(THREE, { el, cls, c1, c2, c3, alpha, side }) {
  const mobile = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 1.25));
  renderer.domElement.className = cls;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTime: { value: Math.random() * 100 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(.5, .5) },
    uC1: { value: new THREE.Color(c1) },
    uC2: { value: new THREE.Color(c2) },
    uC3: { value: new THREE.Color(c3) },
    uAlpha: { value: alpha },
    uSide: { value: side },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse;
      uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
      uniform float uAlpha; uniform float uSide;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
        float t = uTime * 0.12;
        p += (uMouse - 0.5) * 0.12;
        // dobras de seda: domínio deformado por ondas
        vec2 q = p;
        q.x += 0.35 * sin(q.y * 2.1 + t * 1.3);
        q.y += 0.25 * sin(q.x * 1.7 - t * 0.9);
        float f = q.x * 1.4 + q.y * 2.2 + 0.6 * sin(q.x * 3.1 + t) + 0.4 * sin(q.y * 4.3 - t * 1.4);
        float band = 0.5 + 0.5 * sin(f * 4.2);
        float shade = smoothstep(0.0, 1.0, band);
        float sheen = pow(band, 12.0);
        vec3 col = mix(uC1, uC2, shade);
        col = mix(col, uC3, sheen * 0.8);
        float a = uAlpha * (0.45 + 0.55 * shade);
        float m = uSide > 0.5 ? smoothstep(0.2, 0.8, uv.x) : 1.0;
        m *= smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.85, uv.y);
        gl_FragColor = vec4(col, a * m);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = `${w}px`;
    renderer.domElement.style.height = `${h}px`;
    uniforms.uRes.value.set(w, h);
  };
  resize();
  new ResizeObserver(resize).observe(el);

  // Mouse influencia levemente as dobras (suavizado)
  const target = new THREE.Vector2(.5, .5);
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  });

  // Só anima quando a seção está visível
  let visible = false, raf = 0, last = performance.now();
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .05); last = now;
    uniforms.uTime.value += dt;
    uniforms.uMouse.value.lerp(target, .04);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(el);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  });

  renderer.render(scene, camera);
  gsap.fromTo(renderer.domElement, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: 'power2.out' });
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './cursor-swarm.js';

gsap.registerPlugin(ScrollTrigger);

const wordEl = document.getElementById('word');
const canvas = document.getElementById('particles');
const stage = document.getElementById('stage');
const cursor = document.getElementById('cursor');
const menu = document.getElementById('menu');
const menuItem = menu?.querySelector('.menu-item.enabled');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let animationUnlocked = false;
let particleTextBounds = null;

// Paleta de marca (Estudio Criatto): violeta de fondo, rosa y blanco
const PINK = '#ff2d95';
const LILAC = '#d9b3ff';
const INK = '#3a0a63';

const wait = (seconds) => new Promise((resolve) => gsap.delayedCall(seconds, resolve));

function ensureStyles() {
  if (document.getElementById('hero-intro-style')) return;
  const style = document.createElement('style');
  style.id = 'hero-intro-style';
  style.textContent = `
.hero-frame{position:absolute;z-index:60;border:1.5px solid ${PINK};pointer-events:none;opacity:0}
.hero-frame i{position:absolute;width:9px;height:9px;background:#fff;border:1.5px solid ${PINK};border-radius:2px}
.hero-frame i:nth-of-type(1){left:0;top:0}.hero-frame i:nth-of-type(2){left:100%;top:0}
.hero-frame i:nth-of-type(3){left:0;top:100%}.hero-frame i:nth-of-type(4){left:100%;top:100%}
.hero-frame b{position:absolute;left:50%;top:calc(100% + 12px);padding:5px 9px;border-radius:4px;background:${PINK};color:#fff;font:600 11px/1 Inter,'Helvetica Neue',system-ui,sans-serif;white-space:nowrap}
`;
  document.head.appendChild(style);
}

// Marco de selección estilo Figma alrededor de la palabra recién escrita
function showFrame() {
  ensureStyles();
  const s = stage.getBoundingClientRect();
  const w = wordEl.getBoundingClientRect();
  const pad = 12;
  const left = w.left - pad;
  const top = w.top - pad;
  const width = w.width + pad * 2;
  const height = w.height + pad * 2;
  const frame = document.createElement('div');
  frame.className = 'hero-frame';
  frame.setAttribute('aria-hidden', 'true');
  frame.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
  frame.querySelector('b').textContent = `PORTAFOLIO  ${Math.round(w.width)} × ${Math.round(w.height)}`;
  Object.assign(frame.style, {
    left: `${left - s.left}px`,
    top: `${top - s.top}px`,
    width: '0px',
    height: '0px',
  });
  stage.appendChild(frame);
  const handles = frame.querySelectorAll('i');
  const label = frame.querySelector('b');
  gsap.set(handles, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });
  gsap.set(label, { xPercent: -50, y: -4, opacity: 0 });
  return {
    element: frame,
    bounds: { left, top, right: left + width, bottom: top + height },
    width,
    height,
  };
}

function unlockParticles() {
  if (!canvas || animationUnlocked) return;
  animationUnlocked = true;
  gsap.to(canvas, { opacity: 1, duration: 0.25, ease: 'power1.out' });
  window.dispatchEvent(new Event('portfolio:start-particles'));
}

// Cada letra se disuelve cuando el frente de los cursores pasa por ella,
// y el canvas recibe esa misma posición: la burbuja nace donde estaba la letra.
function buildSweep(onFirstLetter) {
  let letters = Array.from(wordEl.querySelectorAll('.cs-c'));
  if (!letters.length) letters = Array.from(wordEl.children);
  let started = false;
  const items = letters.map((el) => {
    const r = el.getBoundingClientRect();
    return { el, x: r.left + r.width / 2, done: false };
  });
  return (frontX) => {
    items.forEach((item) => {
      if (item.done || frontX < item.x - 14) return;
      item.done = true;
      if (!started) {
        started = true;
        onFirstLetter?.();
      }
      gsap.to(item.el, { opacity: 0, filter: 'blur(7px)', duration: 0.4, ease: 'power1.out' });
    });
    window.dispatchEvent(new CustomEvent('portfolio:sweep', { detail: { x: frontX } }));
  };
}

function measureParticleText(context, width, height) {
  const characters = Array.from('PORTAFOLIO');
  const baseFontSize = 100;
  const baseLetterSpacing = 4.5;
  context.font = `${baseFontSize}px Anton, sans-serif`;
  const baseTextWidth = characters.reduce(
    (total, character) => total + context.measureText(character).width,
    baseLetterSpacing * (characters.length - 1),
  );
  const fontSize = Math.min(
    260,
    height * 0.3,
    width * 0.82 * baseFontSize / baseTextWidth,
  );
  const letterSpacing = baseLetterSpacing * fontSize / baseFontSize;
  context.font = `${fontSize}px Anton, sans-serif`;
  const characterWidths = characters.map((character) => context.measureText(character).width);
  const textWidth = characterWidths.reduce(
    (total, characterWidth) => total + characterWidth,
    letterSpacing * (characters.length - 1),
  );
  const metrics = context.measureText('PORTAFOLIO');
  const textHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || fontSize * 0.75;
  return {
    characters,
    characterWidths,
    fontSize,
    letterSpacing,
    startX: (width - textWidth) / 2,
    textWidth,
    textHeight,
  };
}

function createParticleWindow() {
  const stageBounds = stage.getBoundingClientRect();
  const canvasBounds = canvas.getBoundingClientRect();
  const particleBounds = {
    left: canvasBounds.left + particleTextBounds.left,
    top: canvasBounds.top + particleTextBounds.top,
    right: canvasBounds.left + particleTextBounds.right,
    bottom: canvasBounds.top + particleTextBounds.bottom,
  };
  particleBounds.width = particleBounds.right - particleBounds.left;
  particleBounds.height = particleBounds.bottom - particleBounds.top;
  const toolbarHeight = 56;
  const maxWidth = Math.max(0, stageBounds.width - 24);
  const width = Math.min(maxWidth, particleBounds.width + 112);
  const height = Math.min(
    Math.max(0, stageBounds.height - 24),
    toolbarHeight + particleBounds.height + 48,
  );
  const left = Math.max(12, Math.min(
    particleBounds.left - stageBounds.left + particleBounds.width / 2 - width / 2,
    stageBounds.width - width - 12,
  ));
  const top = Math.max(12, Math.min(
    particleBounds.top - stageBounds.top + particleBounds.height / 2 - (height + toolbarHeight) / 2,
    stageBounds.height - height - 12,
  ));
  const radius = 20;
  const frame = document.createElement('div');
  frame.className = 'hero-particle-window';
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('data-cs-ignore', '');
  frame.style.left = `${left}px`;
  frame.style.top = `${top}px`;
  frame.style.width = `${width}px`;
  frame.style.height = `${height}px`;
  frame.innerHTML = `
    <div class="hero-particle-window__glass"></div>
    <svg class="hero-particle-window__outline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <path class="hero-particle-window__edge hero-particle-window__top" d="M ${width - 1} ${radius} Q ${width - 1} 1 ${width - radius} 1 H ${radius}"></path>
      <path class="hero-particle-window__edge hero-particle-window__left-bottom" d="M ${radius} 1 Q 1 1 1 ${radius} V ${height - radius} Q 1 ${height - 1} ${radius} ${height - 1} H ${width / 2}"></path>
      <path class="hero-particle-window__edge hero-particle-window__right-bottom" d="M ${width - 1} ${radius} V ${height - radius} Q ${width - 1} ${height - 1} ${width - radius} ${height - 1} H ${width / 2}"></path>
    </svg>
    <div class="hero-particle-window__toolbar">
      <span class="hero-particle-window__divider"></span>
    </div>
    <div class="hero-particle-window__controls"><i></i><i></i><i></i></div>
    <svg class="hero-particle-window__add" viewBox="0 0 24 24">
      <path d="M12 4v16M4 12h16"></path>
    </svg>
    <svg class="hero-particle-window__pointer" viewBox="0 0 26 30">
      <path d="M2 2 3 24 9 18 14 28 19 25 14 15 23 15Z"></path>
    </svg>`;
  stage.appendChild(frame);

  const edges = Array.from(frame.querySelectorAll('.hero-particle-window__edge'));
  const controls = frame.querySelectorAll('.hero-particle-window__controls i');
  const glass = frame.querySelector('.hero-particle-window__glass');
  const toolbar = frame.querySelector('.hero-particle-window__toolbar');
  const divider = frame.querySelector('.hero-particle-window__divider');
  const add = frame.querySelector('.hero-particle-window__add');
  const pointer = frame.querySelector('.hero-particle-window__pointer');
  const edgeByAgent = {
    Tipografía: frame.querySelector('.hero-particle-window__top'),
    Color: frame.querySelector('.hero-particle-window__left-bottom'),
    Identidad: frame.querySelector('.hero-particle-window__right-bottom'),
  };
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const smoothReveal = (progress, threshold, span = 0.04) => {
    const value = clamp01((progress - threshold) / span);
    return value * value * (3 - 2 * value);
  };
  const segmentLength = (start, end) => Math.hypot(end.x - start.x, end.y - start.y);
  const polylineLength = (points) => points.slice(1).reduce(
    (total, current, index) => total + segmentLength(points[index], current),
    0,
  );
  const point = (x, y) => ({ x: stageBounds.left + x, y: stageBounds.top + y });
  const quadraticPoints = (start, control, end) => Array.from({ length: 12 }, (_, index) => {
    const t = (index + 1) / 12;
    const inverse = 1 - t;
    return {
      x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
      y: inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y,
    };
  });
  const routes = [
    {
      agentName: 'Tipografía',
      points: [
        point(left + radius, top + toolbarHeight / 2),
        point(left + width - 12, top + toolbarHeight / 2),
        point(left + width - 1, top + radius),
        ...quadraticPoints(
          point(left + width - 1, top + radius),
          point(left + width - 1, top + 1),
          point(left + width - radius, top + 1),
        ),
        point(left + radius, top + 1),
      ],
    },
    {
      agentName: 'Color',
      points: [
        point(left + radius, top + 1),
        ...quadraticPoints(
          point(left + radius, top + 1),
          point(left + 1, top + 1),
          point(left + 1, top + radius),
        ),
        point(left + 1, top + height - radius),
        ...quadraticPoints(
          point(left + 1, top + height - radius),
          point(left + 1, top + height - 1),
          point(left + radius, top + height - 1),
        ),
        point(left + width / 2, top + height - 1),
      ],
    },
    {
      agentName: 'Identidad',
      points: [
        point(left + width - 1, top + radius),
        point(left + width - 1, top + height - radius),
        ...quadraticPoints(
          point(left + width - 1, top + height - radius),
          point(left + width - 1, top + height - 1),
          point(left + width - radius, top + height - 1),
        ),
        point(left + width / 2, top + height - 1),
      ],
    },
  ];
  const typographyRoute = routes[0].points;
  const dividerLength = segmentLength(typographyRoute[0], typographyRoute[1]);
  const topStartDistance = dividerLength + segmentLength(typographyRoute[1], typographyRoute[2]);
  const topLength = polylineLength(typographyRoute) - topStartDistance;
  const identityRoute = routes[2].points;
  const pointerStartDistance = identityRoute.slice(1, 4).reduce(
    (total, current, index) => total + segmentLength(identityRoute[index], current),
    0,
  );
  const identityRouteLength = polylineLength(identityRoute);
  let visible = false;
  let topReveal = 0;
  let leftReveal = 0;
  let rightReveal = 0;

  edges.forEach((edge) => {
    const length = edge.getTotalLength();
    edge.style.strokeDasharray = `${length}`;
    edge.style.strokeDashoffset = `${length}`;
  });
  gsap.set([glass, toolbar, controls, add, pointer], { autoAlpha: 0 });

  const setGlassReveal = () => {
    const progress = Math.min(topReveal, leftReveal, rightReveal);
    glass.style.clipPath = `inset(0 0 ${(1 - progress) * 100}% 0 round ${radius}px)`;
    gsap.set(glass, { autoAlpha: progress > 0 ? 1 : 0 });
  };
  const revealStatic = () => {
    gsap.set(frame, { autoAlpha: 1 });
    edges.forEach((edge) => {
      edge.style.strokeDasharray = `${edge.getTotalLength()}`;
      edge.style.strokeDashoffset = '0';
    });
    gsap.set([glass, toolbar, controls, add, pointer], { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%' });
    glass.style.clipPath = `inset(0 0 0 0 round ${radius}px)`;
    toolbar.style.clipPath = `inset(0 0 0 0 round ${radius}px ${radius}px 0 0)`;
    gsap.set(divider, { scaleX: 1 });
  };
  const reveal = (agentName, progress, cursorPoint) => {
    if (!visible) {
      visible = true;
      gsap.set(frame, { autoAlpha: 1 });
    }

    const edge = edgeByAgent[agentName];
    if (agentName === 'Tipografía') {
      const distance = progress * polylineLength(typographyRoute);
      const toolbarProgress = clamp01(distance / dividerLength);
      const edgeProgress = clamp01((distance - topStartDistance) / topLength);
      topReveal = progress;
      edge.style.strokeDashoffset = `${edge.getTotalLength() * (1 - edgeProgress)}`;
      toolbar.style.clipPath = `inset(0 ${(1 - toolbarProgress) * 100}% 0 0 round ${radius}px ${radius}px 0 0)`;
      gsap.set(toolbar, { autoAlpha: toolbarProgress });
      gsap.set(divider, { scaleX: toolbarProgress, transformOrigin: 'left center' });

      Array.from(controls).forEach((control, index) => {
        const controlCenter = 24 + 8.5 + index * 28;
        const controlThreshold = (controlCenter - radius) / dividerLength;
        const controlProgress = smoothReveal(toolbarProgress, controlThreshold, 0.035);
        gsap.set(control, {
          autoAlpha: controlProgress,
          scale: 0.7 + controlProgress * 0.3,
          transformOrigin: '50% 50%',
        });
      });
      const addProgress = smoothReveal(toolbarProgress, 0.94, 0.06);
      gsap.set(add, { autoAlpha: addProgress, scale: 0.7 + addProgress * 0.3, transformOrigin: '50% 50%' });
      setGlassReveal();
    } else {
      edge.style.strokeDashoffset = `${edge.getTotalLength() * (1 - progress)}`;
      const localY = cursorPoint.y - stageBounds.top - top;
      const sideProgress = clamp01((localY - radius) / (height - radius * 2));
      if (agentName === 'Color') leftReveal = sideProgress;
      if (agentName === 'Identidad') {
        rightReveal = sideProgress;
        const pointerProgress = smoothReveal(progress, pointerStartDistance / identityRouteLength, 0.035);
        gsap.set(pointer, {
          autoAlpha: pointerProgress,
          scale: 0.7 + pointerProgress * 0.3,
          transformOrigin: '50% 50%',
        });
      }
      setGlassReveal();
    }
  };
  return { reveal, revealStatic, routes };
}

async function runFinale(swarm) {
  stage.classList.remove('is-building');
  const root = document.getElementById('root');
  if (root) {
    root.style.opacity = '1';
    root.style.visibility = 'visible';
    root.style.display = 'block';
  }
  let frame;
  let frameFading = false;
  const fadeFrame = () => {
    if (!frame || frameFading) return;
    frameFading = true;
    gsap.to(frame, { opacity: 0, duration: 0.35, ease: 'power1.out', onComplete: () => frame.remove() });
  };
  try {
    const selection = showFrame();
    frame = selection.element;
    await swarm.select(selection.bounds, {
      agentName: 'Color',
      duration: 0.75,
      onProgress: (progress) => {
        frame.style.opacity = '1';
        frame.style.width = `${selection.width * progress}px`;
        frame.style.height = `${selection.height * progress}px`;
      },
    });
    swarm.hideAgent('Color');
    const handles = frame.querySelectorAll('i');
    const label = frame.querySelector('b');
    gsap.to(handles, { scale: 1, opacity: 1, duration: 0.2, stagger: 0.04, ease: 'back.out(2)' });
    gsap.to(label, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' });
    await wait(0.25);
    unlockParticles();
    const reveal = buildSweep(fadeFrame);
    await swarm.finale(wordEl, {
      duration: 1.4,
      exit: null,
      agentName: 'Identidad',
      onProgress: (progress, x) => reveal(x),
    });
    window.dispatchEvent(new Event('portfolio:sweep-end'));
    await wait(0.45);
    const particleWindow = createParticleWindow();
    await swarm.trace(particleWindow.routes, {
      duration: 1.65,
      onProgress: (agentName, progress, point) => particleWindow.reveal(agentName, progress, point),
    });
    swarm.agents.forEach((agent) => swarm.hideAgent(agent.name));
  } catch (error) {
    console.error('[portfolio] intro', error);
  } finally {
    window.dispatchEvent(new Event('portfolio:sweep-end'));
    gsap.set(wordEl, { visibility: 'hidden' });
    fadeFrame();
    swarm.stop({ reveal: true });
  }
}

function playIntro() {
  if (!canvas || !wordEl || !stage) return;

  if (reduced) {
    animationUnlocked = true;
    gsap.set(wordEl, { visibility: 'hidden' });
    gsap.set(canvas, { opacity: 1 });
    window.dispatchEvent(new Event('portfolio:draw-static'));
    createParticleWindow().revealStatic();
    return;
  }

  let swarm;
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: 'top 85%',
      once: true,
    },
  });

  timeline.call(() => {
    gsap.set(wordEl, { visibility: 'visible', opacity: 1 });
    stage.classList.add('is-building');
    swarm = new window.CursorSwarm({
      root: stage,
      targets: '#word > span',
      agents: [
        { name: 'Identidad', color: PINK, ink: '#ffffff', role: 'particles' },
        { name: 'Tipografía', color: '#ffffff', ink: INK, role: 'type' },
        { name: 'Color', color: LILAC, ink: INK, role: 'select' },
      ],
      clean: true,
      strictRoles: true,
      startPosition: 'corners',
      frames: false,
      deconstruct: false,
      spawn: false,
      idle: 'stay',
      exitAfterBuild: false,
      speed: 1.15,
      maxSpeed: 2.4,
      typeDuration: 0.7,
      hud: false,
      labels: true,
      marquee: false,
      guides: false,
      sparks: false,
      caret: true,
      respectReducedMotion: true,
      zIndex: 65,
      onDone: () => requestAnimationFrame(() => {
        swarm.hideAgent('Tipografía');
        void runFinale(swarm);
      }),
    }).init();
  });
}

function showRipple(x, y) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  stage?.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}

function spawnBubble(x, y) {
  const bubble = document.createElement('span');
  bubble.className = 'bubble';
  bubble.style.left = `${x}px`;
  bubble.style.top = `${y}px`;
  bubble.style.setProperty('--size', `${12 + Math.random() * 24}px`);
  bubble.style.setProperty('--dx', `${(Math.random() - 0.5) * 80}px`);
  bubble.style.setProperty('--dy', `${-30 - Math.random() * 50}px`);
  stage?.appendChild(bubble);
  setTimeout(() => bubble.remove(), 900);
}

function setCursorPosition(x, y) {
  if (!cursor) return;
  cursor.style.left = `${x}px`;
  cursor.style.top = `${y}px`;
  cursor.style.opacity = '1';
  cursor.style.transform = 'translate(-50%, -50%) scale(1)';
}

function showMenu(x, y) {
  if (!menu) return;
  menu.style.left = `${x}px`;
  menu.style.top = `${y + 12}px`;
  menu.style.opacity = '1';
  menu.style.pointerEvents = 'auto';
  menu.style.transform = 'translate(0, 0) scale(1)';
  menu.classList.add('visible');
  menu.setAttribute('aria-hidden', 'false');
}

function hideMenu() {
  if (!menu) return;
  menu.style.opacity = '0';
  menu.style.pointerEvents = 'none';
  menu.style.transform = 'translate(-12px, -10px) scale(0.85)';
  menu.classList.remove('visible');
  menu.setAttribute('aria-hidden', 'true');
}

if (stage && cursor) {
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, targetX: window.innerWidth / 2, targetY: window.innerHeight / 2 };

  const updateCursor = (event) => {
    const rect = stage.getBoundingClientRect();
    pointer.targetX = event.clientX - rect.left;
    pointer.targetY = event.clientY - rect.top;
    cursor.classList.add('visible');
    setCursorPosition(pointer.targetX, pointer.targetY);
  };

  window.addEventListener('pointermove', (event) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    updateCursor(event);
  });

  window.addEventListener('pointerdown', (event) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    cursor.classList.add('pressed');
    showRipple(event.clientX - stage.getBoundingClientRect().left, event.clientY - stage.getBoundingClientRect().top);
    setTimeout(() => cursor.classList.remove('pressed'), 120);
  });

  window.addEventListener('pointerup', () => cursor.classList.remove('pressed'));

  window.addEventListener('pointerleave', () => {
    cursor.classList.remove('visible');
    cursor.style.opacity = '0';
  });

  stage.addEventListener('click', (event) => {
    const rect = stage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const wordRect = wordEl?.getBoundingClientRect();
    const inWord = wordRect && event.clientX >= wordRect.left && event.clientX <= wordRect.right && event.clientY >= wordRect.top && event.clientY <= wordRect.bottom;

    if (inWord || event.target === canvas || event.target === stage) {
      event.stopPropagation();
      showMenu(x, y);
      showRipple(x, y);
      window.dispatchEvent(new CustomEvent('portfolio:burst', { detail: { x: event.clientX, y: event.clientY } }));
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    const shouldIgnore = !menu || menu.contains(target) || target === stage || target === canvas || target.closest('#word');
    if (!shouldIgnore) {
      hideMenu();
    }
  });

  menuItem?.addEventListener('mouseenter', () => {
    menuItem.classList.add('hovered');
    const rect = menuItem.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    for (let i = 0; i < 7; i += 1) {
      spawnBubble(x, y);
    }
  });

  menuItem?.addEventListener('mouseleave', () => menuItem.classList.remove('hovered'));

  menuItem?.addEventListener('click', (event) => {
    event.stopPropagation();
    menuItem.classList.add('pressed');
    setTimeout(() => menuItem.classList.remove('pressed'), 150);
    const rect = menuItem.getBoundingClientRect();
    for (let i = 0; i < 16; i += 1) {
      spawnBubble(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    hideMenu();
  });

}

if (canvas) {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, active: false };
    let particles = [];
    let animationFrame;
    let animationRunning = false;
    let bounds;
    let resizeObserver;
    let front = -Infinity;      // x (viewport) hasta donde llegaron los cursores: ahí nacen las burbujas
    let inView = true;
    let calm = false;           // todo quieto: se dibuja a ~30fps solo para el flote
    let lastFrame = 0;

    const easeOutBack = (t) => {
        const c1 = 1.9;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };
    const tint = (rgb, alpha) => rgb.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);

    const getSettings = () => ({
      gap: window.innerWidth < 760 ? 4 : 5.2,
      radius: window.innerWidth < 760 ? 5 : 6,
    });

    // blanco → lila → rosa: recorre la palabra de izquierda a derecha con los colores de la marca
    const colorStops = [
        [255, 255, 255],
        [222, 190, 255],
        [255, 92, 170],
    ];

    const getParticleColor = (position) => {
        const scaledPosition = Math.min(1, Math.max(0, position)) * (colorStops.length - 1);
        const firstStop = Math.floor(scaledPosition);
        const secondStop = Math.min(colorStops.length - 1, firstStop + 1);
        const blend = scaledPosition - firstStop;
        const color = colorStops[firstStop].map((channel, channelIndex) => (
            Math.round(channel + (colorStops[secondStop][channelIndex] - channel) * blend)
        ));
        return `rgb(${color.join(', ')})`;
    };

    // burbuja limpia: cuerpo translúcido, borde fino blanco y un solo brillo
    const makeSprite = (color, radius, scale) => {
        const padding = 2;
        const size = (radius + padding) * 2;
        const bubbleCanvas = document.createElement('canvas');
        bubbleCanvas.width = Math.ceil(size * scale);
        bubbleCanvas.height = Math.ceil(size * scale);
        const ctx = bubbleCanvas.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        const c = size / 2;

        const body = ctx.createRadialGradient(c - radius * 0.25, c - radius * 0.3, radius * 0.1, c, c, radius);
        body.addColorStop(0, tint(color, 0.16));
        body.addColorStop(0.75, tint(color, 0.3));
        body.addColorStop(1, tint(color, 0.6));
        ctx.beginPath();
        ctx.fillStyle = body;
        ctx.arc(c, c, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = Math.max(0.8, radius * 0.1);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.ellipse(c - radius * 0.34, c - radius * 0.38, Math.max(0.8, radius * 0.2), Math.max(0.5, radius * 0.12), -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        return { canvas: bubbleCanvas, size };
    };

    const createParticles = () => {
        const settings = getSettings();
        const scale = window.devicePixelRatio || 1;
        bounds = canvas.getBoundingClientRect();
        canvas.width = bounds.width * scale;
        canvas.height = bounds.height * scale;
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.clearRect(0, 0, bounds.width, bounds.height);

        const textCanvas = document.createElement('canvas');
        textCanvas.width = canvas.width;
        textCanvas.height = canvas.height;
        const textContext = textCanvas.getContext('2d', { willReadFrequently: true });
        textContext.setTransform(scale, 0, 0, scale, 0, 0);
        textContext.clearRect(0, 0, bounds.width, bounds.height);
        textContext.textAlign = 'center';
        textContext.textBaseline = 'middle';
        textContext.fillStyle = '#ffffff';
        const { characters, characterWidths, letterSpacing, startX, textWidth } = measureParticleText(
          textContext,
          bounds.width,
          bounds.height,
        );
        let characterX = startX;
        characters.forEach((character, index) => {
          textContext.fillText(character, characterX + characterWidths[index] / 2, bounds.height / 2);
          characterX += characterWidths[index] + letterSpacing;
        });

        const image = textContext.getImageData(0, 0, textCanvas.width, textCanvas.height);
        const nextParticles = [];
        const bubbleSprites = new Map();
        const alreadyDone = front === Infinity; // al redimensionar después de la intro no se repite la entrada

        for (let y = 0; y < bounds.height; y += settings.gap) {
            for (let x = Math.floor(startX); x < Math.min(bounds.width, startX + textWidth); x += settings.gap) {
                const px = Math.floor(x * scale);
                const py = Math.floor(y * scale);
                const pixel = (py * image.width + px) * 4;
                if (image.data[pixel + 3] > 100) {
                    const targetX = x + (Math.random() - 0.5) * settings.gap * 0.4;
                    const targetY = y + (Math.random() - 0.5) * settings.gap * 0.4;
                    const radius = Math.round(settings.radius * (0.85 + Math.random() * 0.4) * 2) / 2;
                    const color = getParticleColor(Math.round(((targetX - startX) / textWidth) * 64) / 64);
                    const spriteKey = `${color}:${radius}`;
                    let sprite = bubbleSprites.get(spriteKey);
                    if (!sprite) {
                        sprite = makeSprite(color, radius, scale);
                        bubbleSprites.set(spriteKey, sprite);
                    }
                    nextParticles.push({
                        x: targetX,
                        y: targetY,
                        ox: targetX,
                        oy: targetY,
                        vx: 0,
                        vy: 0,
                        color,
                        sprite,
                        born: alreadyDone,
                        birth: alreadyDone ? -1e9 : 0,
                        lead: (Math.random() - 0.5) * 26,
                        phase: Math.random() * Math.PI * 2,
                    });
                }
            }
        }

        if (nextParticles.length) {
            particleTextBounds = nextParticles.reduce((extent, particle) => {
                const halfSize = particle.sprite.size / 2;
                return {
                    left: Math.min(extent.left, particle.ox - halfSize),
                    top: Math.min(extent.top, particle.oy - halfSize),
                    right: Math.max(extent.right, particle.ox + halfSize),
                    bottom: Math.max(extent.bottom, particle.oy + halfSize),
                };
            }, {
                left: Infinity,
                top: Infinity,
                right: -Infinity,
                bottom: -Infinity,
            });
        }
        particles = nextParticles;
    };

    const draw = (timestamp) => {
        if (!bounds || !animationUnlocked) {
            animationRunning = false;
            return;
        }

        const now = timestamp || performance.now();
        if (calm && now - lastFrame < 32) {
            animationFrame = requestAnimationFrame(draw);
            return;
        }
        lastFrame = now;

        context.clearRect(0, 0, bounds.width, bounds.height);

        const live = canvas.getBoundingClientRect();
        const influence = 220;
        pointer.x += (pointer.targetX - pointer.x) * 0.15;
        pointer.y += (pointer.targetY - pointer.y) * 0.15;
        let unsettled = false;
        let pending = false;

        particles.forEach((particle) => {
            if (!particle.born) {
              if (reduced || front >= live.left + particle.ox + particle.lead) {
                particle.born = true;
                particle.birth = now;
                // sale con un pequeño empujón y se acomoda: sin rebotes exagerados
                const angle = Math.random() * Math.PI * 2;
                const speed = 0.8 + Math.random() * 2.4;
                particle.vx = Math.cos(angle) * speed;
                particle.vy = Math.sin(angle) * speed;
              } else {
                pending = true;
                return;
              }
            }

            if (reduced) {
              particle.x = particle.ox;
              particle.y = particle.oy;
            }
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distance = Math.hypot(dx, dy);

            if (pointer.active && distance < influence && distance > 0) {
                const force = ((influence - distance) / influence) * 4.8;
                // empuje con un poco de remolino: se siente como fluido
                particle.vx += (dx / distance) * force + (-dy / distance) * force * 0.25;
                particle.vy += (dy / distance) * force + (dx / distance) * force * 0.25;
            }
            const swell = distance < 90 ? 1 - distance / 90 : 0;

            particle.vx += (particle.ox - particle.x) * 0.08;
            particle.vy += (particle.oy - particle.y) * 0.08;
            particle.vx *= 0.82;
            particle.vy *= 0.82;
            particle.x += particle.vx;
            particle.y += particle.vy;
            if (
              Math.abs(particle.ox - particle.x) < 0.25
              && Math.abs(particle.oy - particle.y) < 0.25
              && Math.abs(particle.vx) < 0.025
              && Math.abs(particle.vy) < 0.025
            ) {
              particle.x = particle.ox;
              particle.y = particle.oy;
              particle.vx = 0;
              particle.vy = 0;
            } else {
              unsettled = true;
            }

            const age = now - particle.birth;
            const pop = reduced ? 1 : easeOutBack(Math.min(1, age / 480));
            if (age < 480) unsettled = true;
            const bob = reduced ? 0 : 0.6;
            const drawX = particle.x + Math.sin(now * 0.0012 + particle.phase) * bob;
            const drawY = particle.y + Math.cos(now * 0.001 + particle.phase * 1.7) * bob;
            const size = particle.sprite.size * Math.max(0, pop) * (1 + swell * 0.2);

            context.globalAlpha = Math.min(1, age / 140);
            context.drawImage(particle.sprite.canvas, drawX - size / 2, drawY - size / 2, size, size);
        });
        context.globalAlpha = 1;
        pointer.active = false;

        calm = !unsettled && !pending;
        const keepAlive = unsettled || pending || (inView && !document.hidden);
        if (!reduced && keepAlive) {
            animationFrame = requestAnimationFrame(draw);
        } else {
            animationRunning = false;
        }
    };

    const scheduleDraw = () => {
      if (reduced || animationRunning || !animationUnlocked) return;
      animationRunning = true;
      animationFrame = requestAnimationFrame(draw);
    };

    const updatePointer = (event) => {
        const point = event.touches ? event.touches[0] : event;
        const live = canvas.getBoundingClientRect();
        pointer.targetX = point.clientX - live.left;
        pointer.targetY = point.clientY - live.top;
        pointer.active = true;
        calm = false;
        scheduleDraw();
    };

    window.addEventListener('portfolio:draw-static', () => {
      front = Infinity;
      if (reduced) draw(performance.now());
    });
    window.addEventListener('portfolio:start-particles', () => scheduleDraw());
    window.addEventListener('portfolio:sweep', (event) => {
      front = Math.max(front, event.detail.x);
      calm = false;
      scheduleDraw();
    });
    window.addEventListener('portfolio:sweep-end', () => {
      front = Infinity;
      calm = false;
      scheduleDraw();
    });
    // click: onda suave que empuja las burbujas
    window.addEventListener('portfolio:burst', (event) => {
      if (!bounds || reduced) return;
      const live = canvas.getBoundingClientRect();
      const bx = event.detail.x - live.left;
      const by = event.detail.y - live.top;
      particles.forEach((particle) => {
        const dx = particle.x - bx;
        const dy = particle.y - by;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 260) {
          const push = (1 - distance / 260) * 11;
          particle.vx += (dx / distance) * push;
          particle.vy += (dy / distance) * push;
        }
      });
      calm = false;
      scheduleDraw();
    });

    canvas.addEventListener('mousemove', updatePointer);
    canvas.addEventListener('touchmove', updatePointer, { passive: true });
    canvas.addEventListener('mouseleave', () => { pointer.active = false; });
    canvas.addEventListener('touchend', () => { pointer.active = false; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) scheduleDraw();
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', scheduleDraw);

    resizeObserver = new ResizeObserver(() => {
      createParticles();
      if (reduced && animationUnlocked) draw(performance.now());
      else scheduleDraw();
    });
    resizeObserver.observe(canvas);
    createParticles();
    document.fonts?.ready.then(() => {
      createParticles();
      if (reduced && animationUnlocked) draw(performance.now());
      else scheduleDraw();
    });
}

let backgroundReady = document.querySelector('#hero-canvas')?.dataset.ready === 'true';
let fontsReady = !document.fonts?.ready;
let introStarted = false;

function startWhenReady() {
  if (!backgroundReady || !fontsReady || introStarted) return;
  introStarted = true;
  playIntro();
}

window.addEventListener('hero-background:ready', () => {
  backgroundReady = true;
  startWhenReady();
}, { once: true });

if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    fontsReady = true;
    startWhenReady();
  });
} else {
  fontsReady = true;
  startWhenReady();
}

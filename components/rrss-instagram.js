/* ===== RRSS · Mockup de Instagram =====
   Editá solo CONFIG: perfil, marcas e imágenes. */
export function initRRSSInstagram() {
  const CONFIG = {
    // Imágenes en public/rrss/ (Vite sirve public/ desde la raíz)
    base: '/rrss/',
    handle: 'estudio.criatto',
    initials: 'EC',
    name: 'Camila Otto',
    role: 'Diseñadora gráfica',
    bio: 'Piezas para redes sociales que venden.\nMarcas reales, resultados reales.',
    clients: [
      {
        id: 'dental', short: 'Dental', name: 'Salud bucodental', color: '#00a3a1',
        desc: 'Contenido educativo para una clínica dental: consejos de higiene con una identidad limpia y cercana.',
        tags: '#odontologia #saludbucodental #contenidoeducativo',
        images: ['dental-1.jpg', 'dental-2.jpg']
      },
      {
        id: 'dmtts', short: 'DMTTS', name: 'Multirubro DMTTS', color: '#0a2a8a',
        desc: 'Piezas para un multirubro de herramientas: producto protagonista y mensaje directo.',
        tags: '#herramientas #ferreteria #multirubro',
        images: ['dmtts-1.jpg', 'dmtts-2.jpg']
      },
      {
        id: 'tecmovil', short: 'Tec-Móvil', name: 'Tec-Móvil', color: '#b3122b',
        desc: 'Servicio técnico de celulares: reparación rápida, repuestos originales y confianza.',
        tags: '#serviciotecnico #celulares #reparacion',
        images: ['tecmovil-1.jpg', 'tecmovil-2.jpg']
      },
      {
        id: 'super', short: 'Súper', name: 'Supermercado', color: '#ff8a1f',
        desc: 'Campañas de calidad y delivery para un supermercado, con promo de primera compra.',
        tags: '#supermercado #delivery #promos',
        images: ['super-1.jpg', 'super-2.jpg']
      }
    ]
  };

  const root = document.getElementById('igScreen');
  const phone = document.getElementById('igPhone');
  if (!root || !phone) return () => {};
  const controller = new AbortController();
  const { signal } = controller;

  /* --- Íconos --- */
  const I = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.6 4.8 6.2 4.8c2.1 0 3.6 1.1 5.8 3.2 2.2-2.1 3.7-3.2 5.8-3.2 3.6 0 5.3 3.7 3.8 7C19.5 16.4 12 21 12 21z"/></svg>',
    heartSolid: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.6 4.8 6.2 4.8c2.1 0 3.6 1.1 5.8 3.2 2.2-2.1 3.7-3.2 5.8-3.2 3.6 0 5.3 3.7 3.8 7C19.5 16.4 12 21 12 21z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M22 3 9.5 14.5M22 3l-7 18-5.5-6.5L3 9z"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7.5" height="7.5"/><rect x="13.5" y="3" width="7.5" height="7.5"/><rect x="3" y="13.5" width="7.5" height="7.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5"/></svg>',
    multi: '<svg class="ig-tile__multi" viewBox="0 0 24 24" fill="currentColor"><path d="M8 3h12a1 1 0 0 1 1 1v12h-2V5H8zM4 7h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
  };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const total = CONFIG.clients.reduce((n, c) => n + c.images.length, 0);

  /* imagen con fallback de color si el archivo todavía no existe */
  const img = (src, client, i) =>
    `<img src="${esc(CONFIG.base + src)}" alt="Pieza ${i + 1} de ${esc(client.name)}" loading="lazy" draggable="false"
      onerror="this.replaceWith(Object.assign(document.createElement('div'),{style:'width:100%;height:100%;background:${client.color}'}))">`;

  /* --- Perfil + historias + grilla --- */
  root.innerHTML = `
    <div class="ig-top">
      <div class="ig-handle"><span>${esc(CONFIG.handle)}</span>${I.more}</div>
      <div class="ig-id">
        <div class="ig-avatar"><span>${esc(CONFIG.initials)}</span></div>
        <div class="ig-stats">
          <div><b>${total}</b>piezas</div>
          <div><b>${CONFIG.clients.length}</b>marcas</div>
        </div>
      </div>
      <p class="ig-bio"><strong>${esc(CONFIG.name)}</strong> · ${esc(CONFIG.role)}<br>${esc(CONFIG.bio).replace(/\n/g, '<br>')}</p>
      <div class="ig-highlights" role="tablist" aria-label="Filtrar por marca"></div>
    </div>
    <div class="ig-tabs" aria-hidden="true">${I.grid}</div>
    <div class="ig-grid" id="igGrid"></div>

    <div class="ig-post" id="igPost" aria-hidden="true" role="dialog" aria-label="Publicación">
      <div class="ig-post__bar">
        <button class="ig-back" type="button" aria-label="Volver al perfil">${I.back}</button>
        <h3><small>${esc(CONFIG.handle)}</small><span id="igPostName"></span></h3>
      </div>
      <div class="ig-media">
        <div class="ig-track" id="igTrack"></div>
        <button class="ig-arrow ig-arrow--prev" type="button" aria-label="Anterior">${I.prev}</button>
        <button class="ig-arrow ig-arrow--next" type="button" aria-label="Siguiente">${I.next}</button>
        <span class="ig-counter" id="igCounter"></span>
        <div class="ig-burst" id="igBurst">${I.heartSolid}</div>
      </div>
      <div class="ig-actions">
        <button class="ig-like" type="button" aria-pressed="false" aria-label="Me gusta">${I.heart}</button>
        <button type="button" aria-label="Comentar" tabindex="-1">${I.comment}</button>
        <button type="button" aria-label="Enviar" tabindex="-1">${I.send}</button>
        <div class="ig-dots" id="igDots"></div>
        <button class="ig-save" type="button" aria-label="Guardar" tabindex="-1">${I.save}</button>
      </div>
      <div class="ig-caption" id="igCaption"></div>
    </div>`;

  const $ = s => root.querySelector(s);
  const hlBox = $('.ig-highlights');
  const grid = $('#igGrid');
  const post = $('#igPost');
  const track = $('#igTrack');
  const dots = $('#igDots');
  const counter = $('#igCounter');
  const burst = $('#igBurst');
  const likeBtn = $('.ig-like');
  const prevBtn = $('.ig-arrow--prev');
  const nextBtn = $('.ig-arrow--next');

  /* Historias destacadas = filtro por marca */
  const hlData = [{ id: 'all', name: 'Todo', color: '#6b11a0', cover: null }]
    .concat(CONFIG.clients.map(c => ({ id: c.id, name: c.short, color: c.color, cover: CONFIG.base + c.images[0] })));

  hlBox.innerHTML = hlData.map((h, i) => `
    <button class="ig-hl${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}" data-id="${h.id}">
      <span class="ig-hl__ring"><span class="ig-hl__img" style="background-color:${h.color};${h.cover ? `background-image:url('${esc(h.cover)}')` : ''}">${h.cover ? '' : 'ALL'}</span></span>
      ${esc(h.name)}
    </button>`).join('');

  /* Grilla: intercala marcas para que el feed se vea variado */
  const maxLen = Math.max(...CONFIG.clients.map(c => c.images.length));
  const tiles = [];
  for (let i = 0; i < maxLen; i++)
    CONFIG.clients.forEach(c => { if (c.images[i]) tiles.push({ client: c, index: i }); });

  grid.innerHTML = tiles.map(t => `
    <button class="ig-tile" type="button" data-client="${t.client.id}" data-index="${t.index}"
      aria-label="Abrir pieza ${t.index + 1} de ${esc(t.client.name)}">
      ${img(t.client.images[t.index], t.client, t.index)}${t.client.images.length > 1 ? I.multi : ''}
    </button>`).join('');

  hlBox.addEventListener('click', e => {
    const b = e.target.closest('.ig-hl'); if (!b) return;
    hlBox.querySelectorAll('.ig-hl').forEach(x => {
      const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on);
    }, { signal });
    grid.querySelectorAll('.ig-tile').forEach(t =>
      t.classList.toggle('is-hidden', b.dataset.id !== 'all' && t.dataset.client !== b.dataset.id));
    grid.scrollTop = 0;
  });

  /* --- Lienzo en vivo (derecha): 3 cursores arman la pieza elegida --- */
  const Z = (x, y, w, h) => ({ x, y, w, h });
  const CURSORS = {
    Diseño: { color: '#d62a9b', ink: '#ffffff' },
    Texto:  { color: '#ff8a1f', ink: '#1c1226' },
    Foto:   { color: '#19c3b8', ink: '#1c1226' }
  };
  /* Cuándo entra cada cursor (ms). Dentro de un cursor los pasos van en orden;
     `minAt` fuerza que un paso espere a ese momento (útil si dos zonas se pisan). */
  const CANVAS_START = { Diseño: 0, Foto: 1500, Texto: 2000 };
  /* Zonas en % de la pieza (x, y, ancho, alto). Ajustables si querés afinar. */
  const STEPS = {
    'dental-1': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo turquesa' },
      { c: 'Foto', z: Z(47, 7, 53, 85), fx: 'wipe-l', d: 1100, say: 'colocando la foto' },
      { c: 'Texto', z: Z(4, 14, 40, 22), fx: 'wipe-r', d: 900, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(4, 46, 40, 19), fx: 'wipe-r', d: 900, say: 'sumando la bajada' },
      { c: 'Texto', z: Z(4, 64, 40, 11), fx: 'wipe-r', d: 700, say: 'dibujando “brackets”' },
      { c: 'Diseño', z: Z(4, 84, 16, 15), fx: 'pop', d: 500, say: 'poniendo el logo', minAt: 3600 }
    ],
    'dental-2': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo turquesa' },
      { c: 'Texto', z: Z(4, 24, 45, 25), fx: 'wipe-r', d: 900, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(4, 52, 33, 20), fx: 'wipe-r', d: 900, say: 'dibujando “hilo dental”' },
      { c: 'Diseño', z: Z(39, 7, 20, 19), fx: 'pop', d: 500, say: 'pegando el ícono de “me gusta”', minAt: 2000 },
      { c: 'Diseño', z: Z(4, 84, 14, 15), fx: 'pop', d: 500, say: 'poniendo el logo' },
      { c: 'Foto', z: Z(68, 0, 32, 72), fx: 'wipe-d', d: 1000, say: 'colocando el rostro' },
      { c: 'Foto', z: Z(23, 45, 77, 55), fx: 'wipe-r', d: 1100, say: 'completando mano y hombro', minAt: 5600 }
    ],
    'dmtts-1': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo azul' },
      { c: 'Texto', z: Z(5, 17, 42, 17), fx: 'wipe-r', d: 900, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(5, 33, 43, 20), fx: 'wipe-d', d: 1000, say: 'armando la lista' },
      { c: 'Foto', z: Z(50, 22, 48, 55), fx: 'wipe-l', d: 1000, say: 'colocando el maletín' },
      { c: 'Foto', z: Z(4, 55, 94, 45), fx: 'wipe-r', d: 1000, say: 'completando las herramientas' },
      { c: 'Diseño', z: Z(2, 10, 49, 47), fx: 'pop', d: 600, say: 'dando forma a la tarjeta naranja', minAt: 4500 }
    ],
    'dmtts-2': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo azul y naranja' },
      { c: 'Diseño', z: Z(72, 77, 28, 23), fx: 'pop', d: 500, say: 'sumando una burbuja 3D', minAt: 2000 },
      { c: 'Diseño', z: Z(5, 86, 23, 12), fx: 'pop', d: 500, say: 'poniendo el logo' },
      { c: 'Texto', z: Z(5, 23, 42, 31), fx: 'wipe-r', d: 1100, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(5, 56, 43, 18), fx: 'wipe-r', d: 900, say: 'sumando la bajada' },
      { c: 'Foto', z: Z(48, 15, 52, 60), fx: 'wipe-d', d: 1100, say: 'recortando cara y casco' },
      { c: 'Foto', z: Z(30, 60, 70, 40), fx: 'wipe-r', d: 1000, say: 'completando el torso', minAt: 5000 }
    ],
    'tecmovil-1': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo negro y rojo' },
      { c: 'Diseño', z: Z(7, 28, 61, 7), fx: 'wipe-r', d: 700, say: 'dibujando el banner rojo' },
      { c: 'Diseño', z: Z(68, 1.5, 29, 8), fx: 'pop', d: 500, say: 'poniendo el logo' },
      { c: 'Texto', z: Z(7, 9, 61, 17), fx: 'wipe-r', d: 1000, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(4, 45, 45, 42), fx: 'wipe-d', d: 1200, say: 'armando la lista con checks' },
      { c: 'Texto', z: Z(5, 90, 33, 9), fx: 'wipe-r', d: 700, say: 'sumando la llamada final' },
      { c: 'Foto', z: Z(52, 34, 48, 66), fx: 'wipe-d', d: 1200, say: 'colocando el celular' }
    ],
    'tecmovil-2': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo negro y rojo' },
      { c: 'Diseño', z: Z(17, 28, 67, 7), fx: 'wipe-r', d: 700, say: 'dibujando el banner rojo' },
      { c: 'Texto', z: Z(16, 8, 68, 19), fx: 'wipe-r', d: 1000, say: 'escribiendo el título' },
      { c: 'Texto', z: Z(17, 41, 67, 10), fx: 'wipe-r', d: 800, say: 'sumando los checks' },
      { c: 'Foto', z: Z(5, 55, 92, 45), fx: 'wipe-d', d: 1200, say: 'colocando los celulares' }
    ],
    'super-1': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo azul' },
      { c: 'Diseño', z: Z(41, 12, 19, 20), fx: 'pop', d: 500, say: 'pegando el sello' },
      { c: 'Diseño', z: Z(9, 16, 18, 4.5), fx: 'pop', d: 500, say: 'sumando los íconos' },
      { c: 'Diseño', z: Z(8.5, 58, 35, 7.5), fx: 'wipe-r', d: 700, say: 'dibujando el botón' },
      { c: 'Texto', z: Z(9, 26, 38, 30), fx: 'wipe-d', d: 1200, say: 'escribiendo el título' },
      { c: 'Foto', z: Z(42, 0, 58, 100), fx: 'wipe-l', d: 1300, say: 'colocando la canasta', minAt: 3400 }
    ],
    'super-2': [
      { c: 'Diseño', base: 1, fx: 'fade', d: 900, say: 'armando el fondo azul y naranja' },
      { c: 'Diseño', z: Z(6, 62, 20, 19), fx: 'pop', d: 500, say: 'sumando una burbuja 3D' },
      { c: 'Diseño', z: Z(79, 47, 21, 31), fx: 'pop', d: 500, say: 'sumando otra burbuja 3D' },
      { c: 'Diseño', z: Z(52, 87, 40, 11), fx: 'wipe-r', d: 800, say: 'poniendo el botón de WhatsApp' },
      { c: 'Texto', z: Z(10, 13, 48, 18), fx: 'wipe-r', d: 1000, say: 'escribiendo “delivery!”' },
      { c: 'Texto', z: Z(52, 9, 44, 24), fx: 'wipe-r', d: 900, say: 'trazando el texto con contorno' },
      { c: 'Texto', z: Z(50, 77, 39, 8), fx: 'wipe-r', d: 800, say: 'sumando la promo' },
      { c: 'Foto', z: Z(21, 28, 76, 50), fx: 'wipe-r', d: 1300, say: 'colocando la moto' }
    ]
  };

  const canvas = (() => {
    const stage = phone.closest('.rrss-ig__stage');
    if (!stage) return { build() {} };
    const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const EASE = 'cubic-bezier(.5,0,.2,1)';
    const T = (x, y) => `translate(${x}px,${y}px)`;
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    const wrap = document.createElement('div');
    wrap.className = 'ig-canvas';
    wrap.innerHTML = `
      <div class="ig-artwrap">
        <div class="ig-art"></div>
        <div class="ig-curs"></div>
      </div>`;
    stage.appendChild(wrap);

    const q = s => wrap.querySelector(s);
    const art = q('.ig-art'), layerBox = q('.ig-curs');

    /* precarga */
    CONFIG.clients.forEach(c => c.images.forEach(f => { new Image().src = CONFIG.base + f; }));

    /* cursores */
    const cur = {};
    Object.entries(CURSORS).forEach(([name, c]) => {
      const el = document.createElement('div');
      el.className = 'ig-cur';
      el.style.setProperty('--c', c.color);
      el.style.setProperty('--ink', c.ink);
      el.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 2l17 8.5-7.2 2.1L10 20z" fill="var(--c)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      layerBox.appendChild(el);
      cur[name] = { el, pos: { x: 0, y: 0 } };
    });

    let run = null, srcNow = '', baseEl = null, idleFrame = 0;

    const anim = (el, kf, opts, tk) => {
      const a = el.animate(kf, { fill: 'forwards', ...opts });
      tk.anims.push(a);
      return a.finished.catch(() => {});
    };
    const layer = (cls = '') => {
      const l = document.createElement('div');
      l.className = 'ig-layer ' + cls;
      l.innerHTML = `<img src="${esc(srcNow)}" alt="" draggable="false">`;
      art.appendChild(l);
      return l;
    };

    function resetArt() {
      art.innerHTML = '';
      layerBox.querySelectorAll('.ig-sel').forEach(n => n.remove());
      baseEl = layer('ig-layer--base');
      baseEl.style.opacity = 0;
    }

    function cursorsOff() { Object.values(cur).forEach(c => c.el.classList.remove('is-on')); }

    function idle() {
      const W = art.clientWidth || 500;
      const spots = { Diseño: [.22, .3], Foto: [.72, .28], Texto: [.5, .7] };
      Object.entries(cur).forEach(([n, c], i) => {
        c.el.getAnimations().forEach(a => a.cancel());
        c.pos = { x: spots[n][0] * W, y: spots[n][1] * W };
        c.el.style.transform = T(c.pos.x, c.pos.y);
        c.el.classList.add('is-on');
        if (!calmMotion) c.el.animate([
          { transform: T(c.pos.x, c.pos.y) },
          { transform: T(c.pos.x + 26, c.pos.y + 18) },
          { transform: T(c.pos.x - 14, c.pos.y + 30) },
          { transform: T(c.pos.x, c.pos.y) }
        ], { duration: 5200 + i * 900, iterations: Infinity, easing: 'ease-in-out' });
      });
    }

    function stop() {
      if (run) { run.dead = true; run.anims.forEach(a => a.cancel()); }
      Object.values(cur).forEach(c => c.el.getAnimations().forEach(a => a.cancel()));
    }

    async function moveTo(name, x, y, dur, tk, straight) {
      const c = cur[name], from = c.pos;
      c.el.getAnimations().forEach(a => a.cancel());
      const kf = [{ transform: T(from.x, from.y) }];
      if (!straight) kf.push({ transform: T((from.x + x) / 2 + (y - from.y) * .15, (from.y + y) / 2 - (x - from.x) * .15), offset: .5 });
      kf.push({ transform: T(x, y) });
      await anim(c.el, kf, { duration: dur, easing: straight ? EASE : 'cubic-bezier(.45,0,.2,1)' }, tk);
      if (tk.dead) return;
      c.pos = { x, y };
      c.el.style.transform = T(x, y);
      c.el.getAnimations().forEach(a => a.cancel());
    }

    function addSel(z, name) {
      const s = document.createElement('div');
      s.className = 'ig-sel';
      s.style.cssText = `left:${z.x}%;top:${z.y}%;width:${z.w}%;height:${z.h}%;--c:${CURSORS[name].color}`;
      s.innerHTML = '<i></i><i></i><i></i><i></i>';
      layerBox.appendChild(s);
      return s;
    }

    function reveal(s, z, tk) {
      const l = layer();
      const fin = `inset(${z.y}% ${100 - z.x - z.w}% ${100 - z.y - z.h}% ${z.x}%)`;
      l.style.clipPath = fin;
      if (s.fx === 'pop') {
        l.style.transformOrigin = `${z.x + z.w / 2}% ${z.y + z.h / 2}%`;
        return anim(l, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: s.d, easing: 'cubic-bezier(.2,1.4,.4,1)' }, tk);
      }
      const from = {
        'wipe-r': `inset(${z.y}% ${100 - z.x}% ${100 - z.y - z.h}% ${z.x}%)`,
        'wipe-l': `inset(${z.y}% ${100 - z.x - z.w}% ${100 - z.y - z.h}% ${z.x + z.w}%)`,
        'wipe-d': `inset(${z.y}% ${100 - z.x - z.w}% ${100 - z.y}% ${z.x}%)`
      }[s.fx];
      if (!from) return anim(l, [{ opacity: 0 }, { opacity: 1 }], { duration: s.d }, tk);
      l.style.clipPath = from;
      return anim(l, [{ clipPath: from }, { clipPath: fin }], { duration: s.d, easing: EASE }, tk);
    }

    async function runStep(s, tk, W) {
      const z = s.z || Z(0, 0, 100, 100);
      const p = v => v / 100 * W;
      const zx = p(z.x), zy = p(z.y), zw = p(z.w), zh = p(z.h);
      let a, b;
      if (s.fx === 'wipe-r') { a = [zx, zy + zh / 2]; b = [zx + zw, zy + zh / 2]; }
      else if (s.fx === 'wipe-l') { a = [zx + zw, zy + zh / 2]; b = [zx, zy + zh / 2]; }
      else if (s.fx === 'wipe-d') { a = [zx + zw / 2, zy]; b = [zx + zw / 2, zy + zh]; }
      else { a = [zx + zw * .45, zy + zh * .45]; b = a; }
      if (s.base) { a = [W * .5, W * .45]; b = a; }

      await moveTo(s.c, a[0], a[1], 620, tk);
      if (tk.dead) return;
      const svg = cur[s.c].el.querySelector('svg');
      svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(.78)' }, { transform: 'scale(1)' }], { duration: 240 });
      const sel = addSel(s.z || Z(0, 0, 100, 100), s.c);
      await sleep(230);
      if (tk.dead) return;

      const jobs = [s.base ? anim(baseEl, [{ opacity: 0 }, { opacity: 1 }], { duration: s.d, easing: 'ease-out' }, tk) : reveal(s, z, tk)];
      if (a[0] !== b[0] || a[1] !== b[1]) jobs.push(moveTo(s.c, b[0], b[1], s.d, tk, true));
      await Promise.all(jobs);
      if (tk.dead) return;
      sel.classList.add('is-out');
      setTimeout(() => sel.remove(), 260);
    }

    function showFinal() {
      resetArt();
      baseEl.remove();
      layer();
      cursorsOff();
    }

    async function build(client, index) {
      stop();
      const tk = run = { dead: false, anims: [] };
      const file = client.images[index];
      srcNow = CONFIG.base + file;
      const steps = STEPS[file.replace(/\.[a-z]+$/i, '')];

      if (calmMotion || !steps) { showFinal(); return; }

      resetArt();
      cursorsOff();
      const W = art.clientWidth || 500;
      const starts = { Diseño: [-40, W * .4], Texto: [W * .1, W + 30], Foto: [W + 30, W * .3] };
      Object.entries(cur).forEach(([n, c]) => {
        c.pos = { x: starts[n][0], y: starts[n][1] };
        c.el.style.transform = T(c.pos.x, c.pos.y);
      });

      const t0 = performance.now();
      const until = ms => { const d = ms - (performance.now() - t0); return d > 0 ? sleep(d) : Promise.resolve(); };
      const byCur = {};
      steps.forEach(s => (byCur[s.c] = byCur[s.c] || []).push(s));

      await Promise.all(Object.entries(byCur).map(async ([name, list]) => {
        await until(CANVAS_START[name] || 0);
        if (tk.dead) return;
        cur[name].el.classList.add('is-on');
        for (const s of list) {
          await until(s.minAt || 0);
          if (tk.dead) return;
          await runStep(s, tk, W);
          if (tk.dead) return;
          await sleep(120);
        }
      }));
      if (tk.dead) return;

      /* cierre: la pieza completa se funde sobre el resultado y los cursores se van */
      await sleep(200);
      if (tk.dead) return;
      const full = layer();
      await anim(full, [{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-out' }, tk);
      if (tk.dead) return;
      cursorsOff();
    }

    srcNow = CONFIG.base + CONFIG.clients[0].images[0];
    showFinal();
    idleFrame = requestAnimationFrame(idle);
    return {
      build,
      destroy() {
        if (idleFrame) cancelAnimationFrame(idleFrame);
        stop();
        wrap.remove();
      },
    };
  })();

  /* --- Visor --- */
  let current = null, lastFocus = null, lastKey = null;

  function openPost(clientId, start) {
    current = CONFIG.clients.find(c => c.id === clientId);
    lastFocus = document.activeElement;
    $('#igPostName').textContent = current.name;
    track.innerHTML = current.images.map((src, i) => `<div class="ig-slide">${img(src, current, i)}</div>`).join('');
    dots.innerHTML = current.images.map(() => '<i></i>').join('');
    $('#igCaption').innerHTML = `<strong>${esc(CONFIG.handle)}</strong> ${esc(current.desc)}<br><span class="ig-tags">${esc(current.tags)}</span>`;
    likeBtn.setAttribute('aria-pressed', 'false');
    const multi = current.images.length > 1;
    dots.style.display = counter.style.display = multi ? '' : 'none';
    post.classList.add('is-open');
    post.setAttribute('aria-hidden', 'false');
    track.scrollLeft = track.clientWidth * start;
    lastKey = null;
    sync();
    root.querySelector('.ig-back').focus({ preventScroll: true });
  }

  function closePost() {
    post.classList.remove('is-open');
    post.setAttribute('aria-hidden', 'true');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  function slideIndex() {
    return Math.round(track.scrollLeft / (track.clientWidth || 1));
  }
  function sync() {
    if (!current) return;
    const i = slideIndex(), n = current.images.length;
    dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('is-on', k === i));
    counter.textContent = `${i + 1}/${n}`;
    prevBtn.hidden = i <= 0;
    nextBtn.hidden = i >= n - 1;
    const key = current.id + ':' + i;
    if (key !== lastKey) { lastKey = key; canvas.build(current, i); }
  }
  function go(dir) {
    track.scrollTo({ left: track.clientWidth * (slideIndex() + dir), behavior: 'smooth' });
  }

  grid.addEventListener('click', e => {
    const t = e.target.closest('.ig-tile'); if (!t) return;
    openPost(t.dataset.client, +t.dataset.index);
  }, { signal });
  root.querySelector('.ig-back').addEventListener('click', closePost, { signal });
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true, signal });
  prevBtn.addEventListener('click', () => go(-1), { signal });
  nextBtn.addEventListener('click', () => go(1), { signal });

  function like(on) {
    likeBtn.setAttribute('aria-pressed', on);
  }
  likeBtn.addEventListener('click', () => like(likeBtn.getAttribute('aria-pressed') !== 'true'), { signal });
  track.addEventListener('dblclick', () => {
    like(true);
    burst.classList.remove('is-on'); void burst.offsetWidth; burst.classList.add('is-on');
  }, { signal });

  document.addEventListener('keydown', e => {
    if (!post.classList.contains('is-open')) return;
    if (e.key === 'Escape') closePost();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  }, { signal });

  /* --- Inclinación sutil del celular (solo mouse, sin reduced-motion) --- */
  const fine = matchMedia('(pointer: fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !calm) {
    const sec = phone.closest('.rrss-ig');
    sec.addEventListener('pointermove', e => {
      const r = sec.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      sec.style.setProperty('--tilt-y', (x * 10).toFixed(2) + 'deg');
      sec.style.setProperty('--tilt-x', (-y * 6).toFixed(2) + 'deg');
    }, { signal });
    sec.addEventListener('pointerleave', () => {
      sec.style.setProperty('--tilt-x', '0deg');
      sec.style.setProperty('--tilt-y', '0deg');
    }, { signal });
  }

  return () => {
    controller.abort();
    canvas.destroy();
  };
}

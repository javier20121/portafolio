import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FIO } from './fiorelaMarks';
import boardImg from '../img/optimized/brandboard fiorela_page-0001.jpg';
import bagImg from '../img/optimized/fio-bag.jpg';
import credentialImg from '../img/optimized/fio-credential.jpg';
import staffImg from '../img/optimized/fio-staff.jpg';
import signImg from '../img/optimized/fio-sign.jpg';
import './FiorelaSection.css';

gsap.registerPlugin(ScrollTrigger);

/* Número del caso en la serie del portafolio (Enlace #01, Miss Bonita #04...) */
const CASE_NUMBER = '05';

/* ──────────────────────────────────────────────────────────
   Logo real de Fiorela, vectorizado del brandboard.
   Cada capa (cruz, estrella, Fiorela, FARMACIA) lleva su color
   por CSS, igual que en las variantes oficiales del board.
   ────────────────────────────────────────────────────────── */
type Variant = 'lockup' | 'isotipo' | 'wordmark' | 'horizontal';

const ISO = FIO.vb.isotipo;
const WM = FIO.vb.wordmark;
const ISO_W = ISO[2] - ISO[0];
const ISO_H = ISO[3] - ISO[1];
const HZ_GAP = 14;
const HZ_X = WM[0] - HZ_GAP - ISO_W;
const HZ_Y = (WM[1] + WM[3]) / 2 - ISO_H / 2 - 2;
const HZ_BOX: [number, number, number, number] = [
  HZ_X - 2,
  Math.min(WM[1], HZ_Y) - 2,
  WM[2] + 2,
  Math.max(WM[3], HZ_Y + ISO_H) + 2,
];

function FioLogo({ variant, className = '' }: { variant: Variant; className?: string }) {
  const { paths } = FIO;
  const box = variant === 'horizontal' ? HZ_BOX : FIO.vb[variant];
  const viewBox = `${box[0]} ${box[1]} ${box[2] - box[0]} ${box[3] - box[1]}`;
  const iso = (
    <>
      <path className="fio-p fio-p--cross" d={paths.cross} />
      <path className="fio-p fio-p--star" d={paths.star} />
    </>
  );
  const word = (
    <>
      <path className="fio-p fio-p--script" d={paths.script} />
      <path className="fio-p fio-p--farmacia" d={paths.farmacia} />
    </>
  );
  return (
    <svg className={`fio-logo ${className}`} viewBox={viewBox} aria-hidden="true" focusable="false">
      {variant === 'isotipo' && iso}
      {variant === 'wordmark' && word}
      {variant === 'lockup' && (
        <>
          {iso}
          {word}
        </>
      )}
      {variant === 'horizontal' && (
        <>
          <g transform={`translate(${HZ_X - ISO[0]} ${HZ_Y - ISO[1]})`}>{iso}</g>
          {word}
        </>
      )}
    </svg>
  );
}

/* Patrón del board: el isotipo repetido en ladrillo sobre verde */
function FioPattern({ className = '' }: { className?: string }) {
  const { paths } = FIO;
  const inst = (cx: number, cy: number, key: string) => (
    <g
      key={key}
      transform={`translate(${cx} ${cy}) scale(0.87) translate(${-(ISO[0] + ISO_W / 2)} ${-(ISO[1] + ISO_H / 2)})`}
    >
      <path d={paths.cross} fill="#fff" />
      <path d={paths.star} fill="url(#fio-gold)" />
    </g>
  );
  return (
    <svg className={className} width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fio-gold" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#c69a43" />
          <stop offset="1" stopColor="#ecd078" />
        </linearGradient>
        <pattern id="fio-pat" width="150" height="140" patternUnits="userSpaceOnUse" patternTransform="scale(1.35)">
          {[inst(0, 0, 'a'), inst(150, 0, 'b'), inst(0, 140, 'c'), inst(150, 140, 'd'), inst(75, 70, 'e')]}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fio-pat)" />
    </svg>
  );
}

/* Colores muestreados del brandboard */
const C = {
  green: '#07524d',
  gold: '#c69a43',
  black: '#1a1a1a',
  paper: '#ededeb',
  white: '#ffffff',
};

const ICONS = [
  { tone: 'dark', bg: '#1a1a1a' },
  { tone: 'gold', bg: '#c69a43' },
  { tone: 'green', bg: '#07524d' },
  { tone: 'light', bg: '#ffffff' },
  { tone: 'dark', bg: '#1a1a1a' },
];

const SWATCHES = [
  { name: 'Dorado', hex: '#C69A43', css: '#c69a43' },
  { name: 'Negro', hex: '#1A1A1A', css: '#1a1a1a' },
  { name: 'Verde', hex: '#07524D', css: '#07524d' },
  { name: 'Dorado degradé', hex: '#E8C96C a #CFA54F', css: 'linear-gradient(135deg, #ecd078 0%, #cfa54f 100%)' },
];

const WIPE = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 0% 0% 100%)',
  right: 'inset(0% 100% 0% 0%)',
};
const OPEN = 'inset(0% 0% 0% 0%)';

export default function FiorelaSection() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = (sel: string) => root.querySelector<HTMLElement>(sel)!;
    const qa = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, root);

    const mm = gsap.matchMedia();

    const build = (length: number, scrub: number, mobile: boolean) => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${window.innerHeight * length}`,
          pin: true,
          pinSpacing: true,
          scrub,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      const pill = q('.fio-pill');
      const ink = (bg: string, fg: string, at: string | number) =>
        tl.to(pill, { backgroundColor: bg, color: fg, duration: 0.3 }, at);
      const reveal = (sel: string, dir: keyof typeof WIPE, at: string) =>
        tl.fromTo(q(sel), { clipPath: WIPE[dir] }, { clipPath: OPEN, duration: 0.85, ease: 'power3.inOut' }, at);
      const caption = (sel: string, at: string) => tl.from(q(sel), { opacity: 0, y: 16, duration: 0.6 }, at);

      /* 1 · Marca principal: la cruz entra, la estrella cae en diagonal y aparece el logotipo */
      const logo = '.fio-hero-logo';
      tl.to(q('.fio-stage'), { backgroundColor: C.paper, duration: 0.5, ease: 'power1.out' }, 0)
        .fromTo(pill, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.1)
        .from(q('.fio-tab'), { xPercent: -100, duration: 0.7, ease: 'power3.out' }, 0.2)
        .from(
          q(`${logo} .fio-p--cross`),
          { scale: 0.55, opacity: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(1.5)' },
          0.4
        )
        .from(
          q(`${logo} .fio-p--star`),
          { x: 46, y: -46, rotation: -25, opacity: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'power3.out' },
          0.75
        )
        .from(q(`${logo} .fio-p--script`), { y: 26, opacity: 0, duration: 0.8 }, 0.95)
        .from(q(`${logo} .fio-p--farmacia`), { y: 12, opacity: 0, duration: 0.6 }, 1.35)
        .from(qa('.fio-hero-fade'), { opacity: 0, y: 16, duration: 0.6, stagger: 0.12 }, 1.6)
        .to({}, { duration: 0.6 });

      /* 2 · Variaciones: dorado | verde, y los íconos cruzando el borde */
      tl.addLabel('s2');
      reveal('.fio-s-variations', 'up', 's2');
      ink(C.white, C.black, 's2+=0.2');
      tl.from(qa('.fio-half'), { scaleY: 0, transformOrigin: 'top center', duration: 0.7, stagger: 0.12, ease: 'power3.out' }, 's2+=0.4')
        .from(qa('.fio-half .fio-logo'), { opacity: 0, y: 20, duration: 0.7, stagger: 0.12 }, 's2+=0.8')
        .from(qa('.fio-icon'), { y: 40, opacity: 0, scale: 0.85, duration: 0.6, stagger: 0.1, ease: 'back.out(1.5)' }, 's2+=1.1');
      caption('.fio-cap-variations', 's2+=1.5');
      tl.to({}, { duration: 0.9 });

      /* 3 · Paleta */
      tl.addLabel('s3');
      reveal('.fio-s-palette', 'right', 's3');
      ink(C.green, C.white, 's3+=0.2');
      tl.from(qa('.fio-swatch__dot'), { scale: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(1.6)' }, 's3+=0.5')
        .from(qa('.fio-swatch__name'), { opacity: 0, y: 12, duration: 0.5, stagger: 0.12 }, 's3+=0.9');
      caption('.fio-cap-palette', 's3+=1.2');
      tl.to({}, { duration: 0.8 });

      /* 4 · Tipografía y patrón */
      tl.addLabel('s4');
      reveal('.fio-s-type', 'left', 's4');
      ink(C.white, C.black, 's4+=0.2');
      tl.from(q('.fio-type-pill'), { opacity: 0, y: -14, duration: 0.5 }, 's4+=0.5')
        .from(q('.fio-aa'), { scale: 0.6, opacity: 0, transformOrigin: '0% 100%', duration: 0.8, ease: 'back.out(1.4)' }, 's4+=0.6')
        .from(qa('.fio-alpha span'), { opacity: 0, x: -24, duration: 0.55, stagger: 0.1 }, 's4+=0.9')
        .fromTo(q('.fio-pattern-wrap'), { yPercent: -5 }, { yPercent: 5, duration: 2, ease: 'none' }, 's4+=0.3');
      caption('.fio-cap-type', 's4+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 5 · Bolsa y credencial */
      tl.addLabel('s5');
      reveal('.fio-s-apps', 'down', 's5');
      ink(C.white, C.black, 's5+=0.2');
      tl.from(q('.fio-card--bag'), { x: mobile ? 0 : -70, y: mobile ? -50 : 0, opacity: 0, duration: 0.8, ease: 'power3.out' }, 's5+=0.5')
        .from(q('.fio-card--credential'), { x: mobile ? 0 : 70, y: mobile ? 50 : 0, opacity: 0, duration: 0.8, ease: 'power3.out' }, 's5+=0.7')
        .fromTo(qa('.fio-card img'), { scale: 1.1 }, { scale: 1, duration: 1.8, ease: 'none' }, 's5+=0.5');
      caption('.fio-cap-apps', 's5+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 6 · En el local */
      tl.addLabel('s6');
      reveal('.fio-s-place', 'right', 's6');
      ink(C.green, C.white, 's6+=0.2');
      tl.fromTo(qa('.fio-tile'), { clipPath: WIPE.down }, { clipPath: OPEN, duration: 0.8, stagger: 0.14, ease: 'power3.out' }, 's6+=0.5')
        .fromTo(q('.fio-big'), { xPercent: 14, yPercent: -8 }, { xPercent: 0, yPercent: 0, duration: 1.8, ease: 'none' }, 's6+=0.7')
        .fromTo(qa('.fio-tile img'), { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'none' }, 's6+=0.5');
      caption('.fio-cap-place', 's6+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 7 · Lámina completa recorriéndose + cierre */
      tl.addLabel('s7');
      reveal('.fio-s-climax', 'down', 's7');
      ink(C.white, C.black, 's7+=0.2');
      tl.from(q('.fio-board-frame'), { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out' }, 's7+=0.5')
        .to(
          q('.fio-board'),
          {
            y: () => -Math.max(q('.fio-board').offsetHeight - q('.fio-board-frame').offsetHeight, 0),
            duration: 2.6,
            ease: 'none',
          },
          's7+=1.1'
        )
        .from(qa('.fio-end-fade'), { opacity: 0, y: 18, duration: 0.6, stagger: 0.14 }, 's7+=1.0')
        .to({}, { duration: 0.8 });

      tl.to(q('.fio-progress__bar'), { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
    };

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      build(7.4, 0.8, false);
    });

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      build(5.8, 0.6, true);
    });

    // Movimiento reducido: todo apilado y visible, sin pin ni animación
    mm.add('(prefers-reduced-motion: reduce)', () => {
      root.classList.add('is-static');
      return () => root.classList.remove('is-static');
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className="fiorela-scroll-section" id="fiorela-brand" aria-label="Brandboard Farmacia Fiorela">
      <div className="fio-stage">
        <div className="fio-pill" aria-hidden="true">
          <span className="fio-pill__dot" />
          Caso de estudio #{CASE_NUMBER} · Fiorela Farmacia
        </div>

        <div className="fio-progress" aria-hidden="true">
          <div className="fio-progress__bar" />
        </div>

        {/* ═══ 1 · Marca principal ═══ */}
        <div className="fio-scene fio-s-hero">
          <div className="fio-tab">Marca principal</div>
          <div className="fio-hero-content">
            <h2 className="fio-sr">Fiorela Farmacia</h2>
            <FioLogo variant="lockup" className="fio-hero-logo" />
            <p className="fio-hero-desc fio-hero-fade">
              Isotipo de cruz de cinta continua con una estrella fugaz, y logotipo en letra script.
            </p>
          </div>
        </div>

        {/* ═══ 2 · Variaciones de marca + íconos ═══ */}
        <div className="fio-scene fio-scene--later fio-s-variations" aria-hidden="true">
          <div className="fio-halves">
            <div className="fio-half fio-half--gold fio-tone-gold">
              <FioLogo variant="horizontal" className="fio-var-horizontal" />
            </div>
            <div className="fio-half fio-half--green fio-tone-green">
              <FioLogo variant="isotipo" className="fio-var-iso" />
            </div>
          </div>
          <div className="fio-icons">
            {ICONS.map((ic, i) => (
              <div key={i} className={`fio-icon fio-tone-${ic.tone}`} style={{ backgroundColor: ic.bg }}>
                <FioLogo variant="isotipo" />
              </div>
            ))}
          </div>
          <div className="fio-caption fio-cap-variations">
            <h3>Versión horizontal e isotipo</h3>
            <p>Sobre dorado y verde, y cinco íconos de app en negro, dorado, verde y blanco.</p>
          </div>
        </div>

        {/* ═══ 3 · Paleta ═══ */}
        <div className="fio-scene fio-scene--later fio-s-palette" aria-hidden="true">
          <div className="fio-swatches">
            {SWATCHES.map((s) => (
              <div key={s.name} className="fio-swatch">
                <span className="fio-swatch__dot" style={{ background: s.css }} />
                <span className="fio-swatch__name">
                  <strong>{s.name}</strong>
                  {s.hex}
                </span>
              </div>
            ))}
          </div>
          <div className="fio-caption fio-cap-palette">
            <h3>Paleta de colores</h3>
            <p>Dorado, negro y verde, más un degradé dorado para los detalles.</p>
          </div>
        </div>

        {/* ═══ 4 · Tipografía + patrón ═══ */}
        <div className="fio-scene fio-scene--later fio-s-type" aria-hidden="true">
          <div className="fio-type-panel">
            <span className="fio-type-pill">Tipografía</span>
            <div className="fio-type-sample">
              <div className="fio-aa-wrap">
                <span className="fio-aa">Aa</span>
                <span className="fio-aa-name">Andalia</span>
              </div>
              <div className="fio-alpha">
                <span>ABCDEFGHIJKLMN</span>
                <span>OPQRSTUVWXYZ</span>
                <span>abcdefghijklmnopq</span>
                <span>rstuvwxyz</span>
              </div>
            </div>
          </div>
          <div className="fio-pattern-panel">
            <div className="fio-pattern-wrap">
              <FioPattern className="fio-pattern" />
            </div>
          </div>
          <div className="fio-caption fio-cap-type">
            <h3>Tipografía y patrón</h3>
            <p>Andalia para los títulos y un patrón que repite el isotipo sobre verde.</p>
          </div>
        </div>

        {/* ═══ 5 · Bolsa y credencial ═══ */}
        <div className="fio-scene fio-scene--later fio-s-apps" aria-hidden="true">
          <div className="fio-apps-half fio-apps-half--green">
            <div className="fio-card fio-card--bag">
              <img src={bagImg} alt="" />
            </div>
          </div>
          <div className="fio-apps-half fio-apps-half--grey">
            <div className="fio-card fio-card--credential">
              <img src={credentialImg} alt="" />
            </div>
          </div>
          <div className="fio-caption fio-cap-apps">
            <h3>Bolsa y papelería</h3>
            <p>Bolsa dorada, credencial con cordón y tarjetas personales.</p>
          </div>
        </div>

        {/* ═══ 6 · En el local ═══ */}
        <div className="fio-scene fio-scene--later fio-s-place" aria-hidden="true">
          <div className="fio-place">
            <div className="fio-tile fio-tile--staff">
              <img src={staffImg} alt="" />
            </div>
            <div className="fio-tile fio-tile--green">
              <FioLogo variant="isotipo" className="fio-big" />
            </div>
            <div className="fio-tile fio-tile--sign">
              <img src={signImg} alt="" />
            </div>
          </div>
          <div className="fio-caption fio-cap-place">
            <h3>En el local</h3>
            <p>Uniforme con el logo, isotipo ampliado y cartel dorado en la fachada.</p>
          </div>
        </div>

        {/* ═══ 7 · Lámina completa + cierre ═══ */}
        <div className="fio-scene fio-scene--later fio-s-climax">
          <div className="fio-end">
            <div className="fio-board-frame">
              <img
                className="fio-board"
                src={boardImg}
                alt="Brandboard completo de Farmacia Fiorela: marca, variaciones, paleta, tipografía, patrón y aplicaciones"
                width={995}
                height={2576}
                loading="lazy"
                onLoad={() => ScrollTrigger.refresh()}
              />
            </div>
            <div className="fio-end-info">
              <h3 className="fio-end-title fio-end-fade">Fiorela Farmacia</h3>
              <p className="fio-end-credit fio-end-fade">
                Caso de estudio #{CASE_NUMBER}. Diseño de Criatto Estudio Creativo.
              </p>
              <a
                className="fio-cta fio-end-fade"
                href="#gallery"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('.gallery-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Ver más trabajos
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

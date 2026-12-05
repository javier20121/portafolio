import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import boardImg from '../img/optimized/BRANDBOARD Miss bonita-01.jpg';
import heroImg from '../img/optimized/mb-hero.jpg';
import packagingImg from '../img/optimized/mb-packaging.jpg';
import patternImg from '../img/optimized/mb-pattern.jpg';
import monogramMask from '../img/optimized/mb-monogram.png';
import wordmarkMask from '../img/optimized/mb-wordmark.png';
import badgeMask from '../img/optimized/mb-badge.png';
import lockupMask from '../img/optimized/mb-lockup.png';
import './MissBonitaSection.css';

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────────────────
   Logos reales del brandboard, recortados como máscaras.
   El color sale de `currentColor`, así que el mismo archivo
   sirve en crema, dorado o borgoña sin redibujar nada.
   ────────────────────────────────────────────────────────── */
type MarkKind = 'monogram' | 'wordmark' | 'badge' | 'lockup';

const MARKS: Record<MarkKind, { src: string; label: string }> = {
  monogram: { src: monogramMask, label: 'Monograma MB con corona' },
  wordmark: { src: wordmarkMask, label: 'Miss Bonita' },
  badge: { src: badgeMask, label: 'Sello ovalado Miss Bonita' },
  lockup: { src: lockupMask, label: 'Miss Bonita, versión vertical' },
};

function Mark({ kind, className = '' }: { kind: MarkKind; className?: string }) {
  const style = { '--mb-mask': `url("${MARKS[kind].src}")` } as CSSProperties;
  return <span className={`mb-mark mb-mark--${kind} ${className}`} style={style} aria-hidden="true" />;
}

/* Paleta muestreada directamente del brandboard */
const C = {
  burgundy: '#95355a',
  cream: '#f0e0d9',
  paper: '#f8f7f8',
  espresso: '#2d101b',
  plum: '#462631',
};

const SWATCHES = [
  { name: 'Crema', hex: '#F0E0D9', bg: '#f0e0d9', ink: '#2d101b' },
  { name: 'Borgoña', hex: '#95355A', bg: '#95355a', ink: '#f0e0d9' },
  { name: 'Malva', hex: '#A0466A', bg: '#a0466a', ink: '#f0e0d9' },
];

const TAGS = [
  { pos: 'a', face: 'cream' },
  { pos: 'b', face: 'wine' },
  { pos: 'c', face: 'cream' },
  { pos: 'd', face: 'wine' },
  { pos: 'e', face: 'wine' },
  { pos: 'f', face: 'cream' },
] as const;

const WIPE = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 0% 0% 100%)',
  right: 'inset(0% 100% 0% 0%)',
};
const OPEN = 'inset(0% 0% 0% 0%)';

export default function MissBonitaSection() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = (sel: string) => root.querySelector<HTMLElement>(sel)!;
    const qa = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, root);

    const mm = gsap.matchMedia();

    /* ── Una sola secuencia, dos largos (desktop / mobile) ── */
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

      const pill = q('.mb-pill');
      const ink = (bg: string, fg: string, at: string | number) =>
        tl.to(pill, { backgroundColor: bg, color: fg, duration: 0.3 }, at);
      const reveal = (sel: string, dir: keyof typeof WIPE, at: string) =>
        tl.fromTo(q(sel), { clipPath: WIPE[dir] }, { clipPath: OPEN, duration: 0.85, ease: 'power3.inOut' }, at);
      const caption = (sel: string, at: string) =>
        tl.from(q(sel), { opacity: 0, y: 16, duration: 0.6 }, at);

      /* 1 · Apertura: foto borgoña, monograma y logotipo */
      tl.to(q('.mb-stage'), { backgroundColor: C.burgundy, duration: 0.5, ease: 'power1.out' }, 0)
        .fromTo(pill, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.1)
        .from(q('.mb-hero-photo'), { opacity: 0, scale: 1.2, duration: 1.3, ease: 'power2.out' }, 0.1)
        .from(q('.mb-hero-monogram'), { y: 36, opacity: 0, duration: 0.7 }, 0.55)
        .fromTo(
          q('.mb-hero-wordmark'),
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 },
          0.8
        )
        .from(qa('.mb-hero-fade'), { opacity: 0, y: 16, duration: 0.6, stagger: 0.12 }, 1.5)
        .to(q('.mb-hero-photo'), { scale: 1.06, duration: 1.2, ease: 'none' }, 1.5)
        .to({}, { duration: 0.5 });

      /* 2 · Paleta y variaciones del logo */
      tl.addLabel('s2');
      reveal('.mb-s-variations', 'up', 's2');
      ink(C.cream, C.espresso, 's2+=0.2');
      tl.from(
        qa('.mb-bar'),
        { scaleX: 0, transformOrigin: 'left center', duration: 0.7, stagger: 0.12, ease: 'power3.out' },
        's2+=0.5'
      )
        .from(qa('.mb-bar-label'), { opacity: 0, y: 10, duration: 0.4, stagger: 0.12 }, 's2+=0.95')
        .from(qa('.mb-var-cell'), { opacity: 0, y: 28, duration: 0.7, stagger: 0.14 }, 's2+=0.85');
      caption('.mb-cap-variations', 's2+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 3 · Sistema aplicado: grilla de paneles */
      tl.addLabel('s3');
      reveal('.mb-s-bento', 'right', 's3');
      ink(C.cream, C.espresso, 's3+=0.2');
      tl.fromTo(
        qa('.mb-panel'),
        { clipPath: WIPE.down },
        { clipPath: OPEN, duration: 0.8, stagger: 0.12, ease: 'power3.out' },
        's3+=0.5'
      )
        .from(qa('.mb-panel .mb-mark'), { opacity: 0, scale: 0.92, duration: 0.6, stagger: 0.12 }, 's3+=0.9')
        .fromTo(q('.mb-pattern-img'), { yPercent: -4 }, { yPercent: 4, duration: 2, ease: 'none' }, 's3+=0.4');
      caption('.mb-cap-bento', 's3+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 4 · Packaging */
      tl.addLabel('s4');
      reveal('.mb-s-packaging', 'left', 's4');
      ink(C.burgundy, C.cream, 's4+=0.2');
      tl.fromTo(q('.mb-pkg-img'), { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'none' }, 's4+=0.2');
      if (mobile) {
        // en vertical la foto no entra entera: se recorre de una bolsa a la otra
        tl.fromTo(
          q('.mb-pkg-img'),
          { x: 0 },
          { x: () => -Math.max(q('.mb-pkg-img').offsetWidth - window.innerWidth, 0), duration: 1.6, ease: 'none' },
          's4+=0.7'
        );
      }
      caption('.mb-cap-packaging', 's4+=1.1');
      tl.to({}, { duration: 0.9 });

      /* 5 · Etiquetas colgantes */
      tl.addLabel('s5');
      reveal('.mb-s-tags', 'up', 's5');
      ink(C.cream, C.espresso, 's5+=0.2');
      tl.from(
        qa('.mb-tag'),
        {
          y: (i: number) => [-160, 170, -140, -120, 130, -150][i % 6],
          rotation: (i: number) => [-14, 10, 12, -8, 9, -11][i % 6],
          opacity: 0,
          scale: 0.88,
          duration: 0.85,
          stagger: 0.11,
          ease: 'back.out(1.25)',
        },
        's5+=0.45'
      );
      caption('.mb-cap-tags', 's5+=1.3');
      tl.to({}, { duration: 0.9 });

      /* 6 · Lámina completa recorriéndose + cierre */
      tl.addLabel('s6');
      reveal('.mb-s-climax', 'down', 's6');
      ink(C.cream, C.espresso, 's6+=0.2');
      tl.from(q('.mb-board-frame'), { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out' }, 's6+=0.5')
        .to(
          q('.mb-board'),
          {
            y: () => -Math.max(q('.mb-board').offsetHeight - q('.mb-board-frame').offsetHeight, 0),
            duration: 2.6,
            ease: 'none',
          },
          's6+=1.1'
        )
        .from(qa('.mb-end-fade'), { opacity: 0, y: 18, duration: 0.6, stagger: 0.14 }, 's6+=1.0')
        .to({}, { duration: 0.8 });

      /* Barra de progreso sincronizada con toda la secuencia */
      tl.to(q('.mb-progress__bar'), { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
    };

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      build(6.6, 0.8, false);

      // Las etiquetas cuelgan del agujero y se mecen apenas
      qa('.mb-tag-swing').forEach((el, i) => {
        gsap.fromTo(
          el,
          { rotation: i % 2 ? -1.8 : 1.8 },
          {
            rotation: i % 2 ? 1.8 : -1.8,
            duration: 3.4 + i * 0.5,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            transformOrigin: '50% 8%',
          }
        );
      });
    });

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      build(5.2, 0.6, true);
    });

    // Movimiento reducido: todo el contenido queda apilado y visible, sin pin ni animación
    mm.add('(prefers-reduced-motion: reduce)', () => {
      root.classList.add('is-static');
      return () => root.classList.remove('is-static');
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className="miss-bonita-scroll-section" id="miss-bonita-brand" aria-label="Brandboard Miss Bonita">
      <div className="mb-stage">
        <div className="mb-pill" aria-hidden="true">
          <span className="mb-pill__dot" />
          Caso de estudio #04 · Miss Bonita
        </div>

        <div className="mb-progress" aria-hidden="true">
          <div className="mb-progress__bar" />
        </div>

        {/* ═══ 1 · Apertura ═══ */}
        <div className="mb-scene mb-s-hero">
          <img className="mb-hero-photo" src={heroImg} alt="" />
          <div className="mb-hero-veil" aria-hidden="true" />
          <div className="mb-hero-content">
            <h2 className="mb-sr">Miss Bonita</h2>
            <Mark kind="monogram" className="mb-hero-monogram mb-mark--shine" />
            <Mark kind="wordmark" className="mb-hero-wordmark" />
            <p className="mb-hero-sub mb-hero-fade">Moda femenina</p>
            <p className="mb-hero-desc mb-hero-fade">
              Monograma MB con corona, logotipo serif y una paleta de borgoña y malva.
            </p>
          </div>
        </div>

        {/* ═══ 2 · Paleta + variaciones ═══ */}
        <div className="mb-scene mb-scene--later mb-s-variations" aria-hidden="true">
          <div className="mb-bars">
            {SWATCHES.map((s) => (
              <div key={s.hex} className="mb-bar" style={{ backgroundColor: s.bg, color: s.ink }}>
                <span className="mb-bar-label">
                  <strong>{s.name}</strong>
                  {s.hex}
                </span>
              </div>
            ))}
          </div>
          <div className="mb-var-row">
            <div className="mb-var-cell">
              <Mark kind="lockup" className="mb-var-lockup" />
              <span>Vertical</span>
            </div>
            <div className="mb-var-cell">
              <Mark kind="wordmark" className="mb-var-wordmark" />
              <span>Horizontal</span>
            </div>
            <div className="mb-var-cell">
              <Mark kind="badge" className="mb-var-badge" />
              <span>Sello ovalado</span>
            </div>
          </div>
          <div className="mb-caption mb-cap-variations">
            <h3>Tres versiones del logo</h3>
            <p>Vertical, horizontal y sello ovalado, en borgoña sobre fondo claro.</p>
          </div>
        </div>

        {/* ═══ 3 · Grilla de aplicaciones ═══ */}
        <div className="mb-scene mb-scene--later mb-s-bento" aria-hidden="true">
          <div className="mb-bento">
            <div className="mb-panel mb-panel--vert">
              <Mark kind="wordmark" className="mb-vert-word" />
            </div>
            <div className="mb-panel mb-panel--pattern">
              <img className="mb-pattern-img" src={patternImg} alt="" />
            </div>
            <div className="mb-panel mb-panel--dark">
              <Mark kind="badge" className="mb-dark-badge" />
            </div>
            <div className="mb-panel mb-panel--mauve">
              <Mark kind="monogram" className="mb-mauve-mono" />
              <Mark kind="wordmark" className="mb-mauve-word" />
            </div>
          </div>
          <div className="mb-caption mb-cap-bento">
            <h3>Un logo, varios fondos</h3>
            <p>Versión vertical en dorado, patrón de monogramas y coronas, sello dorado sobre ciruela y versión clara sobre malva.</p>
          </div>
        </div>

        {/* ═══ 4 · Packaging ═══ */}
        <div className="mb-scene mb-scene--later mb-s-packaging" aria-hidden="true">
          <img className="mb-pkg-img" src={packagingImg} alt="" />
          <div className="mb-caption mb-cap-packaging">
            <h3>Bolsas de boutique</h3>
            <p>Bolsa borgoña con logotipo dorado y bolsa crema con sello ovalado y asas de cinta borgoña.</p>
          </div>
        </div>

        {/* ═══ 5 · Etiquetas ═══ */}
        <div className="mb-scene mb-scene--later mb-s-tags" aria-hidden="true">
          {TAGS.map((t) => (
            <div key={t.pos} className={`mb-tag-swing mb-tag-swing--${t.pos}`}>
              <div className={`mb-tag mb-tag--${t.face}`}>
                <span className="mb-tag-hole" />
                {t.face === 'cream' ? (
                  <>
                    <Mark kind="wordmark" className="mb-tag-word" />
                    <span className="mb-tag-price">$</span>
                    <span className="mb-tag-sizes">
                      <i>P</i>
                      <i>M</i>
                      <i>G</i>
                    </span>
                  </>
                ) : (
                  <Mark kind="monogram" className="mb-tag-mono" />
                )}
              </div>
            </div>
          ))}
          <div className="mb-caption mb-cap-tags">
            <h3>Etiquetas colgantes</h3>
            <p>Formato redondo con campo de precio y talles P, M y G.</p>
          </div>
        </div>

        {/* ═══ 6 · Lámina completa + cierre ═══ */}
        <div className="mb-scene mb-scene--later mb-s-climax">
          <div className="mb-end">
            <div className="mb-board-frame">
              <img
                className="mb-board"
                src={boardImg}
                alt="Brandboard completo de Miss Bonita: logotipo, paleta, variaciones, packaging y etiquetas"
                width={2481}
                height={7015}
                loading="lazy"
                onLoad={() => ScrollTrigger.refresh()}
              />
            </div>
            <div className="mb-end-info">
              <h3 className="mb-end-title mb-end-fade">Miss Bonita</h3>
              <p className="mb-end-credit mb-end-fade">Caso de estudio #04. Diseño de Criatto Estudio Creativo.</p>
              <a
                className="mb-cta mb-end-fade"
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

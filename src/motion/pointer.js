import { gsap } from 'gsap';

const TRAVEL = 14; // px at the screen edge, for depth 1

/** Shifts the bike and the wall by different amounts so the scene has depth. Mouse only. */
export function trackPointer(reducedMotion) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const layers = [...document.querySelectorAll('[data-depth]')].map((el) => ({
    depth: Number(el.dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
  }));

  const moveTo = (ratio) => layers.forEach(({ depth, x }) => x(-ratio * TRAVEL * depth));

  addEventListener('pointermove', ({ clientX }) => {
    moveTo(reducedMotion.matches ? 0 : (clientX / innerWidth) * 2 - 1);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => moveTo(0));
}

import { gsap } from 'gsap';

const $ = (selector) => document.querySelector(selector);

/**
 * The logo assembles centre screen, its cyan shard breaks away and grows
 * into the light wall, then the bike rolls in and its lamps switch on.
 * Resolves when the sequence ends, or jumps straight to the end if the window is resized.
 */
export function playEntrance() {
  const logo = $('.logo');
  const logoShard = $('.logo__shard');
  const panel = $('.shard__panel');

  // Where the logo sits while it is the only thing on screen
  const rest = logo.getBoundingClientRect();
  const scale = Math.min((innerWidth * 0.62) / rest.width, 4.5);
  gsap.set(logo, {
    transformOrigin: '0 0',
    scale,
    x: (innerWidth - rest.width * scale) / 2 - rest.left,
    y: (innerHeight - rest.height * scale) / 2 - rest.top,
  });

  // Same shape, same ratio: the wall can start exactly on top of the logo's shard
  const from = logoShard.getBoundingClientRect();
  const to = panel.getBoundingClientRect();

  // Far enough left to start fully off screen
  const bike = $('.bike').getBoundingClientRect();

  const touched = [
    logo, logoShard, panel, '.logo__letter', '.shard__pool', '.haze', '.bike__body',
    '.bike__lit', '.bike__reflection', '.word > span', '[data-reveal]',
  ];

  // Fully transparent layers are not painted until they appear, which drops frames
  // mid-sequence. Starting a hair above zero gets that work done up front.
  const HIDDEN = 0.001;

  return new Promise((resolve) => {
    const finish = () => {
      removeEventListener('resize', skip);
      gsap.set(touched, { clearProps: 'all' });
      resolve();
    };
    const skip = () => {
      timeline.kill();
      finish();
    };

    const timeline = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });

    timeline
      // Logo
      .from('.logo__letter', { yPercent: 60, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.1)
      .from(logoShard, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, ease: 'expo.inOut' }, 0.6)

      // Shard leaves the logo and becomes the wall
      .addLabel('break', 1.3)
      .set(logoShard, { opacity: 0 }, 'break')
      .fromTo(
        panel,
        {
          visibility: 'hidden',
          transformOrigin: '0 0',
          x: from.left - to.left,
          y: from.top - to.top,
          scaleX: from.width / to.width,
          scaleY: from.height / to.height,
        },
        { visibility: 'visible', x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.25, ease: 'expo.inOut' },
        'break',
      )
      .to(logo, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, 'break')
      .to(logoShard, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 'break+=1.15')
      .from(['.haze', '.shard__pool'], { opacity: HIDDEN, duration: 1.4, ease: 'power2.out' }, 'break+=0.9')

      // Bike rides in dark, then the lamps strike
      .addLabel('arrive', 'break+=0.7')
      .from('.bike__body', { x: -bike.right, duration: 1.7, ease: 'quint.out' }, 'arrive')
      .set('.bike__lit', { opacity: HIDDEN }, 0)
      .to('.bike__lit', { opacity: 0.7, duration: 0.07, ease: 'none' }, 'arrive+=1.15')
      .to('.bike__lit', { opacity: 0.1, duration: 0.09, ease: 'none' })
      .to('.bike__lit', { opacity: 1, duration: 0.7, ease: 'power2.out' })

      // Words
      .from('.headline .word > span', { yPercent: 115, duration: 1.1, stagger: 0.07 }, 'arrive+=0.65')
      .from('.soon .word > span', { yPercent: 115, duration: 1, stagger: 0.09 }, 'arrive+=0.85')
      .from('[data-reveal]', { y: 14, opacity: HIDDEN, duration: 0.9, stagger: 0.07 }, 'arrive+=0.95');

    addEventListener('resize', skip, { once: true });
  });
}

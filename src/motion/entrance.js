import { gsap } from 'gsap';

/** Resolves once the first heavy paint is over: a few quick frames in a row, or 1.2s at most. */
function settled() {
  return new Promise((resolve) => {
    const start = performance.now();
    let last = start;
    let quick = 0;
    const check = (now) => {
      quick = now - last < 34 ? quick + 1 : 0;
      last = now;
      if (quick >= 5 || now - start > 1200) resolve();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

const $ = (selector) => document.querySelector(selector);

/**
 * The logo assembles centre screen, its cyan shard breaks away and grows
 * into the light wall, then the bike rolls in and its lamps switch on.
 * Resolves when the sequence ends, or jumps straight to the end if the window is resized.
 */
export function playEntrance(smokeLight) {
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

  // Far enough left to start fully off screen, with room for the camera scale below
  const bike = $('.bike').getBoundingClientRect();

  const touched = [
    logo, logoShard, panel, '.logo__letter', '.shard__pool', '.shard__flash', '.haze', '.floor', '.smoke', '.bike__body',
    '.bike__off', '.bike__spin', '.bike__lit', '.bike__reflection', '.word > span', '.soon', '[data-reveal]',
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
      smokeLight.power = 1;
      finish();
    };

    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: finish });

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
          opacity: HIDDEN,
          transformOrigin: '0 0',
          x: from.left - to.left,
          y: from.top - to.top,
          scaleX: from.width / to.width,
          scaleY: from.height / to.height,
        },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.25, ease: 'expo.inOut' },
        'break',
      )
      .set(panel, { opacity: 1 }, 'break')
      .to(logo, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, 'break')
      .to(logoShard, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 'break+=1.15')
      // Solid cyan in flight, then it cools into lit glass
      .set('.shard__flash', { opacity: 1 }, 0)
      .to('.shard__flash', { opacity: 0, duration: 1.5, ease: 'power2.inOut' }, 'break+=0.85')
      .from(['.haze', '.shard__pool', '.floor', '.smoke'], { opacity: HIDDEN, duration: 1.8, ease: 'power2.out' }, 'break+=0.7')

      // Bike rides in dark, then the lamps strike
      .addLabel('arrive', 'break+=0.7')
      .from('.bike__body', { x: -(bike.right + bike.width * 0.1), duration: 1.9, ease: 'quint.out' }, 'arrive')
      // Slow camera pull-back that outlasts the ride, so the shot never stops dead
      .from('.bike__body', { scale: 1.14, transformOrigin: '50% 94%', duration: 3, ease: 'expo.out' }, 'arrive')
      // Wheels blur at speed and resolve into spokes as the bike settles
      .set('.bike__spin', { opacity: 1 }, 0)
      .set('.bike__off', { opacity: HIDDEN }, 0)
      .to('.bike__off', { opacity: 1, duration: 0.25, ease: 'none' }, 'arrive+=0.75')
      .to('.bike__spin', { opacity: 0, duration: 0.35, ease: 'none' }, 'arrive+=0.95')
      .set('.bike__lit', { opacity: HIDDEN }, 0)
      .to('.bike__lit', { opacity: 0.7, duration: 0.07, ease: 'none' }, 'arrive+=1.15')
      .to('.bike__lit', { opacity: 0.1, duration: 0.09, ease: 'none' })
      .to('.bike__lit', { opacity: 1, duration: 0.7, ease: 'power2.out' })
      // The room answers the lamps
      .fromTo(smokeLight, { power: 0 }, { power: 1, duration: 1.6, ease: 'power2.out' }, 'arrive+=1.25')

      // Words
      .from('.headline__lead .word > span', { yPercent: 120, duration: 1.1, stagger: 0.08 }, 'arrive+=0.7')
      .from('.headline__key .word > span', { yPercent: 115, rotate: 4, transformOrigin: '0 100%', duration: 1.4 }, 'arrive+=1.05')
      // Cut into the glass from left to right
      .fromTo('.soon', { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 1.7, ease: 'power3.inOut' }, 'arrive+=1.1')
      .from('[data-reveal]', { y: 14, opacity: HIDDEN, duration: 0.9, stagger: 0.07 }, 'arrive+=1.45');

    addEventListener('resize', skip, { once: true });
    settled().then(() => timeline.play());
  });
}

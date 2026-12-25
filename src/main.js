import { enableCopy } from './contact.js';
import { playEntrance } from './motion/entrance.js';
import { trackPointer } from './motion/pointer.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

enableCopy();

// Three.js loads separately. Without WebGL the CSS atmosphere stays in place.
let light = { power: 1 };
const smoke = import('./motion/smoke.js')
  .then(({ createSmoke }) => createSmoke({ still: reducedMotion.matches }))
  .then((scene) => {
    light = scene.light;
    root.classList.add('has-smoke');
  })
  .catch(() => {});

// Wait for the pieces the entrance animates, but never hold the page hostage to a slow network.
const assets = Promise.allSettled([
  document.fonts.ready,
  smoke,
  ...[...document.querySelectorAll('.bike img')].map((img) => img.decode()),
]);
const timeout = new Promise((resolve) => setTimeout(resolve, 2500));

Promise.race([assets, timeout]).then(() => {
  if (reducedMotion.matches) {
    root.classList.add('ready');
    return;
  }

  // Set the opening pose before revealing the page, so the finished layout never flashes
  const entrance = playEntrance(light);
  root.classList.add('ready');
  entrance.then(() => {
    trackPointer(reducedMotion);
  });
});

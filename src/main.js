import { playEntrance } from './motion/entrance.js';
import { trackPointer } from './motion/pointer.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelector('[data-year]').textContent = new Date().getFullYear();

// Wait for the pieces the entrance animates, but never hold the page hostage to a slow network.
const assets = Promise.allSettled([
  document.fonts.ready,
  ...[...document.querySelectorAll('.bike img')].map((img) => img.decode()),
]);
const timeout = new Promise((resolve) => setTimeout(resolve, 2500));

Promise.race([assets, timeout]).then(() => {
  if (reducedMotion.matches) {
    root.classList.add('ready');
    return;
  }

  // Set the opening pose before revealing the page, so the finished layout never flashes
  const entrance = playEntrance();
  root.classList.add('ready');
  entrance.then(() => trackPointer(reducedMotion));
});

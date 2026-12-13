const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rtl = document.documentElement.dir === 'rtl';

document.querySelectorAll('[data-demo]').forEach((demo) => {
  const tiles = [...demo.querySelectorAll('.tile')];
  const letters = [...new Set(tiles.map((t) => t.dataset.letter))];
  const button = demo.querySelector('[data-pause]');
  // Juzoor fills one letter at a time and rests; Tower Pact swaps between its two shots.
  const steps = tiles.length ? letters.length + 6 : 10;
  let paused = still;
  let step = 0;
  const label = () => { button.textContent = paused ? button.dataset.play : button.dataset.stop; };
  const show = (s) => {
    demo.dataset.shot = s >= 5 ? '1' : '0';
    tiles.forEach((t) => t.classList.toggle('on', letters.indexOf(t.dataset.letter) < s));
  };
  button.addEventListener('click', () => { paused = !paused; label(); });
  label();
  if (!still) show(0);
  setInterval(() => {
    if (paused) return;
    step = (step + 1) % steps;
    show(step);
  }, 480);
});

document.querySelectorAll('[data-carousel]').forEach((box) => {
  const track = box.querySelector('.track');
  const count = box.querySelector('[data-count]');
  const total = track.children.length;
  const at = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
  let target = null; // where a smooth scroll is heading, so quick clicks do not repeat a slide
  const from = () => (target === null ? at() : target);
  const go = (to) => {
    const index = (to + total) % total;
    target = index;
    track.scrollTo({ left: (rtl ? -1 : 1) * index * track.clientWidth, behavior: still ? 'auto' : 'smooth' });
  };
  box.querySelector('[data-prev]').addEventListener('click', () => go(from() - 1));
  box.querySelector('[data-next]').addEventListener('click', () => go(from() + 1));
  track.addEventListener('scroll', () => {
    if (target === at()) target = null;
    count.textContent = `${at() + 1} / ${total}`;
  }, { passive: true });
  track.addEventListener('pointerdown', () => { target = null; });
});

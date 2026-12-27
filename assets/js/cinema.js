// The cinema: pick a film, the phone turns to suit it, and the light on the seats follows the film's colours.
(() => {
  const box = document.querySelector('[data-cinema]');
  const video = box.querySelector('video');
  const hold = box.querySelector('[data-hold]');
  const buttons = [...box.querySelectorAll('[data-film]')];
  const films = [...box.querySelectorAll('.film')];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = Object.assign(document.createElement('canvas'), { width: 16, height: 9 }).getContext('2d', { willReadFrequently: true });
  let wanted = !calm && !navigator.connection?.saveData; // what the visitor wants; else a still and a Play button
  let inView = false;
  let change = 0;
  let light = null;

  const label = () => { hold.textContent = wanted ? hold.dataset.stop : hold.dataset.play; };
  const update = () => {
    label();
    if (!wanted || !inView || document.hidden) { video.pause(); return; }
    video.play().catch((error) => {
      if (error.name === 'NotAllowedError') { wanted = false; label(); } // for example an iPhone in Low Power Mode
    });
  };

  const show = (button) => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const { film, way } = button.dataset;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    films.forEach((f) => f.classList.toggle('on', f.id === `film-${film}`));
    box.classList.add('dark'); // the lights go down between two films
    clearTimeout(change);
    change = setTimeout(() => {
      box.dataset.way = way;
      box.style.setProperty('--light', button.dataset.light);
      light = null;
      video.poster = `/assets/cinema/${film}.jpg`;
      video.src = `/assets/cinema/${film}.mp4`;
      video.setAttribute('aria-label', `${video.dataset.label} ${button.textContent}`);
      box.classList.remove('dark');
      update();
    }, calm ? 0 : 260);
  };

  const follow = () => {
    if (video.paused || video.readyState < 2) return;
    paint.drawImage(video, 0, 0, 16, 9);
    const { data } = paint.getImageData(0, 0, 16, 9);
    let [r, g, b] = [0, 1, 2].map((c) => data.reduce((sum, v, i) => (i % 4 === c ? sum + v : sum), 0) / 144 / 255);
    if (b > g) r = Math.max(0, Math.min(r, (g - 0.3 * b) / 0.7)); // keeps blue light on red seats from turning violet
    const top = Math.max(r, g, b, 0.01);
    const gain = Math.min(1, 0.45 + 1.1 * (0.2126 * r + 0.7152 * g + 0.0722 * b));
    const next = [r, g, b].map((v) => (255 * gain * v) / top);
    light = light ? light.map((v, i) => v + (next[i] - v) * 0.35) : next;
    box.style.setProperty('--light', light.map(Math.round).join(' '));
  };

  buttons.forEach((b) => b.addEventListener('click', () => show(b)));
  hold.addEventListener('click', () => { wanted = !wanted; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, { threshold: 0.25 }).observe(box.querySelector('.hall'));
  setInterval(follow, 160);
  label();
})();

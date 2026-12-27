// Juzoor's level 1: one tap fills one box, as in the app. Three mistakes start the level again.
document.querySelectorAll('[data-puzzle]').forEach((root) => {
  const all = [...root.querySelectorAll('.box')];
  const boxes = all.filter((b) => b.tagName === 'BUTTON');
  const keys = [...root.querySelectorAll('[data-key]')];
  const crosses = [...root.querySelectorAll('.mistakes svg')];
  const lost = root.querySelector('.lost');
  let at = 0;
  let mistakes = 0;

  const open = (b) => boxes.includes(b) && !b.classList.contains('full');
  const draw = () => {
    boxes.forEach((b, i) => {
      const full = !open(b);
      b.querySelector('b').textContent = full ? b.dataset.letter : '';
      b.classList.toggle('at', i === at && !full);
      b.setAttribute('aria-label', full ? b.dataset.letter : root.dataset.empty.replace('{n}', b.dataset.number));
    });
    // A number leaves the board when all its boxes are filled; so does its letter on the keyboard.
    all.forEach((b) => { b.querySelector('i').textContent = boxes.some((o) => open(o) && o.dataset.number === b.dataset.number) ? b.dataset.number : ''; });
    keys.forEach((k) => {
      const same = all.filter((b) => b.dataset.letter === k.dataset.key);
      const needed = same.some(open);
      k.disabled = same.length > 0 && !needed;
      k.classList.toggle('seen', needed && same.some((b) => !open(b)));
    });
    crosses.forEach((c, i) => c.classList.toggle('made', i < mistakes));
  };
  const flash = (b, name) => {
    b.classList.remove('pop', 'no');
    void b.offsetWidth; // starts the animation again
    b.classList.add(name);
    setTimeout(() => b.classList.remove(name), 700);
  };
  const start = () => {
    boxes.forEach((b) => b.classList.remove('full', 'pop', 'no'));
    root.classList.remove('done');
    at = 0;
    mistakes = 0;
    draw();
  };
  const type = (letter) => {
    const box = boxes[at];
    if (root.classList.contains('done') || !open(box)) return;
    lost.textContent = '';
    if (letter !== box.dataset.letter) {
      mistakes += 1;
      flash(box, 'no');
      if (mistakes === 3) { start(); lost.textContent = lost.dataset.text; } else draw();
      return;
    }
    box.classList.add('full');
    flash(box, 'pop');
    const next = boxes.findIndex(open);
    if (next >= 0) at = boxes.findIndex((b, i) => i > at && open(b)) >= 0 ? boxes.findIndex((b, i) => i > at && open(b)) : next;
    draw();
    if (next < 0) setTimeout(() => { root.classList.add('done'); root.querySelector('.won').focus({ preventScroll: true }); }, 700);
  };

  boxes.forEach((b, i) => b.addEventListener('click', () => { if (open(b)) { at = i; draw(); } }));
  keys.forEach((k) => k.addEventListener('click', () => type(k.dataset.key)));
  root.addEventListener('keydown', (e) => { if (!e.metaKey && !e.ctrlKey && keys.some((k) => k.dataset.key === e.key && !k.disabled)) type(e.key); });
  root.querySelector('[data-hint]').addEventListener('click', () => type(boxes[at].dataset.letter));
  root.querySelector('[data-again]').addEventListener('click', () => { start(); boxes[0].focus({ preventScroll: true }); });
  start();
});

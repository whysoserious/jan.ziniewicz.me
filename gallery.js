// The viewer. Without this script, each link opens the picture in its original size.
(() => {
  const plots = [...document.querySelectorAll('.plot')];
  const dialog = document.querySelector('dialog');
  const view = dialog.querySelector('.view');
  const img = view.querySelector('img');
  const full = dialog.querySelector('.full');
  let at = 0;

  function show(i) {
    at = (i + plots.length) % plots.length;
    if (!dialog.open) dialog.showModal();     // first: fit() measures the open dialog
    const plot = plots[at], thumb = plot.querySelector('img');
    img.removeAttribute('src');               // do not show the old picture during the load
    // Not img.width: that is the size on the screen, not the size of the file.
    const w = thumb.getAttribute('width'), h = thumb.getAttribute('height');
    img.setAttribute('width', w);
    img.setAttribute('height', h);
    img.style.aspectRatio = `${w} / ${h}`;
    fit();
    img.alt = thumb.alt;
    img.src = plot.href.replace(/\.jpg$/, '-l.webp');
    dialog.querySelector('.count').textContent = `${at + 1}/${plots.length}`;
    full.href = plot.href;
    full.title = plot.dataset.size;
    history.replaceState(null, '', '#' + plot.id);
  }

  function fit() {
    view.classList.remove('real');
    full.textContent = 'Original size';
    const s = getComputedStyle(view), r = plots[at].style.getPropertyValue('--r');
    const w = view.clientWidth - 2 * parseFloat(s.paddingLeft), h = view.clientHeight - 2 * parseFloat(s.paddingTop);
    img.style.width = Math.min(w, h * r) + 'px';
    img.style.height = 'auto';
  }

  // The original: one pixel of the file on one CSS pixel. x and y (0 to 1) are the point to show.
  function real(x = .5, y = .5) {
    const plot = plots[at], file = new Image();
    view.classList.add('real');
    img.style.width = img.getAttribute('width') + 'px';
    view.scrollTo(x * img.offsetWidth - view.clientWidth / 2, y * img.offsetHeight - view.clientHeight / 2);
    full.textContent = 'Fit to screen';
    file.onload = () => { if (plots[at] === plot) img.src = file.src; };   // until then, the smaller file stays
    file.src = plot.href;
  }

  img.addEventListener('click', e => {
    if (view.classList.contains('real')) return fit();
    const b = img.getBoundingClientRect();
    real((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
  });
  full.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    view.classList.contains('real') ? fit() : real();
  });

  plots.forEach((plot, i) => plot.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(i);
  }));
  dialog.addEventListener('click', e => {
    const go = e.target.dataset.go;
    if (go) show(at + Number(go));
    if ('close' in e.target.dataset || e.target === view) dialog.close();
  });
  dialog.addEventListener('keydown', e => {
    if (view.classList.contains('real')) return;   // the arrows scroll the original
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  dialog.addEventListener('close', () => history.replaceState(null, '', location.pathname));
  addEventListener('resize', () => { if (dialog.open && !view.classList.contains('real')) fit(); });

  // The numbers: a click moves to the work, and the number of the work on the screen is marked.
  const numbers = [...document.querySelectorAll('.numbers a')];
  numbers.forEach((n, i) => n.addEventListener('click', e => {
    e.preventDefault();                       // no #hash: it opens the viewer after a reload
    plots[i].scrollIntoView({ block: innerWidth > 700 ? 'center' : 'start' });
  }));
  function mark() {
    const end = scrollY + innerHeight > document.documentElement.scrollHeight - 2;
    const now = end ? plots.length - 1 : plots.findLastIndex(p => p.getBoundingClientRect().top < innerHeight / 2);
    numbers.forEach((n, i) => i === Math.max(now, 0) ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'));
  }
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();

  const first = plots.findIndex(p => '#' + p.id === location.hash);
  if (first >= 0) show(first);
})();

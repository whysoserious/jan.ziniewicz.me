// Makes the name exactly as wide as the page, with equal margins, and puts the middle of its
// letters exactly on the horizon. It measures the name on the page, because the font and the
// text zoom of the browser change its size.
(() => {
  const h1 = document.querySelector('h1');
  const box = h1.parentElement;
  const text = h1.textContent.trim();
  const style = getComputedStyle(h1);
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const em = 200;
  c.canvas.width = c.canvas.height = 2 * em;
  const font = c.font = `${style.fontWeight} ${em}px ${style.fontFamily}`;
  const wordWidth = c.measureText(text).width;

  // Draws a letter and finds its edges, in em. The start of the letter and the baseline are 0.
  // Not actualBoundingBox: in Safari, it is not the shape of the letter.
  function edges(letter) {
    c.clearRect(0, 0, 2 * em, 2 * em);
    c.font = font;
    c.fillText(letter, em / 2, 1.4 * em);
    const d = c.getImageData(0, 0, 2 * em, 2 * em).data;
    let left = 2 * em, right = 0, top = 2 * em, bottom = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 127) {
      const x = (i >> 2) % (2 * em), y = (i >> 2) / (2 * em) | 0;
      left = Math.min(left, x); right = Math.max(right, x + 1);
      top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
    }
    return { left: left / em - .5, right: right / em - .5, top: 1.4 - top / em, bottom: 1.4 - bottom / em };
  }
  // All these values are in em.
  const all = [...text].filter(l => l.trim()).map(edges), last = text.at(-1);
  const left = all[0].left;                                                  // empty space before the name
  const right = c.measureText(last).width / em - all.at(-1).right;           // and after it
  const middle = (Math.max(...all.map(e => e.top)) + Math.min(...all.map(e => e.bottom))) / 2;
  const spacing = parseFloat(style.letterSpacing) / parseFloat(style.fontSize);
  const wide = wordWidth / em + spacing * (text.length - 1);
  const ink = wide - left - right;

  // No letter spacing after the last letter: browsers do not agree on where to put it.
  const name = document.createElement('span'), end = document.createElement('span');
  end.style.letterSpacing = 0;
  end.textContent = last;
  name.append(text.slice(0, -1), end);
  const base = document.createElement('span');                      // its lower edge is the baseline
  base.style.cssText = 'display: inline-block; width: 1em; margin-right: -1em';
  h1.replaceChildren(name, base);

  let size = 100 / ink;
  function fit() {
    const column = box.clientWidth;
    for (let i = 0; i < 3; i++) {
      h1.style.fontSize = size + 'cqi';
      const px = name.getBoundingClientRect().width / wide;         // one em, as it is on the screen
      if (!(px > 1 && ink > 1)) return;
      h1.style.marginLeft = -left * px + 'px';
      const baseline = base.getBoundingClientRect().bottom - h1.getBoundingClientRect().top;
      h1.style.translate = `0 ${middle * px - baseline}px`;
      if (Math.abs(px * ink - column) < .5) break;
      size *= column / (px * ink);
    }
  }
  fit();
  new ResizeObserver(fit).observe(box);
  new ResizeObserver(fit).observe(base);   // 1em wide, so the text zoom changes it
})();

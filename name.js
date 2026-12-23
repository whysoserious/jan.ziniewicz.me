// Makes the name exactly as wide as its column, with the same margin on the left and on the
// right. It measures the name on the page, because the font and the text zoom of the browser
// change its width.
(() => {
  const h1 = document.querySelector('h1');
  const side = h1.parentElement;
  const word = h1.textContent.trim().split(/\s+/).pop();
  const style = getComputedStyle(h1);
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const em = 200;
  c.canvas.width = c.canvas.height = 2 * em;
  const font = c.font = `${style.fontWeight} ${em}px ${style.fontFamily}`;

  // The empty space on the two sides of a letter, in em.
  function space(letter) {
    c.clearRect(0, 0, 2 * em, 2 * em);
    c.font = font;
    c.fillText(letter, em / 2, 1.4 * em);
    const d = c.getImageData(0, 0, 2 * em, 2 * em).data;
    let min = 2 * em, max = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 127) {
      const x = (i >> 2) % (2 * em);
      min = Math.min(min, x); max = Math.max(max, x + 1);
    }
    return [(min - em / 2) / em, (em / 2 + c.measureText(letter).width - max) / em];
  }
  const left = space(word[0])[0], right = space(word.at(-1))[1];
  const spacing = parseFloat(style.letterSpacing) / parseFloat(style.fontSize);
  c.font = font;
  const wide = c.measureText(word).width / em + spacing * (word.length - 1);   // in em
  const ink = wide - left - right;

  // No letter spacing after the last letter: browsers do not agree on where to put it.
  const name = document.createElement('span'), end = document.createElement('span');
  end.style.letterSpacing = 0;
  end.textContent = word.at(-1);
  name.append(word.slice(0, -1), end);
  h1.lastChild.replaceWith(name);

  let size = 24.44;

  function fit() {
    const s = getComputedStyle(side);
    const column = side.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    for (let i = 0; i < 3; i++) {
      h1.style.fontSize = size + 'cqi';
      const px = name.getBoundingClientRect().width / wide;   // one em, as it is on the screen
      if (!(px > 1 && ink > 1)) return;
      h1.style.marginLeft = -left * px + 'px';
      if (Math.abs(px * ink - column) < .5) break;
      size *= column / (px * ink);
    }
  }
  fit();
  new ResizeObserver(fit).observe(side);
  new ResizeObserver(fit).observe(h1);   // the text zoom changes only the text
})();

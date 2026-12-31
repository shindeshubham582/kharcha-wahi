// Draws the one-page A4 report on a canvas and wraps it in a PDF, all on the phone.
// The canvas keeps ₹ and Marathi text right without a PDF library.
function makeReport(d) {
  const W = 1654, H = 2339, M = 120, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), ink = '#1f1b12', soft = '#625b4c', line = '#e4dfd2', hot = '#b3124f';
  const font = (s, w = 400) => { x.font = `${w} ${s}px Mukta, "Noto Sans", system-ui, sans-serif`; };
  const text = (t, px, py, s, w, col = ink, al = 'left', max = 0) => {
    font(s, w); x.fillStyle = col; x.textAlign = al; t = String(t);
    if (max && x.measureText(t).width > max) {
      const ch = [...t];
      while (ch.length && x.measureText(ch.join('') + '…').width > max) ch.pop();
      t = ch.join('').trimEnd() + '…';
    }
    x.fillText(t, px, py);
  };
  const box = (px, py, w, h, col, r = 0) => { x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(px, py, w, h, r) : x.rect(px, py, w, h); x.fill(); };
  box(0, 0, W, H, '#fff');

  // Title band and key figures
  box(0, 0, W, 470, '#ffc933');
  text('Kharcha Wahi', M, 130, 44, 700);
  text('Made on ' + d.made, W - M, 130, 32, 400, ink, 'right');
  text(d.period, M, 225, 76, 800, ink, 'left', W - 2 * M);
  const fw = (W - 2 * M) / d.figs.length;
  d.figs.forEach(([k, v], i) => {
    text(k, M + i * fw, 330, 32);
    let s = 62; font(s, 800); while (x.measureText(v).width > fw - 24 && s > 30) font(--s, 800);
    text(v, M + i * fw, 402, s, 800);
  });

  // Categories
  let y = 560;
  text('Where the money went', M, y, 44, 700);
  y += 30;
  const step = Math.min(62, 620 / d.cats.length), bx = M + 330, bw = W - M - 330 - bx, mx = d.cats[0]?.v || 1;
  d.cats.forEach(k => {
    y += step;
    text(k.name, M, y, 32);
    box(bx, y - 27, Math.max(4, k.v / mx * bw), 32, k.color, [0, 6, 6, 0]);
    text(k.label, W - M - 120, y, 32, 700, ink, 'right');
    text(k.share, W - M, y, 28, 400, soft, 'right');
  });

  // Daily bars
  y += 110;
  text(d.monthly ? 'Month by month' : 'Day by day', M, y, 44, 700);
  if (d.note) text(d.note, M, y + 44, 28, 400, soft);
  y += 90;
  const ch = 330, cw = W - 2 * M;
  if (d.days.length) {
    text(d.topl, M, y - 8 + 20, 26, 400, soft);
    y += 26;
    [0, .5].forEach(f => box(M, y + ch * f, cw, 2, line));
    const n = d.days.length, w = cw / n, b = Math.min(w - 4, 60);
    d.days.forEach((k, i) => { if (k.v) { const h = Math.max(4, k.v / d.topv * ch); box(M + i * w + (w - b) / 2, y + ch - h, b, h, hot, [6, 6, 0, 0]); } });
    box(M, y + ch, cw, 3, soft);
    const ts = n < 5 ? d.days.map((_, i) => i) : [0, 1, 2, 3, 4].map(i => Math.round(i * (n - 1) / 4));
    ts.forEach((i, j) => text(d.days[i].tick, j === 0 && n > 4 ? M : j === ts.length - 1 && n > 4 ? W - M : M + (i + .5) * w, y + ch + 44, 26, 400, soft, n < 5 ? 'center' : j === 0 ? 'left' : j === ts.length - 1 ? 'right' : 'center'));
    y += ch + 130;
  } else { text('No everyday spending in this period.', M, y + 30, 32, 400, soft); y += 130; }

  // Biggest expenses
  text(d.five.length > 1 ? `${d.five.length} biggest expenses` : 'Biggest expense', M, y, 44, 700);
  y += 26;
  d.five.forEach(e => {
    y += 58;
    box(M, y - 27, 12, 32, e.color, 4);
    text(e.note, M + 34, y, 32, 500, ink, 'left', 620);
    text(e.cat, M + 690, y, 30, 400, soft);
    text(e.date, M + 960, y, 30, 400, soft);
    text(e.amt, W - M, y, 32, 700, ink, 'right');
    box(M, y + 18, W - 2 * M, 2, line);
  });

  // PDF wrapper: one A4 page holding the picture
  const bin = atob(c.toDataURL('image/jpeg', .92).split(',')[1]), jpg = Uint8Array.from(bin, k => k.charCodeAt(0));
  const enc = new TextEncoder(), parts = [], at = []; let len = 0;
  const put = p => { const u = typeof p === 'string' ? enc.encode(p) : p; parts.push(u); len += u.length; };
  const obj = (n, ...p) => { at[n] = len; put(`${n} 0 obj\n`); p.forEach(put); put('\nendobj\n'); };
  const draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  obj(4, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`, jpg, '\nendstream');
  obj(5, `<</Length ${draw.length}>>stream\n${draw}\nendstream`);
  const xref = len;
  put('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(n => String(at[n]).padStart(10, '0') + ' 00000 n \n').join(''));
  put(`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

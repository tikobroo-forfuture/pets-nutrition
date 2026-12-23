/* Share card: draws a 1080 x 1920 PNG on a canvas, entirely in the browser. */
{
  const QR = '1fc053e7f,104c34d41,175667b5d,175d0445d,175b74e5d,105741041,1fd55557f,1613800,17c1ca57c,73c9ba6d,ac2f8094,14b79ea9d,1a55706b8,1008a62cb,acc705e2,1d9fe7eec,975eb7b1,1b37132ed,1e6c658b6,172593f3e,15f58679a,112ef36c1,14784149e,108913c1c,14d50a3f2,1c8b917,1fc3b8f56,105c3fb1c,1757705f9,175ae739b,17563dc68,104464c14,1fd7ea5e2'.split(','); // https://tikobroo-forfuture.github.io/pets-nutrition/
  const img = svg => new Promise((ok, no) => {
    const i = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    i.onload = () => { ok(i); URL.revokeObjectURL(u); }; i.onerror = no; i.src = u;
  });
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const T = n => PNScene.T(n);
  const size = (svg, w, h) => svg.replace('<svg ', `<svg ${/xmlns=/.test(svg) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${w}" height="${h}" `);
  // d = {title, sub, badge, tone, toneInk, scene, items: [{icon, letter, text, tint}], more, kcal, mer, pct, counts: [[label, n, bg, ink]], std}
  window.PNShare = async d => {
    const text = [d.title, d.sub, d.badge, ...d.items.map(i => i.text), 'ชามนี้พอไหมพลังงานรวม / kcal ลองเช็กชามของน้องได้ที่ เทียบกับและอีก'].join('');
    await Promise.all(['700 60px Kodchasan', '500 40px Anuphan', '600 40px Anuphan', '700 40px Anuphan'].map(f => document.fonts.load(f, text).catch(() => 0)));
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
    const box = (l, t, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(l, t, w, h, r); x.fill(); };
    const put = (s, l, t, font, f = T('navy'), al = 'left', max) => { x.font = font; x.fillStyle = f; x.textAlign = al; x.textBaseline = 'middle';
      if (max) { let z = parseFloat(font.match(/[\d.]+(?=px)/)[0]); while (x.measureText(s).width > max && z > 22) { z -= 2; x.font = font.replace(/[\d.]+px/, z + 'px'); } } x.fillText(s, l, t); return x.measureText(s).width; };
    const A = 'Anuphan, sans-serif', T0 = 'Kodchasan, Anuphan, sans-serif';
    x.fillStyle = T('yellow'); x.fillRect(0, 0, 1080, 1920);
    put('ชามนี้พอไหม', 540, 96, '700 44px ' + T0, T('navy'), 'center');
    put(d.title, 540, 206, '700 88px ' + T0, T('navy'), 'center', 960);
    x.font = '600 40px ' + A; const bw = x.measureText(d.badge).width + 56; x.font = '500 38px ' + A; const sw = Math.min(x.measureText(d.sub).width, 960 - bw), L = 540 - (sw + 24 + bw) / 2;
    put(d.sub, L, 316, '500 38px ' + A, T('navy'), 'left', 960 - bw); box(L + sw + 24, 282, bw, 68, 34, d.tone); put(d.badge, L + sw + 24 + bw / 2, 317, '600 40px ' + A, d.toneInk, 'center');
    box(60, 372, 960, 1040, 48, T('surface-white'));
    const pic = await img(size(d.scene, 1280, 1172)); if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) await new Promise(ok => setTimeout(ok, 300)); // Safari reports load before the pictures inside the SVG are ready
    x.drawImage(pic, 130, 392, 820, 751);
    const cols = d.items.length > 4 ? 3 : 2, w = cols === 3 ? 292 : 432, z = cols === 3 ? 30 : 36;
    for (let i = 0; i < d.items.length; i++) {
      const it = d.items[i], l = 92 + (i % cols) * (w + (cols === 3 ? 10 : 32)), t = 1170 + (i / cols | 0) * 108;
      box(l, t, w, 92, 46, it.tint.bg); x.strokeStyle = it.tint.border; x.lineWidth = 2.5; x.stroke();
      if (it.icon) x.drawImage(await load(it.icon), l + 8, t + 4, 84, 84); else put(it.letter, l + 50, t + 48, '700 44px ' + T0, T('navy'), 'center');
      put(it.text, l + 98, t + 48, `600 ${z}px ` + A, T('navy'), 'left', w - 116);
    }
    if (d.more) put('และอีก ' + d.more + ' อย่าง', 540, 1392, '500 28px ' + A, T('navy-muted'), 'center');
    box(60, 1430, 960, 256, 48, T('cobalt'));
    const k = put('พลังงานรวม ', 104, 1486, '600 40px ' + A, T('surface-white')), k2 = put(d.kcal, 104 + k, 1484, '700 56px ' + T0, T('surface-white')); put(' / ' + d.mer + ' kcal', 104 + k + k2, 1486, '500 40px ' + A, T('surface-white'));
    
    box(104, 1528, 872, 30, 15, T('cobalt-highlight')); if (d.pct > 0) box(104, 1528, Math.max(30, 872 * Math.min(1, d.pct / 100)), 30, 15, d.tone);
    d.counts.forEach((n, i) => { box(104 + i * 221, 1588, 209, 66, 33, n[2]); put(n[0] + ' ' + n[1], 104 + i * 221 + 104.5, 1622, '700 34px ' + A, T('navy'), 'center'); });
    put('ลองเช็กชามของน้องได้ที่', 64, 1746, '500 36px ' + A); put('ชามนี้พอไหม', 64, 1808, '700 54px ' + T0); put(d.std + ' · เป็นค่าประมาณ', 64, 1868, '500 28px ' + A, T('navy-muted'));
    const n = QR.length, q = 4, u = 5, S = u * (n + q * 2), qx = 1020 - S, qy = 1700;
    box(qx, qy, S, S, 12, T('surface-white')); x.fillStyle = T('navy');
    QR.forEach((h, r) => { const b = parseInt(h, 16).toString(2).padStart(n, '0'); for (let i = 0; i < n; i++) if (b[i] === '1') x.fillRect(qx + (i + q) * u, qy + (r + q) * u, u, u); });
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  };
}

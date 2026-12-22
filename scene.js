/* The illustration: a pet behind a cut-open bowl. Bowl level = % of daily energy, layers = share of grams. */
{
  const COL = [ // [name pattern, colour, needs light text]
    [/แครอท/, '#f58a2c'], [/ฟักทอง/, '#f2a31f'], [/มะละกอ/, '#f47b45'], [/มันเทศ/, '#c9764f'], [/มันฝรั่ง/, '#f0d98c'], [/บรอกโคลี|ผักโขม|ปวยเล้ง|บกฉ่อย/, '#5fa648'],
    [/กะหล่ำ/, '#bcd98a'], [/สาหร่าย/, '#2f5d43', 1], [/กล้วย/, '#ffe27a'], [/แอปเปิ้ล/, '#e4604e'], [/ข้าวกล้อง|ข้าวโอ๊ต/, '#cfa676'], [/ข้าว/, '#f7f1e3'],
    [/ไข่แดง/, '#ffb52e'], [/ไข่/, '#ffe08a'], [/โยเกิร์ต/, '#fdf8ee'], [/แซลมอน|กุ้ง/, '#ff9a7a'], [/ตับ|หัวใจ|กึ๋น/, '#8a3038', 1], [/วัว/, '#a8503f', 1], [/หมู/, '#eba08f'],
    [/ไก่|เป็ด/, '#eec39a'], [/ช็อกโกแลต|กาแฟ/, '#4a2a1c', 1], [/หัวหอม|กระเทียม/, '#e3d3e6'], [/องุ่น|ลูกเกด/, '#6d3f86', 1]];
  const GRP = { meat: ['#d98a6c'], organ: ['#8a3038', 1], fish: ['#b9c4cf'], egg: ['#ffe08a'], grain: ['#f0dfb8'], veg: ['#74b356'], fruit: ['#f08a5a'], oil: ['#ffd23a'], supp: ['#e6e3ea'], warn: ['#d9342b', 1], mine: ['#a9c8e8'] };
  const look = f => { const c = COL.find(c => c[0].test(f.name_th)); return f.group === 'oil' ? ['#ffd23a'] : c ? [c[1], c[2]] : GRP[f.group] || ['#ccc']; };
  const D = 'rgb(60 20 10 / .16)', L = 'rgb(255 255 255 / .38)';
  const TEX = { // small food textures by group
    grain: `<g fill="${D}"><ellipse cx="9" cy="9" rx="6" ry="2.4" transform="rotate(25 9 9)"/><ellipse cx="27" cy="16" rx="6" ry="2.4" transform="rotate(-30 27 16)"/><ellipse cx="13" cy="27" rx="6" ry="2.4" transform="rotate(-10 13 27)"/><ellipse cx="32" cy="32" rx="5" ry="2.2" transform="rotate(50 32 32)"/></g>`,
    veg: `<rect x="4" y="5" width="13" height="11" rx="2" fill="${L}" transform="rotate(12 10 10)"/><rect x="22" y="20" width="13" height="11" rx="2" fill="${D}" transform="rotate(-14 28 25)"/>`,
    meat: `<path d="M3 12q8-9 17-2t14-3" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M6 30q9 7 16-1t13 2" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>`,
    fish: `<path d="M4 6q9 7 0 15M18 4q10 9 0 19M31 12q8 8 0 16" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M10 28q9 4 14 8" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`,
    egg: `<circle cx="12" cy="13" r="7" fill="#ffb52e" opacity=".75"/><circle cx="30" cy="29" r="5" fill="#ffb52e" opacity=".6"/>`
  };
  TEX.fruit = TEX.veg; TEX.organ = TEX.meat; TEX.warn = TEX.mine = TEX.veg;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const pat = (id, f) => `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${look(f)[0]}"/>${TEX[f.group] || ''}</pattern>`;
  const both = s => s + `<g transform="translate(600) scale(-1 1)">${s}</g>`;

  const HEAD = 'M300 84C376 84 418 134 418 204C418 282 366 344 300 344C234 344 182 282 182 204C182 134 224 84 300 84Z';
  function dog(m) {
    const ear = m === 'sad' ? 8 : m === 'alarm' ? -16 : 0, down = m === 'alarm' ? 0 : m === 'sad' ? -3 : 6;
    return `<path d="M462 380C540 360 566 290 540 236C526 208 494 222 504 246" fill="none" stroke="#5d2f1c" stroke-width="30" stroke-linecap="round"/>
      <path d="M118 440C112 320 190 262 300 262S488 320 482 440Z" fill="#6e3a24"/>
      ${both(`<path d="M214 112C166 78 120 112 122 176C124 226 146 262 168 254C190 246 188 206 206 172Z" fill="#46200f" transform="rotate(${-ear} 206 120)"/>`)}
      <path d="${HEAD}" fill="#83482d"/><path d="M300 84C376 84 418 134 418 204C418 282 366 344 300 344C372 300 384 160 300 84Z" fill="#6e3a24"/>
      <path d="M300 96C322 96 318 150 326 190C336 214 376 236 376 280C376 320 342 344 300 344S224 320 224 280C224 236 264 214 274 190C282 150 278 96 300 96Z" fill="#fff3e2"/>
      <path d="M326 190C336 214 376 236 376 280C376 320 342 344 300 344C350 322 356 250 326 190Z" fill="#efd9bf"/>
      ${both(`<ellipse cx="240" cy="${m === 'sad' ? 152 : 146}" rx="15" ry="8" fill="#c98552" transform="rotate(${m === 'sad' ? -28 : -8} 240 150)"/>`)}
      ${both(m === 'full' ? '<path d="M222 200q20-20 40 0" fill="none" stroke="#24110a" stroke-width="8" stroke-linecap="round"/>'
        : `<circle cx="242" cy="196" r="${m === 'alarm' ? 23 : 21}" fill="#fff"/><circle cx="${244}" cy="${196 + down}" r="${m === 'alarm' ? 11 : 16}" fill="#24110a"/>`)}
      ${m === 'full' ? '' : [250, 362].map(x => `<circle cx="${x}" cy="${189 + down}" r="5.5" fill="#fff"/>`).join('')}
      <path d="M268 232C268 216 332 216 332 232C332 250 314 262 300 262S268 250 268 232Z" fill="#24110a"/><ellipse cx="289" cy="229" rx="10" ry="4" fill="#8d7468"/>
      ${mouth(m, 262)}`;
  }
  function cat(m) {
    const down = m === 'alarm' ? 0 : m === 'sad' ? -3 : 5, ear = m === 'sad' ? 12 : m === 'alarm' ? 16 : 0;
    return `<path d="M470 390C560 350 556 270 532 214C520 184 540 158 562 170" fill="none" stroke="#4b3029" stroke-width="26" stroke-linecap="round"/>
      <path d="M126 440C122 326 196 268 300 268S478 326 474 440Z" fill="#ecd9bd"/>
      ${both(`<g transform="rotate(${-ear} 220 130)"><path d="M184 176C168 120 168 70 180 42C214 56 252 84 270 112Z" fill="#4b3029"/><path d="M196 140C188 108 188 88 194 72C214 84 232 98 244 112Z" fill="#d9948c"/></g>`)}
      <path d="M300 92C384 92 430 146 430 214C430 290 372 344 300 344S170 290 170 214C170 146 216 92 300 92Z" fill="#fbeed8"/>
      <path d="M300 92C384 92 430 146 430 214C430 290 372 344 300 344C380 300 392 160 300 92Z" fill="#ecd9bd"/>
      <path d="M300 128C330 128 338 160 352 180C376 214 370 300 336 324C314 338 286 338 264 324C230 300 224 214 248 180C262 160 270 128 300 128Z" fill="#6b4639"/>
      <path d="M300 200C330 200 352 240 346 282C340 316 320 332 300 332S260 316 254 282C248 240 270 200 300 200Z" fill="#4b3029"/>
      ${both(m === 'full' ? '<path d="M216 214q22-20 44 0" fill="none" stroke="#1c0f0b" stroke-width="8" stroke-linecap="round"/>'
        : `<g transform="rotate(10 238 208)"><path d="M208 208C218 184 258 184 270 210C258 232 218 232 208 208Z" fill="#fff"/><circle cx="240" cy="${206 + down / 2}" r="19" fill="#3aa0e8"/><ellipse cx="240" cy="${206 + down / 2}" rx="${m === 'alarm' ? 4 : 10}" ry="16" fill="#1c0f0b"/></g>`)}
      ${m === 'full' ? '' : [247, 367].map(x => `<circle cx="${x}" cy="${200 + down / 2}" r="5" fill="#fff"/>`).join('')}
      <path d="M284 252h32c0 10-10 18-16 18s-16-8-16-18Z" fill="#e79a94"/>${mouth(m, 270, '#f3dcc6')}
      ${both('<path d="M236 276L130 262M236 288L126 292M238 299L138 322" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')}`;
  }
  function mouth(m, y, c = '#24110a') {
    const s = `fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"`;
    if (m === 'sad') return `<path d="M300 ${y}v12M278 ${y + 26}q22-20 44 0" ${s}/>`;
    if (m === 'alarm') return `<ellipse cx="300" cy="${y + 26}" rx="13" ry="16" fill="#8d1f2a" stroke="${c}" stroke-width="5"/>`;
    return (m === 'happy' ? `<path d="M280 ${y + 16}v26a20 20 0 0 0 40 0v-26Z" fill="#f2687c"/><path d="M300 ${y + 22}v20" stroke="#c9445c" stroke-width="4" stroke-linecap="round"/>` : '')
      + `<path d="M300 ${y}v12q-18 20-38 4M300 ${y + 12}q18 20 38 4" ${s}/>`;
  }

  window.PNScene = {
    look,
    // a small textured swatch that matches the layer in the bowl
    swatch: (f, id) => `<svg class="sw" viewBox="0 0 40 40" aria-hidden="true"><defs>${pat('s-' + id, f)}</defs><rect width="40" height="40" fill="url(#s-${id})"/></svg>`,
    draw(el, { species, pct, items, toxic, label }) {
      const p = Math.max(0, pct / 100), m = toxic ? 'alarm' : p < .9 ? 'sad' : p <= 1.1 ? 'happy' : 'full';
      const B = 520, mid = B - Math.min(p, 1.45) * 172, total = items.reduce((s, i) => s + i.g, 0);
      const top = x => { const k = (x - 300) / 180; return p <= 1 ? mid : Math.min(348, 348 - (348 - mid) * (1 - k * k * 1.15)); };
      let acc = 0, layers = '', names = '', defs = '';
      const line = (f, i) => { let d = []; for (let x = 116; x <= 484; x += 16) d.push(x + ' ' + (B - (B - top(x)) * f + (f > 0 ? Math.sin(x / 31 + i * 2.1) * 3.5 : 6)).toFixed(1)); return d; };
      if (total > 0 && p > 0) items.forEach((it, i) => {
        if (!(it.g > 0)) return;
        const a = acc / total; acc += it.g; const b = acc / total, lo = line(a, i - 1), hi = line(b, i);
        defs += pat('L' + i, it.food);
        layers += `<path d="M${lo.join('L')}L${hi.reverse().join('L')}Z" fill="url(#L${i})"/>`;
        const h = (B - mid) * (b - a), y = B - (B - mid) * (a + b) / 2 + 6, dark = look(it.food)[1];
        if (h > 25) {
          let n = it.food.name_th.replace(/\s*\(.*/, ''); if (n.length > 20) n = n.slice(0, 19) + '…';
          names += `<text x="300" y="${y.toFixed(0)}" fill="${dark ? '#fff' : '#2a130b'}" stroke="${look(it.food)[0]}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${esc(n)} ${Math.round(it.g).toLocaleString('th-TH')} ก.</text>`;
        }
      });
      const paw = species === 'cat' ? '#4b3029' : '#fff3e2', toe = species === 'cat' ? '#2b1813' : '#cfae8c';
      el.innerHTML = `<svg viewBox="22 30 580 536" role="img" aria-label="${esc(label)}">
        <defs>${defs}<clipPath id="inside"><path d="M118 200H482V336C478 440 440 520 384 520H216C160 520 122 440 118 336Z"/></clipPath></defs>
        ${species === 'cat' ? cat(m) : dog(m)}
        <path d="M94 336C98 470 146 548 204 548H396C454 548 502 470 506 336Z" fill="var(--bowl)"/>
        <path d="M424 540C470 510 502 440 506 336H482C478 440 440 520 384 520Z" fill="var(--bowl-d)"/>
        <path d="M118 336C122 440 160 520 216 520H384C440 520 478 440 482 336Z" fill="#fff"/><path d="M118 336C122 440 160 520 216 520H262C196 500 160 420 156 336Z" fill="#dfe4f7"/>
        <g clip-path="url(#inside)">${layers}</g>
        <path d="M112 348H488" stroke="${p > .97 ? '#fff' : '#2137b5'}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
        <g font-size="19" font-weight="600" text-anchor="middle">${names}</g>
        <rect x="190" y="544" width="220" height="24" rx="6" fill="var(--bowl-d)"/>
        <rect x="80" y="322" width="44" height="26" rx="13" fill="var(--bowl)"/><rect x="476" y="322" width="44" height="26" rx="13" fill="var(--bowl-d)"/>
        ${[142, 392].map(x => `<rect x="${x - 26}" y="300" width="${72}" height="52" rx="26" fill="${paw}"/><path d="M${x} 330v18M${x + 20} 330v18" stroke="${toe}" stroke-width="5" stroke-linecap="round"/>`).join('')}
        <text x="72" y="342" text-anchor="end" font-size="19" font-weight="700" fill="var(--hink)">พอดี</text>
      </svg>`;
    }
  };
}

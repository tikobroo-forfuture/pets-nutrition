/* Illustrations: the pet, the bowl, food pieces and the energy gauge. Theme colours are written into the SVG as values so the share card can reuse it. */
{
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // every colour comes from theme.css
  const css = getComputedStyle(document.documentElement), T = n => css.getPropertyValue('--pn-' + n).trim() || '#888888';
  const NAVY = T('navy');

  // ---------- ingredient pictures (assets/icons, chosen per food in icons.js) ----------
  // id: [card tint token, width in the bowl, optional crop of the picture for the bowl: clip path, centre x, centre y, crop width]
  // foods drawn in a dish, scoop or bottle are cropped so the bowl shows only the food
  const DROP = [22, 'M172 148C182 168 197 184 196 200C194 216 184 223 173 223C160 223 151 214 150 200C150 184 164 170 172 148Z', 173, 188, 46];
  const POWDER = [44, 'M39 124C56 112 74 90 87 88C102 92 116 112 135 124C130 140 108 146 87 146C64 146 44 138 39 124Z', 87, 118, 96];
  const GRAIN = [84, 'M44 112C52 84 88 46 128 44C168 46 206 84 212 114C200 136 165 146 128 146C90 146 54 134 44 112Z', 128, 95, 168];
  const MILK = [54, 'M88 128C100 120 156 120 168 128C176 150 172 178 160 190C146 198 110 198 96 190C84 178 80 150 88 128Z', 128, 159, 92]; // the milk inside the glass
  const WHITE = [58, 'M72 112C84 96 172 96 184 112C184 132 160 142 128 142C96 142 72 132 72 112Z', 128, 119, 114]; // the egg white inside the shell
  const ICONS = {
    chicken_breast: ['cat-poultry', 82], grilled_chicken_breast: ['cat-poultry', 80], raw_chicken_breast: ['cat-poultry', 78], chicken_thigh: ['cat-poultry', 80], raw_chicken_thigh: ['cat-poultry', 78],
    roast_chicken: ['cat-poultry', 74], minced_chicken: ['cat-poultry', 78], duck: ['cat-poultry', 80], raw_duck: ['cat-poultry', 78],
    pork: ['cat-meat', 78], raw_pork: ['cat-meat', 78], minced_pork: ['cat-meat', 78], raw_minced_pork: ['cat-meat', 78], minced_beef: ['cat-meat', 78], raw_minced_beef: ['cat-meat', 78],
    chicken_liver: ['cat-organ', 74], gizzard: ['cat-organ', 72], chicken_heart: ['cat-organ', 72], beef_pork_liver: ['cat-organ', 78], raw_beef_pork_liver: ['cat-organ', 78],
    salmon: ['cat-fish-warm', 76], raw_salmon: ['cat-fish-warm', 76], tuna: ['cat-fish-warm', 78], canned_tuna: ['cat-fish-warm', 76], shrimp: ['cat-fish-warm', 74],
    mackerel: ['cat-fish-cool', 104], saba_fillet: ['cat-fish-cool', 86], raw_saba: ['cat-fish-cool', 86], sardine: ['cat-fish-cool', 86], white_fish: ['cat-fish-cool', 82], raw_white_fish: ['cat-fish-cool', 82],
    boiled_egg: ['cat-egg-dairy', 62], raw_egg: ['cat-egg-dairy', 72], egg_yolk: ['cat-egg-dairy', 50, 'M61 122C64 98 92 81 128 81C164 81 192 98 194 122C194 134 188 144 183 150C174 156 160 150 150 152C142 156 136 160 128 160C118 160 110 148 96 146C86 142 80 146 74 144C66 138 61 130 61 122Z', 128, 120, 133],
    yogurt: ['cat-egg-dairy', 70, 'M50 120C50 104 76 98 104 86C118 96 126 108 124 122C118 140 58 142 50 120Z', 88, 114, 76],
    steamed_rice: ['cat-carb', 84, 'M42 108C40 78 72 48 125 46C178 46 210 82 213 108C204 128 165 139 128 139C85 139 50 130 42 108Z', 128, 94, 172],
    brown_rice: ['cat-carb', 84, 'M44 112C52 84 88 46 128 44C168 46 206 84 212 114C200 136 165 146 128 146C90 146 54 134 44 112Z', 128, 95, 168],
    oatmeal: ['cat-carb', 84, 'M44 108C50 90 74 70 100 66C130 64 160 66 176 72C200 82 212 96 213 112C200 132 165 141 128 142C90 141 56 130 44 108Z', 128, 104, 169],
    potato: ['cat-tuber', 76], sweet_potato: ['cat-tuber', 78], pumpkin: ['cat-veg-warm', 78], carrot: ['cat-veg-carrot', 78], raw_carrot: ['cat-veg-carrot', 76],
    broccoli: ['cat-veg-green', 62], spinach: ['cat-veg-green', 62], komatsuna: ['cat-veg-green', 64], bok_choy: ['cat-veg-green', 64], cabbage: ['cat-veg-green', 70], seaweed: ['cat-veg-green', 76],
    apple: ['cat-fruit', 66], banana: ['cat-fruit', 72], papaya: ['cat-fruit', 72],
    fish_oil: ['cat-oil', ...DROP], soybean_oil: ['cat-oil', ...DROP], corn_oil: ['cat-oil', ...DROP], safflower_oil: ['cat-oil', ...DROP], coconut_oil: ['cat-oil', ...DROP], cod_liver_oil: ['cat-oil', ...DROP],
    calcium_mineral: ['cat-mineral', ...POWDER], eggshell_powder: ['cat-mineral', ...POWDER],
    forbidden_garlic: ['forbidden', 60], forbidden_chocolate: ['forbidden', 72], forbidden_grapes: ['forbidden', 68], forbidden_onion: ['forbidden', 66], forbidden_raisins: ['forbidden', 66],
    forbidden_macadamia: ['forbidden', 66], forbidden_coffee_tea: ['forbidden', 60], forbidden_xylitol: ['forbidden', 72], forbidden_alcohol: ['forbidden', 64], forbidden_raw_dough: ['forbidden', 70],
    minced_turkey: ['cat-poultry', 78], turkey_breast: ['cat-poultry', 78], chicken_drumstick: ['cat-poultry', 78], chicken_wing: ['cat-poultry', 78], chicken_tenderloin: ['cat-poultry', 78], quail: ['cat-poultry', 78], goose: ['cat-poultry', 78],
    ostrich: ['cat-poultry', 78],
    pork_tenderloin: ['cat-meat', 78], raw_pork_tenderloin: ['cat-meat', 78], pork_shoulder: ['cat-meat', 78], beef_roast: ['cat-meat', 78], raw_beef: ['cat-meat', 78], beef_flank: ['cat-meat', 78], minced_lamb: ['cat-meat', 78],
    goat: ['cat-meat', 78], buffalo: ['cat-meat', 78], venison: ['cat-meat', 78], rabbit: ['cat-meat', 78], wild_boar: ['cat-meat', 78],
    cooked_chicken_liver: ['cat-organ', 74], raw_chicken_heart: ['cat-organ', 74], raw_gizzard: ['cat-organ', 74], chicken_feet: ['cat-organ', 74], chicken_neck: ['cat-organ', 74], pork_heart: ['cat-organ', 74], pork_kidney: ['cat-organ', 74],
    duck_liver: ['cat-organ', 74], beef_heart: ['cat-organ', 74], beef_kidney: ['cat-organ', 74], beef_tripe: ['cat-organ', 74], beef_tongue: ['cat-organ', 74], beef_lung: ['cat-organ', 74], beef_spleen: ['cat-organ', 74],
    pork_stomach: ['cat-organ', 74], pork_tongue: ['cat-organ', 74], pork_lung: ['cat-organ', 74], pork_spleen: ['cat-organ', 74],
    raw_shrimp: ['cat-fish-warm', 76], crab: ['cat-fish-warm', 76], trout: ['cat-fish-warm', 76], cooked_tuna: ['cat-fish-warm', 76], yellowtail: ['cat-fish-warm', 76], bonito_flakes: ['cat-fish-warm', 76], octopus: ['cat-fish-warm', 76],
    scallop: ['cat-fish-warm', 76], snapper: ['cat-fish-warm', 76],
    sea_bass: ['cat-fish-cool', 80], squid: ['cat-fish-cool', 80], grouper: ['cat-fish-cool', 80], cod: ['cat-fish-cool', 80], flounder: ['cat-fish-cool', 80], herring: ['cat-fish-cool', 96], mullet: ['cat-fish-cool', 96],
    milkfish: ['cat-fish-cool', 96], carp: ['cat-fish-cool', 80], saury: ['cat-fish-cool', 100], spanish_mackerel: ['cat-fish-cool', 80], pomfret: ['cat-fish-cool', 80], raw_catfish: ['cat-fish-cool', 80], whitebait: ['cat-fish-cool', 80],
    dried_anchovy: ['cat-fish-cool', 80], mussel: ['cat-fish-cool', 80], clam: ['cat-fish-cool', 80], oyster: ['cat-fish-cool', 80],
    quail_egg: ['cat-egg-dairy', 66], duck_egg: ['cat-egg-dairy', 66], egg_white: ['cat-egg-dairy', ...WHITE], cottage_cheese: ['cat-egg-dairy', 66], goat_milk: ['cat-egg-dairy', ...MILK], ricotta: ['cat-egg-dairy', 66], mozzarella: ['cat-egg-dairy', 66],
    cheddar: ['cat-egg-dairy', 66], cow_milk: ['cat-egg-dairy', ...MILK], kefir: ['cat-egg-dairy', ...MILK],
    sticky_rice: ['cat-carb', 74], black_rice: ['cat-carb', ...GRAIN], rice_noodles: ['cat-carb', 74], glass_noodles: ['cat-carb', 74], pasta: ['cat-carb', 74], quinoa: ['cat-carb', ...GRAIN], millet: ['cat-carb', ...GRAIN],
    barley: ['cat-carb', ...GRAIN], buckwheat: ['cat-carb', ...GRAIN], couscous: ['cat-carb', ...GRAIN],
    taro: ['cat-tuber', 68], purple_sweet_potato: ['cat-tuber', 68], yam: ['cat-tuber', 68], chestnut: ['cat-tuber', 68], firm_tofu: ['cat-tuber', 68], soft_tofu: ['cat-tuber', 68], soybeans: ['cat-tuber', 68],
    edamame: ['cat-tuber', 68], mung_beans: ['cat-tuber', 68], adzuki_beans: ['cat-tuber', 68], kidney_beans: ['cat-tuber', 68], black_beans: ['cat-tuber', 68], chickpeas: ['cat-tuber', 68], lentils: ['cat-tuber', 68],
    green_peas: ['cat-tuber', 68], tempeh: ['cat-tuber', 68], natto: ['cat-tuber', 68], okara: ['cat-tuber', 68], daikon: ['cat-tuber', 68], turnip: ['cat-tuber', 68], beetroot: ['cat-tuber', 68],
    lotus_root: ['cat-tuber', 68], bamboo_shoots: ['cat-tuber', 68], shiitake: ['cat-tuber', 68], button_mushroom: ['cat-tuber', 68], enoki: ['cat-tuber', 68], king_oyster_mushroom: ['cat-tuber', 68], wood_ear: ['cat-tuber', 68],
    red_cabbage: ['cat-tuber', 68], eggplant: ['cat-tuber', 68], ginger: ['cat-tuber', 68],
    corn: ['cat-veg-warm', 72], baby_corn: ['cat-veg-warm', 72], butternut_squash: ['cat-veg-warm', 72],
    tomato: ['cat-veg-carrot', 68], red_bell_pepper: ['cat-veg-carrot', 68],
    green_beans: ['cat-veg-green', 66], yardlong_beans: ['cat-veg-green', 66], snow_peas: ['cat-veg-green', 66], cauliflower: ['cat-veg-green', 66], brussels_sprouts: ['cat-veg-green', 66], napa_cabbage: ['cat-veg-green', 66], kale: ['cat-veg-green', 66],
    mustard_greens: ['cat-veg-green', 66], water_spinach: ['cat-veg-green', 66], malabar_spinach: ['cat-veg-green', 66], amaranth_leaves: ['cat-veg-green', 66], lettuce: ['cat-veg-green', 66], asparagus: ['cat-veg-green', 66], zucchini: ['cat-veg-green', 66],
    winter_melon: ['cat-veg-green', 66], luffa: ['cat-veg-green', 66], bottle_gourd: ['cat-veg-green', 66], chayote: ['cat-veg-green', 66], bitter_gourd: ['cat-veg-green', 66], cucumber: ['cat-veg-green', 66], okra: ['cat-veg-green', 66],
    bean_sprouts: ['cat-veg-green', 66], celery: ['cat-veg-green', 66], parsley: ['cat-veg-green', 66], basil: ['cat-veg-green', 66],
    watermelon: ['cat-fruit', 68], cantaloupe: ['cat-fruit', 68], mango: ['cat-fruit', 68], pineapple: ['cat-fruit', 68], guava: ['cat-fruit', 68], pear: ['cat-fruit', 68], asian_pear: ['cat-fruit', 68],
    peach: ['cat-fruit', 68], strawberry: ['cat-fruit', 68], blueberry: ['cat-fruit', 68], raspberry: ['cat-fruit', 68], cranberry: ['cat-fruit', 68], kiwi: ['cat-fruit', 68], orange: ['cat-fruit', 68],
    dragon_fruit: ['cat-fruit', 68], jackfruit: ['cat-fruit', 68], persimmon: ['cat-fruit', 68], coconut_meat: ['cat-fruit', 68],
    olive_oil: ['cat-oil', ...DROP], canola_oil: ['cat-oil', ...DROP], rice_bran_oil: ['cat-oil', ...DROP], sunflower_oil: ['cat-oil', ...DROP], sesame_oil: ['cat-oil', ...DROP], flaxseed_oil: ['cat-oil', ...DROP], perilla_oil: ['cat-oil', ...DROP],
    salmon_oil: ['cat-oil', ...DROP], chicken_fat: ['cat-oil', ...DROP], lard: ['cat-oil', ...DROP], beef_tallow: ['cat-oil', ...DROP],
    chia_seeds: ['cat-mineral', 46], flax_seeds: ['cat-mineral', 46], hemp_seeds: ['cat-mineral', 46], pumpkin_seeds: ['cat-mineral', 46], sunflower_seeds: ['cat-mineral', 46], sesame_seeds: ['cat-mineral', 46], wheat_germ: ['cat-mineral', 46],
    spirulina: ['cat-mineral', 46], nori: ['cat-mineral', 46], gelatin: ['cat-mineral', ...POWDER], turmeric: ['cat-mineral', 46], salt: ['cat-mineral', ...POWDER],
    forbidden_shallot: ['forbidden', 66], forbidden_spring_onion: ['forbidden', 66], forbidden_leek: ['forbidden', 66], forbidden_garlic_chives: ['forbidden', 66], forbidden_cocoa: ['forbidden', 66], forbidden_milk_chocolate: ['forbidden', 66]
  };
  const SPRINKLED = { 'cat-oil': 'fish_oil', 'cat-mineral': 'calcium_mineral' }; // drops and powder come from these two pictures
  const TINY = new Set(['chia_seeds', 'flax_seeds', 'hemp_seeds', 'pumpkin_seeds', 'sunflower_seeds', 'sesame_seeds', 'wheat_germ', 'spirulina', 'nori', 'turmeric']); // sprinkled on top with their own picture
  const iconId = f => { const id = window.PN_ICONS[f.id]; return ICONS[id] ? id : null; };
  const GROUP_TINT = { meat: 'cat-meat', organ: 'cat-organ', fish: 'cat-fish-cool', egg: 'cat-egg-dairy', grain: 'cat-carb', bean: 'cat-tuber', veg: 'cat-veg-green', fruit: 'cat-fruit', oil: 'cat-oil' }; // foods without a picture yet
  const tint = f => { const id = iconId(f), t = f.toxic ? 'forbidden' : id ? ICONS[id][0] : GROUP_TINT[f.group] || 'cat-mineral'; return { bg: T(t + '-bg'), border: T(t + '-border') }; };
  const hdFile = id => ICONS[id][0]; // assets/icons-hd/<card tint>.js holds the data URIs of all pictures with that tint
  const FILE = id => 'assets/icons/webp/' + id + '.webp';
  const letter = f => (f.name_th.match(/[ก-ฮa-z0-9]/i) || ['?'])[0];
  const icon = f => { const id = iconId(f); return id ? `<img class="pn-icon-card__img" src="${FILE(id)}" width="64" height="64" alt="" loading="lazy">` : `<span class="pn-icon-card__img ltr" aria-hidden="true">${esc(letter(f))}</span>`; };
  // one piece for the bowl, centred on 0,0
  const piece = (f, i, src) => {
    const id = iconId(f), t = tint(f);
    if (!id) return `<circle r="21" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/><text y="8" text-anchor="middle" font-size="24" font-weight="700" fill="${NAVY}">${esc(letter(f))}</text>`;
    const [, w, clip, cx = 128, cy = 128, cw = 200] = ICONS[id], z = w / cw;
    return `${clip ? `<clipPath id="k${i}"><path d="${clip}"/></clipPath>` : ''}<g transform="scale(${z.toFixed(3)}) translate(${-cx} ${-cy})"><image href="${src(TINY.has(id) ? id : SPRINKLED[ICONS[id][0]] || id)}" width="256" height="256"${clip ? ` clip-path="url(#k${i})"` : ''}/></g>`;
  };
  const short = f => f.name_th.replace(/\s*\(.*/, '');

  // ---------- pets (assets/pets): four faces and a pair of paws per breed, all drawn to the same layout ----------
  const COATS = {
    dog: { beagle: { th: 'บีเกิล' }, shiba: { th: 'ชิบะ' }, golden: { th: 'โกลเด้น' }, poodle: { th: 'พุดเดิ้ล' }, thai: { th: 'หมาไทย' },
      corgi: { th: 'คอร์กี้' }, pom: { th: 'ปอม' }, chihuahua: { th: 'ชิวาวา' }, frenchie: { th: 'เฟรนช์บูล' } },
    cat: { siam: { th: 'วิเชียรมาศ' }, orange: { th: 'ลายส้ม' }, calico: { th: 'สามสี' }, black: { th: 'สีดำ' },
      scottish: { th: 'สกอตติช' }, persian: { th: 'เปอร์เซีย' }, tuxedo: { th: 'ทักซิโด้' }, tabby_gray: { th: 'สลิดเทา' } }
  };
  const FACE = { under: 'sad', fit: 'happy', over: 'shocked', alarm: 'alarmed' };
  const breed = (species, coat) => species + '_' + (COATS[species][coat] ? coat : Object.keys(COATS[species])[0]);
  const PET_FILE = id => 'assets/pets/' + id + '.webp';
  // round portrait for the breed buttons (assets/breeds)
  const face = (species, coat) => `<img src="assets/breeds/${breed(species, coat)}.webp" width="56" height="56" alt="">`;
  const kept = {}; // holds the pictures of the chosen breed so a change of face shows at once
  const preload = (species, coat) => { const b = breed(species, coat); if (!kept[b]) kept[b] = [...Object.values(FACE), 'paws'].map(f => { const i = new Image(); i.src = PET_FILE(b + '_' + f); return i; }); };
  const PET = 471; // drawn size of the 512-unit picture
  // the bowl hides all but the tip of a cat's or pomeranian's tail, which then looks like a stray blob, so it is cut away
  const TAIL = /^cat|_pom$/;
  const petBody = (b, m, src) => `${TAIL.test(b) ? '<clipPath id="pn-tail"><path d="M0 -40H640V232H456V440H0Z"/></clipPath>' : ''}<image${TAIL.test(b) ? ' clip-path="url(#pn-tail)"' : ''} href="${src(b + '_' + FACE[m])}" x="${320 - PET / 2}" y="-31" width="${PET}" height="${PET}"/>`;
  // the two paws are one picture; each half is moved out to its own spot on the far rim
  const petPaws = (b, src) => [[0, 190], [256, 450]].map(([x, cx]) => `<svg x="${cx - 64}" y="154" width="128" height="256" viewBox="${x} 0 256 512"><image href="${src(b + '_paws')}" width="512" height="512"/></svg>`).join('');

  // ---------- the bowl ----------
  const CX = 320, CY = 352, RX = 204, RY = 72;
  const STATE = p => p < .9 ? 'under' : p <= 1.1 ? 'fit' : 'over';
  const TONE = { under: T('status-under'), fit: T('status-optimal'), over: T('status-over') }, ON = { under: NAVY, fit: NAVY, over: T('surface-white') };
  const wide = (s, z) => s.replace(/[ัิ-ฺ็-๎]/g, '').length * z * .57;
  const small = x => x.k && ICONS[x.k][0] in SPRINKLED;
  function foodLayer(items, p, src) {
    const live = items.map((it, i) => ({ f: it.food, g: it.g, i, k: iconId(it.food), t: tint(it.food) })).filter(x => x.g > 0);
    const main = live.filter(x => !small(x)), tiny = live.filter(x => small(x));
    const q = Math.min(p, 1), k = p <= 1 ? .5 + .42 * q : .94 + Math.min(.08, (p - 1) * .08), lift = p <= 1 ? 12 + 26 * q : 38 + Math.min(62, (p - 1) * 62), cy = CY + (1 - q) * 20;
    const sum = main.reduce((s, x) => s + x.g, 0) || 1, sh = main.map(x => Math.max(.085, x.g / sum)), tot = sh.reduce((a, b) => a + b, 0) || 1;
    let acc = 0; const lim = sh.map(s => acc += s / tot), pts = [], n = {};
    let row = 0;
    for (let v = -RY * k; v <= RY * k; v += 19, row++) for (let u = -RX * k + (row % 2) * 27; u <= RX * k; u += 54) {
      const r = Math.hypot(u / (RX * k), v / (RY * k)); if (r > 1) continue;
      const h = Math.abs(Math.sin(u * 12.9 + v * 78.2) * 43758.5) % 1, t = (Math.atan2(v / RY, u / RX) / (2 * Math.PI) + .5 + (h - .5) * .035 + 1) % 1;
      pts.push({ x: CX + u + (h - .5) * 8, y: cy + v - lift * (1 - r * r), t, h, r });
    }
    pts.forEach((z, j) => {
      z.o = main.length ? main[Math.max(0, lim.findIndex(l => z.t <= l + 1e-9))] : null;
      const e = tiny.length && j % 6 === 3 ? tiny[(j / 6 | 0) % tiny.length] : null; if (e && z.o) z.top = e; else if (e) z.o = e;
    });
    let base = '', out = '';
    const put = (x, z, s) => { (n[x.i] = n[x.i] || []).push(z); return `<g data-i="${x.i}"><use href="#f${x.i}" transform="translate(${z.x.toFixed(1)} ${z.y.toFixed(1)}) rotate(${((z.h - .5) * 26).toFixed(0)}) scale(${s})"/></g>`; };
    pts.forEach(z => {
      const x = z.o; if (!x) return;
      base += `<ellipse data-i="${x.i}" cx="${z.x.toFixed(1)}" cy="${(z.y + 5).toFixed(1)}" rx="36" ry="20" fill="${x.t.border}"/>`;
      out += put(x, z, 1);
      if (z.top) out += put(z.top, { ...z, y: z.y - 8 }, 1);
    });
    const spill = p > 1.3 && main.length ? [[72, 512], [574, 512]].map(([x, y], j) => `<g data-i="${main[j % main.length].i}"><use href="#f${main[j % main.length].i}" transform="translate(${x} ${y}) rotate(${j * 20 - 10}) scale(.7)"/></g>`).join('') : '';
    const anchors = live.map(x => { const a = n[x.i] || [{ x: CX, y: CY }], mx = a.reduce((s, z) => s + z.x, 0) / a.length, my = a.reduce((s, z) => s + z.y, 0) / a.length;
      const b = a.reduce((b, z) => Math.hypot(z.x - mx, z.y - my) < Math.hypot(b.x - mx, b.y - my) ? z : b); return { ...x, x: b.x, y: b.y }; });
    return { base, out, spill, anchors, defs: live.map(x => `<g id="f${x.i}">${piece(x.f, x.i, src)}</g>`).join('') };
  }
  function labels(anchors, compact) {
    const z = compact ? 27 : 19, H = z * 1.8, slot = { L: compact ? [250, 196, 142, 470, 526, 580] : [252, 212, 172, 132, 462, 502, 542, 580], R: [] }; slot.R = slot.L.slice();
    const order = anchors.slice().sort((a, b) => b.g - a.g), max = compact ? 5 : 8;
    return order.map((a, j) => {
      const t = compact ? cut(short(a.f), 12) : cut(short(a.f), 17) + ' ' + Math.round(a.g).toLocaleString('th-TH') + ' ก.', w = wide(t, z) + z * 1.5;
      let side = a.x < CX ? 'L' : 'R', s = slot[side], shown = j < max, y, x;
      if (shown) { const up = a.y < CY - 10; const c = s.filter(v => (v < 300) === up); y = (c.length ? c : s)[0]; s.splice(s.indexOf(y), 1); x = side === 'L' ? 4 : 640 - w; if (y == null) shown = false; }
      if (!shown) { x = Math.max(4, Math.min(636 - w, a.x - w / 2)); y = a.y - 48; }
      const ex = side === 'L' ? x + w : x;
      return `<g class="lab${shown ? '' : ' tip'}" data-i="${a.i}">${shown ? `<path d="M${ex.toFixed(0)} ${y}L${a.x.toFixed(0)} ${a.y.toFixed(0)}" stroke="${T('navy')}" stroke-width="5" opacity=".28"/><path d="M${ex.toFixed(0)} ${y}L${a.x.toFixed(0)} ${a.y.toFixed(0)}" stroke="#fff" stroke-width="2.4"/><circle cx="${a.x.toFixed(0)}" cy="${a.y.toFixed(0)}" r="5.5" fill="#fff" stroke="${T('navy')}" stroke-width="1.6"/>` : ''}
        <rect x="${x.toFixed(0)}" y="${(y - H / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${H.toFixed(0)}" rx="${(H / 2).toFixed(0)}" fill="#fff" stroke="${T('navy')}" stroke-opacity=".18" stroke-width="1.5"/><text x="${(x + w / 2).toFixed(0)}" y="${(y + z * .34).toFixed(0)}" font-size="${z}" font-weight="600" text-anchor="middle" fill="${T('navy')}">${esc(t)}</text></g>`;
    }).join('');
  }
  const cut = (s, n) => { const a = [...s]; let w = 0, r = ''; for (const c of a) { if (!/[ัิ-ฺ็-๎]/.test(c)) w++; if (w > n) return r + '…'; r += c; } return r; };
  function gauge(p, st, toxic, compact) {
    const Y = v => 500 - 350 * Math.min(1.5, v) / 1.5, y = Y(p), c = TONE[st], z = compact ? 26 : 20, w = compact ? 86 : 66, gap = Math.abs(y - Y(1)) > z * 1.5;
    return `<g font-weight="700" font-size="${z}"><rect x="672" y="134" width="44" height="382" rx="22" fill="#fff" stroke="${T('navy')}" stroke-opacity=".2" stroke-width="2"/>
      <rect x="683" y="146" width="22" height="358" rx="11" fill="${T('border-subtle')}"/><rect x="683" y="${(y - 4).toFixed(0)}" width="22" height="${(508 - y).toFixed(0)}" rx="11" fill="${c}"/>
      ${[0, .25, .5, .75, 1.25, 1.5].map(v => `<path d="M716 ${Y(v)}h8" stroke="${T('navy')}" stroke-opacity=".45" stroke-width="2"/>`).join('')}
      <path d="M668 ${Y(1)}h58" stroke="${T('navy')}" stroke-width="4" stroke-linecap="round"/>${gap ? `<text x="732" y="${Y(1) + z * .34}" fill="var(--hink,${T('navy')})">พอดี</text>` : ''}
      <path d="M720 ${y}l12-9v18z" fill="${c}"/><rect x="730" y="${y - z * .85}" width="${w}" height="${z * 1.7}" rx="9" fill="${c}"/><text x="${730 + w / 2}" y="${y + z * .35}" text-anchor="middle" fill="${ON[st]}">${Math.round(p * 100).toLocaleString('th-TH')}%</text></g>`;
  }
  const star = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="#fff" stroke="${T('status-under')}" stroke-width="2"/>`;
  function svg({ species, coat, pct, items, toxic, label = '', compact, bare, src = FILE, petSrc = PET_FILE }) {
    const p = Math.max(0, pct / 100), st = STATE(p), m = toxic ? 'alarm' : st, F = foodLayer(items, p, src), b = breed(species, coat);
    const has = F.anchors.length > 0;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bare ? '0 14 640 586' : `0 14 ${compact ? 820 : 800} 592`}" role="img" aria-label="${esc(label)}">
      <defs>${F.defs}<clipPath id="in"><path d="M60 0H580V${CY}H${CX + RX}A${RX} ${RY} 0 0 1 ${CX - RX} ${CY}H60Z"/></clipPath>
<linearGradient id="pn-bowl" x2="1"><stop stop-color="${T('bowl-inner')}"/><stop offset="1" stop-color="${T('bowl-body')}"/></linearGradient></defs>
      <path d="M24 562Q10 562 14 578Q18 598 38 598H602Q622 598 626 578Q630 562 616 562Z" fill="${T('wood-edge')}"/><path d="M96 432H544Q556 432 562 444L622 556Q630 574 610 574H30Q10 574 18 556L78 444Q84 432 96 432Z" fill="${T('wood-top')}" stroke="${T('wood-edge')}" stroke-width="3"/>
      <path d="M70 482H568M46 526H410M470 526H596M92 452H300" stroke="${T('wood-grain')}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="334" cy="530" rx="206" ry="30" fill="${T('bowl-shadow')}"/>
      ${petBody(b, m, petSrc)}
      <path d="M92 352C96 462 190 544 320 544S544 462 548 352Z" fill="url(#pn-bowl)" stroke="${T('cobalt-dark')}" stroke-width="3"/><path d="M128 420C150 474 196 508 240 520" fill="none" stroke="${T('cobalt-highlight')}" stroke-width="11" stroke-linecap="round" opacity=".75"/>
      <ellipse cx="${CX}" cy="${CY}" rx="228" ry="90" fill="${T('bowl-rim')}" stroke="${T('cobalt-dark')}" stroke-width="3"/><ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="${T('bowl-inner')}"/><path d="M116 352A204 72 0 0 1 524 352A204 60 0 0 0 116 352Z" fill="${T('cobalt-dark')}"/>
      ${petPaws(b, petSrc)}
      <g clip-path="url(#in)" class="food">${F.base}${F.out}</g>
      <path d="M92 352A228 90 0 0 0 548 352L524 352A204 72 0 0 1 116 352Z" fill="${T('bowl-rim')}"/><path d="M116 352A204 72 0 0 0 524 352M92 352A228 90 0 0 0 548 352" fill="none" stroke="${T('cobalt-dark')}" stroke-width="3"/><path d="M150 402C190 422 240 432 290 435" fill="none" stroke="${T('surface-notes')}" stroke-width="6" stroke-linecap="round"/>
      <g class="food">${F.spill}</g>
      ${m === 'fit' ? (bare || compact ? star(120, 90, 20) + star(84, 150, 11) + star(528, 84, 22) + star(566, 140, 12) : star(150, 66, 17) + star(118, 104, 9) + star(500, 60, 19) + star(540, 100, 10))
        + (bare ? '' : '<g class="steam" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".55"><path d="M176 268C156 242 196 226 176 196"/><path d="M470 262C450 236 490 220 470 190"/></g>') : ''}
      ${bare ? '' : (has ? labels(F.anchors, compact) : '') + gauge(p, st, toxic, compact)}</svg>`;
  }
  window.PNScene = { icon, iconId, letter, tint, face, breed, preload, svg, short, cut, COATS, STATE, TONE, ON, T, FILE, hdFile };
}

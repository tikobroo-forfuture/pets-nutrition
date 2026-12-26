/* UI for the pet nutrition calculator. Data: window.PN_DATA (data.js). Logic: window.PNCalc (calc.js). */
{
  const D = window.PN_DATA, C = window.PNCalc;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UNIT = { g: 'ก.', mg: 'มก.', ug: 'มคก.', IU: 'IU' };
  const GROUPS = [['all', 'ทั้งหมด'], ['meat', 'เนื้อสัตว์'], ['organ', 'เครื่องใน'], ['fish', 'ปลาและทะเล'], ['egg', 'ไข่และนม'], ['grain', 'ข้าวและแป้ง'], ['bean', 'ถั่วและเต้าหู้'],
    ['veg', 'ผัก'], ['fruit', 'ผลไม้'], ['oil', 'น้ำมัน'], ['supp', 'ของเสริม'], ['mine', 'ของฉัน'], ['warn', 'ห้ามให้']];
  const NGROUP = { main: 'โปรตีนและไขมัน', min: 'แร่ธาตุ', vit: 'วิตามิน', aa: 'กรดอะมิโน' };
  const STATUS = { low: 'ขาด', near: 'เกือบพอ', ok: 'พอ', ok_partial: 'พอ*', over: 'เกิน', nodata: 'ไม่มีข้อมูล', noreq: 'ไม่มีค่ามาตรฐาน' };
  const VER = { check_against_source_pdf: 'ค่านี้ยังไม่ได้เทียบกับ PDF ต้นฉบับ', secondary_source_unodogs: 'ค่าจากแหล่งรอง ยังไม่ได้ยืนยัน',
    secondary_source_rawpawiq: 'ค่าจากแหล่งรอง ยังไม่ได้ยืนยัน', official_booklet_x4: 'คิดจากคู่มือเจ้าของแมวของ NRC คูณ 4' };
  const MAXT = { N: 'สูงสุดทางโภชนาการ', L: 'สูงสุดตามกฎหมาย EU', 'AAFCO max': 'สูงสุดของ AAFCO', SUL: 'ขีดสูงสุดที่ปลอดภัย (NRC)' };
  const TOXNOTE = { chocolate: 'ช็อกโกแลตทำขนมและผงโกโก้มีธีโอโบรมีนมากกว่า 14 มก./กรัม ช็อกโกแลตกึ่งหวานราว 5 มก./กรัม ช็อกโกแลตนมราว 2 มก./กรัม',
    onion_garlic: 'สุนัขพันธุ์อาคิตะ ชิบะ และจินโด ไวต่อพิษนี้มากกว่า', grapes_raisins: 'รายงานปริมาณที่เป็นพิษกว้างมาก ลูกเกด 2.8–36.4 กรัม/กก. องุ่น 19.6–148.4 กรัม/กก.' };
  const STD = { FEDIAF2025: 'FEDIAF 2025', AAFCO2016: 'AAFCO', NRC2006: 'NRC 2006' };
  const SRC = { usda_fdc: 'USDA FDC', usda_sr28_mirror: 'USDA SR28', usda_sr_legacy: 'USDA SR Legacy', mext2023: 'ตารางอาหารญี่ปุ่น', formula: 'คำนวณจากสูตรเคมี', estimate: 'ค่าประมาณ', mine: 'ของฉัน', none: '' };
  const MINE_FIELDS = [['name', 'ชื่อวัตถุดิบ', 'text'], ['kcal_me', 'พลังงาน ME (kcal) ถ้ารู้', 'num'], ['protein', 'โปรตีน (ก.)', 'num'], ['fat', 'ไขมัน (ก.)', 'num'],
    ['carb', 'คาร์โบไฮเดรตรวม (ก.)', 'num'], ['fiber', 'ใยอาหาร (ก.)', 'num'], ['calcium_mg', 'แคลเซียม (มก.)', 'num'], ['phosphorus_mg', 'ฟอสฟอรัส (มก.)', 'num'],
    ['sodium_mg', 'โซเดียม (มก.)', 'num'], ['potassium_mg', 'โพแทสเซียม (มก.)', 'num'], ['magnesium_mg', 'แมกนีเซียม (มก.)', 'num'], ['iron', 'เหล็ก (มก.)', 'num'],
    ['zinc', 'สังกะสี (มก.)', 'num'], ['copper', 'ทองแดง (มก.)', 'num'], ['selenium', 'ซีลีเนียม (มคก.)', 'num'], ['vit_a_iu', 'วิตามินเอ (IU)', 'num'],
    ['vit_d', 'วิตามินดี (IU)', 'num'], ['vit_e_iu', 'วิตามินอี (IU)', 'num'], ['taurine', 'ทอรีน (ก.)', 'num']];
  const DEFAULT = { species: 'dog', bw: 10, state: 'adult_neutered', ageMonths: 3, adultBw: null, targetBw: null, method: 'factor', factor: null,
    customKcal: null, catOverweight: false, standard: 'FEDIAF2025', mode: 'daily', input: 'grams', meals: 2, items: [], group: 'all', q: '', name: '', coat: {} };
  const SAMPLE = [['fdc_171477', 130], ['jp_01168', 130], ['fdc_168449', 80], ['sr_01129', 50], ['fdc_170394', 40], ['fdc_171411', 5]].map(([id, g]) => ({ id, g, p: g / 40 }));
  const sample = () => SAMPLE.map(x => Object.assign({}, x));
  const LS = 'pn-calc-state-v1', LSM = 'pn-calc-mine-v1';

  let S = Object.assign({}, DEFAULT), mine = [];
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

  const allFoods = () => D.foods.concat(mine);
  const foodById = id => allFoods().find(f => f.id === id);
  const fmt = v => { if (v == null || !isFinite(v)) return '–'; const a = Math.abs(v); const d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3; return v.toLocaleString('th-TH', { maximumFractionDigits: d, minimumFractionDigits: 0 }); };
  const num = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };

  function animal() {
    return { species: S.species, bw: S.bw > 0 ? S.bw : 1, state: S.state, ageMonths: S.ageMonths, adultBw: S.adultBw, targetBw: S.targetBw,
      method: S.method, factor: S.factor, customKcal: S.customKcal, catOverweight: S.catOverweight };
  }
  function items() { return S.items.map(it => ({ food: foodById(it.id), g: +it.g || 0 })).filter(it => it.food); }

  // ---------- pet form ----------
  function fillStates() {
    const sel = $('state'), st = C.STATES[S.species];
    if (!st[S.state]) S.state = 'adult_neutered';
    sel.innerHTML = Object.keys(st).map(k => `<option value="${k}">${esc(st[k].th)}</option>`).join('');
    sel.value = S.state;
  }
  function syncPetForm() {
    document.querySelectorAll('[data-sp]').forEach(b => b.setAttribute('aria-checked', b.dataset.sp === S.species));
    fillStates(); renderCoats(); $('petName').value = S.name || '';
    $('bw').value = S.bw ?? '';
    $('ageMonths').value = S.ageMonths ?? ''; $('adultBw').value = S.adultBw ?? ''; $('targetBw').value = S.targetBw ?? '';
    $('method').value = S.method; $('customKcal').value = S.customKcal ?? ''; $('catOverweight').checked = !!S.catOverweight;
    $('standard').value = S.standard;
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === S.mode));
    document.querySelectorAll('[data-input]').forEach(b => b.setAttribute('aria-checked', b.dataset.input === S.input));
    showOpts();
  }
  function showOpts() {
    const growth = S.state === 'growth';
    $('f-age').hidden = !growth; $('f-adult').hidden = !growth;
    $('f-target').hidden = S.state !== 'weight_loss';
    $('f-factor').hidden = S.method !== 'factor'; $('f-custom').hidden = S.method !== 'custom';
    $('f-over').hidden = !(S.method === 'nrc' && S.species === 'cat' && S.state !== 'growth');
    const a = animal(), d = C.defaultFactor(a), r = C.factorRange(a);
    $('factor').placeholder = d;
    if (S.factor == null) $('factor').value = '';
    $('factorHint').textContent = 'ค่าเริ่มต้น ' + d + (r[0] !== r[1] ? ' ช่วงที่แนะนำ ' + r[0] + '–' + r[1] : '');
  }

  // ---------- items ----------
  const isRatio = () => S.input === 'ratio';
  // ratio mode: recompute grams per day from parts so the mix meets MER
  let ratioRes = null;
  function applyRatio() {
    ratioRes = null;
    if (!isRatio()) return;
    const its = S.items.map(it => ({ food: foodById(it.id), p: +it.p || 0, it })).filter(x => x.food);
    const r = C.gramsFromRatio(its, C.energy(animal()).mer);
    its.forEach((x, i) => { x.it.g = r ? Math.round(r.items[i].g * 10) / 10 : 0; });
    ratioRes = r;
  }
  function itemSub(it, kc, i) {
    let h = `<span class="kc">${kc == null ? 'ไม่มีข้อมูลพลังงาน' : fmt(kc) + ' kcal'}</span>`;
    if (isRatio()) h = `<span class="gday">${ratioRes ? '≈ ' + fmt(it.g) + ' ก./วัน · ' + fmt(ratioRes.items[i].pct) + '%' : ''}</span> · ` + h;
    return h + (SRC[it.food.source] ? ' · ' + esc(SRC[it.food.source]) : '');
  }
  function renderItems() {
    const its = items(), box = $('items'), ratio = isRatio();
    if (!its.length) { box.innerHTML = '<p class="empty">ยังไม่มีวัตถุดิบ เลือกจากรายการด้านล่าง หรือกดใส่ตัวอย่าง</p>'; return; }
    box.innerHTML = its.map((it, i) => {
      const k = C.foodKcal(it.food), kc = k == null ? null : k * it.g / 100;
      const warn = it.food.toxic ? ' warn' : '';
      const v = ratio ? (S.items[i].p ?? '') : it.g, step = ratio ? 1 : 10, u = ratio ? 'ส่วน' : 'กรัม';
      return `<div class="it${warn}" data-i="${i}"><span class="sw" style="${tintCss(it.food)}">${PNScene.icon(it.food)}</span>
        <div><div class="it-name">${esc(it.food.name_th)}${it.food.toxic ? '<span class="badge red">อันตราย</span>' : ''}</div>
        <div class="it-sub">${itemSub(it, kc, i)}</div></div>
        <div class="it-g"><button type="button" data-d="-${step}" aria-label="ลด ${step} ${u}">−</button>
          <input type="number" inputmode="decimal" min="0" step="any" value="${v}" aria-label="${ratio ? 'สัดส่วน' : 'กรัม'}ของ ${esc(it.food.name_th)}" id="g-${esc(it.food.id)}">
          <button type="button" data-d="${step}" aria-label="เพิ่ม ${step} ${u}">+</button><span class="small unit">${ratio ? 'ส่วน' : 'ก.'}</span></div>
        <button type="button" class="it-x" aria-label="ลบ ${esc(it.food.name_th)}">×</button></div>`;
    }).join('');
  }
  function refreshItemSubs() { // update kcal/grams text without re-rendering inputs (keeps focus while typing)
    const its = items();
    document.querySelectorAll('#items .it').forEach(row => {
      const i = +row.dataset.i, it = its[i]; if (!it) return;
      const k = C.foodKcal(it.food); row.querySelector('.it-sub').innerHTML = itemSub(it, k == null ? null : k * it.g / 100, i);
    });
  }
  function renderPortion() {
    const box = $('portion'), its = items();
    $('ratioHint').hidden = !isRatio();
    $('btnScale').hidden = isRatio();
    box.hidden = !isRatio() || !its.length;
    if (box.hidden) return;
    if (!ratioRes) { box.innerHTML = '<p class="small">ใส่สัดส่วนอย่างน้อยหนึ่งวัตถุดิบที่มีข้อมูลพลังงาน</p>'; return; }
    const m = S.meals > 0 ? S.meals : 1;
    box.innerHTML = `<h3>ปริมาณที่ต้องให้</h3>
      <label class="meals">แบ่งให้วันละ <select id="meals">${[1, 2, 3, 4].map(n => `<option value="${n}"${n === m ? ' selected' : ''}>${n} มื้อ</option>`).join('')}</select></label>
      <table><thead><tr><th>วัตถุดิบ</th><th class="num">ต่อวัน</th><th class="num">ต่อมื้อ</th></tr></thead><tbody>
      ${ratioRes.items.map(x => `<tr><td>${esc(x.food.name_th)}</td><td class="num">${fmt(x.g)} ก.</td><td class="num">${fmt(x.g / m)} ก.</td></tr>`).join('')}
      </tbody><tfoot><tr><td>รวม</td><td class="num">${fmt(ratioRes.totalGrams)} ก.</td><td class="num">${fmt(ratioRes.totalGrams / m)} ก.</td></tr></tfoot></table>
      <p class="small">ส่วนผสมนี้ให้พลังงาน ${fmt(ratioRes.kcalPer100g)} kcal ต่อ 100 กรัม ปริมาณคิดจากน้ำหนักวัตถุดิบตามที่เลือกไว้ (ดิบหรือสุก) ดูว่าสารอาหารครบไหมได้ที่ตารางผลด้านล่าง</p>`;
  }
  function addFood(id) {
    const f = foodById(id); if (!f) return;
    const ex = S.items.find(x => x.id === id);
    const g = f.group === 'oil' ? 5 : f.group === 'supp' ? 1 : f.group === 'warn' ? 10 : 50;
    const p = f.group === 'oil' ? 0.1 : f.group === 'supp' ? 0.02 : 1;
    if (isRatio()) { if (ex) ex.p = (+ex.p || 0) + p; else S.items.push({ id, g: 0, p }); }
    else if (ex) ex.g = (+ex.g || 0) + g; else S.items.push({ id, g });
    update(true);
  }

  // ---------- picker ----------
  function renderPicker() {
    $('groups').innerHTML = GROUPS.filter(g => g[0] !== 'mine' || mine.length).map(g => `<button type="button" data-g="${g[0]}" aria-pressed="${S.group === g[0]}">${g[1]}</button>`).join('');
    const q = (S.q || '').trim().toLowerCase();
    const list = allFoods().filter(f => (S.group === 'all' || (S.group === 'mine' ? f.source === 'mine' : f.group === S.group))
      && (!q || (f.name_th + ' ' + (f.name_en || '')).toLowerCase().includes(q)));
    $('banNote').hidden = S.group !== 'warn';
    $('pick').innerHTML = list.length ? list.map(f => {
      const k = C.foodKcal(f);
      const b = f.name_th.replace(/^[^(]*\(?/, '').replace(')', '');
      return `<li><button type="button" class="pn-icon-card${f.toxic ? ' pn-icon-card--forbidden' : ''}" style="${f.toxic ? '' : tintCss(f)}" data-add="${esc(f.id)}" title="${esc(f.name_th)}">${PNScene.icon(f)}<span class="pn-icon-card__label">${esc(PNScene.short(f))}</span>${f.toxic ? '<span class="no">ห้ามให้</span>' : ''}${b ? `<span class="pd">${esc(b)}</span>` : ''}<span class="k">${k == null ? '' : fmt(k) + ' kcal/100 ก.'}</span></button></li>`;
    }).join('') : '<li class="empty" style="padding:10px 12px">ไม่พบวัตถุดิบนี้ ลองคำอื่น หรือเพิ่มเป็นวัตถุดิบของฉันเอง</li>';
  }

  // ---------- results ----------
  let last = null;
  function compute() {
    const a = animal(), its = items();
    const en = C.energy(a);
    const t = C.totals(its, a.species);
    const prof = C.profile(D.req, S.standard, a, en);
    const rows = C.compare(t, prof, en, S.mode);
    const warns = C.toxicWarnings(its, a, D.toxic_foods);
    return last = { a, its, en, t, prof, rows, warns, cap: C.caPRange(prof) };
  }

  const tintCss = f => { const t = PNScene.tint(f); return `--card-bg:${t.bg};--card-border:${t.border}`; };
  const WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L23 21H1Z" fill="currentColor"/><path d="M12 9.5v5.5M12 18h.1" stroke="var(--pn-status-over)" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const coat = () => { const set = PNScene.COATS[S.species], k = (S.coat || {})[S.species]; return set[k] ? k : Object.keys(set)[0]; };
  const sceneArgs = r => { const pct = r.en.mer > 0 ? r.t.kcal / r.en.mer * 100 : 0; return { species: S.species, coat: coat(), pct, items: r.its, toxic: r.warns.length > 0,
    label: (S.species === 'cat' ? 'แมว' : 'สุนัข') + 'กับชามอาหารที่มีพลังงาน ' + fmt(pct) + '% ของที่ต้องการ' }; };
  function drawScene(r) { const el = $('scene'); PNScene.preload(S.species, coat()); el.innerHTML = PNScene.svg(Object.assign(sceneArgs(r), { compact: el.clientWidth < 520 })); }
  function renderCoats() {
    $('coats').style.setProperty('--n', Math.ceil(Object.keys(PNScene.COATS[S.species]).length / 2)); // two even rows
    $('coats').innerHTML = Object.entries(PNScene.COATS[S.species]).map(([k, c]) => `<button type="button" role="radio" data-coat="${k}" aria-checked="${k === coat()}"><i>${PNScene.face(S.species, k)}</i>${c.th}</button>`).join('');
  }
  // pointing at an ingredient in the list or in the bowl highlights it in both places
  function hot(i) {
    $('scene').classList.toggle('dim', i != null);
    $('scene').querySelectorAll('[data-i]').forEach(e => e.classList.toggle('hot', e.dataset.i === i));
    document.querySelectorAll('#items .it').forEach(e => e.classList.toggle('hot', e.dataset.i === i));
  }
  // full-size pictures as data URIs, fetched when a card needs them: one file per breed, one per kind of food
  const hdReady = {};
  const hdLoad = file => hdReady[file] = hdReady[file] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'assets/' + file + '.js'; e.onload = ok; e.onerror = () => { delete hdReady[file]; no(e); }; document.head.append(e); });
  const hdPets = b => hdLoad('pets-hd/' + b).then(() => window.PN_PETS_HD);
  const hdIcons = foods => Promise.all([...new Set(foods.map(PNScene.iconId).filter(Boolean).map(PNScene.hdFile))].map(t => hdLoad('icons-hd/' + t))).then(() => window.PN_ICONS_HD || {});
  let cardUrl = null;
  async function makeCard() {
    const r = last || compute(), a = sceneArgs(r), st = PNScene.STATE(a.pct / 100), n = { ok: 0, near: 0, low: 0, over: 0 };
    r.rows.forEach(x => { const k = x.status === 'ok_partial' ? 'ok' : x.status; if (k in n) n[k]++; });
    const big = r.its.filter(i => i.g > 0).sort((x, y) => y.g - x.g), sp = S.species === 'cat' ? 'แมว' : 'หมา', key = a.toxic ? 'over' : st, T = PNScene.T;
    $('cardMsg').textContent = 'กำลังวาดการ์ด'; $('cardImg').removeAttribute('src'); $('cardSave').removeAttribute('href'); $('cardShare').hidden = true; $('card').showModal();
    try {
      const [hd, pets] = await Promise.all([hdIcons(r.its.map(i => i.food)), hdPets(PNScene.breed(S.species, coat()))]);
      const blob = await PNShare({ title: 'ชามของ' + (S.name && S.name.trim() ? ' ' + S.name.trim() : 'น้อง' + sp), sub: sp + ' ' + C.STATES[S.species][S.state].th.replace(/\s*\(.*/, '') + ' ' + fmt(r.a.bw) + ' กก.',
        badge: a.toxic ? 'มีของห้ามให้' : { under: 'ยังขาด ', fit: 'พอดี ', over: 'เกินไป ' }[st] + Math.round(a.pct) + '%', tone: PNScene.TONE[key], toneInk: PNScene.ON[key],
        scene: PNScene.svg(Object.assign(a, { bare: true, src: id => hd[id], petSrc: id => pets[id] })), items: big.slice(0, 6).map(i => ({ icon: hd[PNScene.iconId(i.food)], letter: PNScene.letter(i.food), tint: PNScene.tint(i.food), text: PNScene.cut(PNScene.short(i.food), 14) + ' ' + fmt(Math.round(i.g)) + ' ก.' })),
        more: Math.max(0, big.length - 6), kcal: fmt(r.t.kcal), mer: fmt(r.en.mer), pct: a.pct, std: 'สารอาหารเทียบ ' + STD[S.standard],
        counts: [['พอ', n.ok, T('status-optimal')], ['เกือบพอ', n.near, T('status-almost')], ['ขาด', n.low, T('status-over')], ['เกิน', n.over, T('status-excess-nutrient')]] });
      if (cardUrl) URL.revokeObjectURL(cardUrl); cardUrl = URL.createObjectURL(blob);
      $('cardImg').src = cardUrl; $('cardSave').href = cardUrl;
      $('cardMsg').textContent = 'รูปขนาด 1080 × 1920 พอดีกับสตอรี ถ้าปุ่มบันทึกไม่ทำงาน ให้กดค้างหรือคลิกขวาที่รูป';
      const file = new File([blob], 'chamnee-por-mai.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { $('cardShare').hidden = false; $('cardShare').onclick = () => navigator.share({ files: [file] }).catch(() => {}); }
    } catch (e) { $('cardMsg').textContent = 'วาดการ์ดไม่สำเร็จในเบราว์เซอร์นี้ ลองเปิดด้วย Chrome หรือ Safari รุ่นใหม่'; }
  }

  function renderEnergy(r) {
    const { en, t } = r, pct = en.mer > 0 ? t.kcal / en.mer * 100 : 0;
    const how = en.method === 'custom' ? 'ใส่เอง' : en.method === 'nrc' ? 'สูตร NRC: ' + en.formula : 'RER ' + fmt(en.rer) + ' × ' + en.factor;
    const low = r.rows.filter(x => x.status === 'low').length, tox = r.warns.length, gap = en.mer - t.kcal;
    const say = !r.its.length ? 'ชามยังว่างอยู่ เลือกวัตถุดิบด้านล่างได้เลย' : tox ? 'มีของที่ไม่ควรให้อยู่ในชาม' : pct < 90 ? 'พลังงานยังขาดอีก ' + fmt(gap) + ' kcal'
      : pct <= 110 ? 'พลังงานพอดีสำหรับหนึ่งวัน' : 'พลังงานเกินไป ' + fmt(-gap) + ' kcal';
    $('gauge').innerHTML = `<div class="g-big"><span class="num-big">${fmt(t.kcal)}</span><span>จาก ${fmt(en.mer)} kcal ต่อวัน</span></div>
      <p class="verdict"><b class="pn-energy-badge pn-energy-badge--${!r.its.length ? 'none' : tox ? 'over' : { under: 'under', fit: 'optimal', over: 'over' }[PNScene.STATE(pct / 100)]}">${tox || pct > 110 ? WARN : ''}${say}</b>${r.its.length ? ` <span>อาหาร ${fmt(t.grams)} กรัม</span>${low ? ` <a href="#result">สารอาหารยังขาด ${low} ตัว</a>` : ''}` : ''}</p>`;
    drawScene(r);
    $('sampleNote').hidden = isRatio() || JSON.stringify(S.items.map(x => [x.id, +x.g])) !== JSON.stringify(SAMPLE.map(x => [x.id, x.g]));
    $('dock').innerHTML = `<b>${fmt(t.kcal)} / ${fmt(en.mer)} kcal</b><div class="g-bar"><i style="width:${Math.min(100, pct)}%;background:${r.warns.length || pct > 110 ? 'var(--pn-status-over)' : pct < 90 ? 'var(--pn-status-under)' : 'var(--pn-status-optimal)'}"></i></div><b>${fmt(pct)}%</b>`;
    $('energyLine').innerHTML = `ต้องการพลังงานประมาณ <b>${fmt(en.mer)} kcal/วัน</b><br><span class="small">${esc(how)}${en.rerBw !== r.a.bw ? ' (RER คิดจากน้ำหนักเป้าหมาย ' + fmt(en.rerBw) + ' กก.)' : ''}</span>`
      + en.notes.map(n => `<br><span class="small">${esc(n)}</span>`).join('');
  }

  function renderWarnings(r) {
    const cat = r.a.species === 'cat';
    let h = r.warns.map(w => `<div class="alert"><b>อันตราย: ${esc(w.foods.join(', '))}</b>
      <p>${w.appliesTo ? (w.info && w.info.name_th ? esc(w.info.name_th) + ' เป็นพิษต่อ' + (cat ? 'แมว' : 'สุนัข') + ' ไม่ควรให้' : 'ไม่ควรให้')
        : 'แหล่งข้อมูลที่ใช้ระบุความเป็นพิษไว้ในสุนัข ยังไม่มีปริมาณสำหรับแมว ควรหลีกเลี่ยง'}</p>
      ${w.doseText ? `<p>${esc(w.doseText)}</p>` : ''}${TOXNOTE[w.id] ? `<p class="small">${esc(TOXNOTE[w.id])}</p>` : ''}</div>`).join('');
    const vitANote = cat && r.its.some(it => it.food.n && (it.food.n.bcar_ug || 0) > 0);
    if (vitANote) h += '<div class="info">แมวเปลี่ยนเบตาแคโรทีนในผักเป็นวิตามินเอไม่ได้ แอปจึงนับเฉพาะเรตินอลจากเนื้อสัตว์และไข่</div>';
    if (cat) h += '<div class="info">ข้อมูลวัตถุดิบชุดนี้ไม่มีค่าทอรีน แมวต้องได้ทอรีนเพียงพอ ควรปรึกษาสัตวแพทย์เรื่องการเสริม</div>';
    if (!r.prof.stages.length) h += `<div class="info">${esc(STD[S.standard])} ในไฟล์อ้างอิงไม่มีค่าสำหรับช่วงวัยนี้ ลองเลือกมาตรฐานอื่น</div>`;
    $('warn').innerHTML = h;
  }

  function stageText(r) {
    const st = r.prof.stages; if (!st.length) return '';
    const m = { adult_mer95: 'สุนัขโต กินพลังงานต่ำ (95 kcal/กก.^0.75)', adult_mer110: 'สุนัขโต (110 kcal/กก.^0.75)', adult_mer75: 'แมวโต กินพลังงานต่ำ (75 kcal/กก.^0.67)',
      adult_mer100: 'แมวโต (100 kcal/กก.^0.67)', early_growth_reproduction: 'ลูกสุนัขต่ำกว่า 14 สัปดาห์ หรือแม่ตั้งท้องและให้นม', late_growth: 'ลูกสุนัข 14 สัปดาห์ขึ้นไป',
      late_growth_adult_bw_le15kg: 'โตเต็มที่ไม่เกิน 15 กก.', late_growth_adult_bw_gt15kg: 'โตเต็มที่เกิน 15 กก.', growth_reproduction: 'ช่วงโตและสืบพันธุ์',
      growth: 'ลูกแมว', reproduction: 'แม่ตั้งท้องและให้นม', adult_maintenance: 'โตเต็มวัย', growth_large_breed: 'พันธุ์ใหญ่ (โตเต็มที่ 32 กก. ขึ้นไป)',
      adult_maintenance_RA: 'โตเต็มวัย ค่าแนะนำ (RA)', growth_4_14wk_RA: 'ลูกสุนัข 4–14 สัปดาห์ ค่าแนะนำ (RA)' };
    return 'ใช้ค่าของ ' + STD[S.standard] + ': ' + st.map(s => m[s] || s).join(' + ');
  }

  function renderTable(r) {
    $('modeNote').textContent = (S.mode === 'daily'
      ? 'เทียบปริมาณที่ได้จากสูตรกับปริมาณที่ต้องการทั้งวัน ถ้าสูตรให้พลังงานไม่ครบ สารอาหารจะดูขาดตามไปด้วย'
      : 'เทียบความเข้มข้นต่อ 1000 kcal กับค่ามาตรฐาน ดูว่าสูตรสมดุลไหม ถ้าป้อนจนพลังงานครบ') + ' · ' + stageText(r);
    const counts = { low: 0, near: 0, ok: 0, over: 0 };
    r.rows.forEach(x => { if (x.status === 'ok_partial') counts.ok++; else if (counts[x.status] != null) counts[x.status]++; });
    let cap = '';
    if (r.t.caP != null || r.cap) {
      const c = r.t.caP, rg = r.cap;
      let st = '';
      const lowP = '<span class="st s-near">ฟอสฟอรัสมากกว่าแคลเซียม (AAFCO กำหนดขั้นต่ำ 1 : 1)</span>';
      if (c != null && rg) st = (rg.max != null && c > rg.max) ? '<span class="st s-over">สูงเกิน</span>' : (rg.min != null && c < rg.min) ? '<span class="st s-low">ต่ำกว่าขั้นต่ำ</span>' : (c < 1 ? lowP : '<span class="st s-ok">อยู่ในช่วง</span>');
      else if (c != null && c < 1) st = lowP;
      cap = `<div class="cap"><span>สัดส่วนแคลเซียมต่อฟอสฟอรัส <b>${c == null ? '–' : fmt(c) + ' : 1'}</b></span>
        <span class="small">${rg ? (rg.min != null ? 'ช่วงที่ยอมรับ ' + rg.min + '–' + rg.max + ' : 1' : 'ไม่เกิน ' + rg.max + ' : 1') + (VER[rg.verified] ? ' (' + VER[rg.verified] + ')' : '') : 'มาตรฐานนี้ไม่ระบุช่วง'}</span>${st}</div>`;
    }
    $('summary').innerHTML = (r.its.length ? `<div class="counts"><div class="low"><b>${counts.low}</b>ขาด</div><div class="near"><b>${counts.near}</b>เกือบพอ</div><div class="ok"><b>${counts.ok}</b>พอ</div><div class="over"><b>${counts.over}</b>เกิน</div></div><div class="stripe" aria-hidden="true">${['low', 'near', 'ok', 'ok_partial', 'over', 'nodata'].flatMap(k => r.rows.filter(x => x.status === k)).map(x => `<i class="s-${x.status}" title="${esc(x.label)}"></i>`).join('')}</div>` : '') + cap;
    if (!r.its.length) { $('table').innerHTML = '<p class="empty">เพิ่มวัตถุดิบเพื่อดูผล</p>'; return; }
    const head = `<thead><tr><th>สารอาหาร</th><th class="num">ได้</th><th class="num">ต้องการ</th><th>เทียบเป้า</th></tr></thead>`;
    let h = '';
    Object.keys(NGROUP).forEach(g => {
      const rows = r.rows.filter(x => x.group === g); if (!rows.length) return;
      h += `<div class="g"><h3>${NGROUP[g]}</h3><table>${head}<tbody>` + rows.map(x => {
        const u = UNIT[x.unit] || x.unit, ge = x.missing.length && x.have != null ? '≥ ' : '';
        const have = x.have == null ? 'ไม่มีข้อมูล' : ge + fmt(x.have) + ' ' + u;
        const need = x.need != null ? fmt(x.need) + ' ' + u : (x.req && x.req.max != null ? 'ไม่ระบุขั้นต่ำ' : '–');
        const flags = [];
        if (x.req && x.req.max != null) flags.push('สูงสุด ' + fmt(x.req.max) + ' ' + u + '/1000 kcal (' + (MAXT[x.req.maxType] || x.req.maxType || '') + ')');
        if (x.req && VER[x.req.verified]) flags.push(VER[x.req.verified]);
        if (x.missing.length && x.have != null) flags.push(x.missing.length + ' วัตถุดิบไม่มีค่านี้ ค่าจริงอาจสูงกว่า');
        const pct = x.pct == null ? '' : fmt(x.pct) + '%';
        const w = x.pct == null ? 0 : Math.min(150, x.pct) / 1.5; // the bar runs to 150%, the target line sits at 100%
        const dg = x.req && VER[x.req.verified] ? ' †' : '';
        return `<tr><td class="nm">${esc(x.label)}${dg}${flags.map(f => `<span class="flag">${esc(f)}</span>`).join('')}</td>
          <td class="num" data-l="ได้">${have}</td><td class="num" data-l="ต้องการ">${need}</td>
          <td class="bcell"><span class="st s-${x.status}">${STATUS[x.status]}${pct ? ' ' + pct : ''}</span>${x.pct != null ? `<div class="bar"><i class="s-${x.status}" style="width:${w}%"></i></div>` : ''}</td></tr>`;
      }).join('') + '</tbody></table></div>';
    });
    $('table').innerHTML = h;
  }

  function renderSources() {
    $('srcList').innerHTML = D.foods.filter(f => f.source !== 'none').map(f => {
      const own = f.source === 'formula' || f.source === 'estimate';
      const ref = own ? esc(f.note) + (f.url ? ` · <a href="${esc(f.url)}">แหล่งข้อมูล</a>` : '')
        : [f.fdcId ? `<a href="${esc(f.url)}">FDC ${esc(f.fdcId)}</a>` : '', f.ndb ? 'NDB ' + esc(f.ndb) : '',
           f.mext ? `<a href="${esc(f.url)}">MEXT ${esc(f.mext)}</a>` : ''].filter(Boolean).join(' · ');
      return `<div class="src"><b>${esc(f.name_th)}</b> <span class="badge">${esc(SRC[f.source])}</span><br><span class="small">${esc(f.name_en || '')}${f.name_en ? ' · ' : ''}${ref}${f.note && !own ? ' · ' + esc(f.note) : ''}</span></div>`;
    }).join('');
  }

  function update(itemsChanged) {
    applyRatio();
    save();
    if (itemsChanged) renderItems(); else if (isRatio()) refreshItemSubs();
    renderPortion();
    const r = compute();
    renderEnergy(r); renderWarnings(r); renderTable(r);
  }

  // ---------- my foods ----------
  function renderMineForm() {
    $('mineForm').innerHTML = MINE_FIELDS.map(f => `<label>${f[1]}<input id="m-${f[0]}" ${f[2] === 'num' ? 'type="number" inputmode="decimal" step="any" min="0"' : 'type="text"'}></label>`).join('');
    $('mineJson').value = JSON.stringify(mine.map(m => ({ name: m.name_th, n: m.n })));
  }
  function mineFrom(name, n) {
    return { id: 'mine_' + Math.random().toString(36).slice(2, 9), group: 'mine', name_th: name, name_en: null, source: 'mine', note: null, toxic: null, n };
  }
  function saveMine() {
    const v = {}; MINE_FIELDS.forEach(f => { v[f[0]] = f[2] === 'num' ? num($('m-' + f[0]).value) : $('m-' + f[0]).value.trim(); });
    if (!v.name) { $('mineMsg').textContent = 'ใส่ชื่อวัตถุดิบก่อน'; return; }
    if (v.protein == null && v.fat == null && v.kcal_me == null) { $('mineMsg').textContent = 'ใส่พลังงาน หรือโปรตีนกับไขมันอย่างน้อยหนึ่งค่า'; return; }
    const g2 = x => x == null ? null : x / 1000;
    const keys = C.NUTRIENTS.map(n => n[0]); const n = {}; keys.forEach(k => n[k] = null);
    Object.assign(n, { kcal_me: v.kcal_me, protein: v.protein, fat: v.fat, carb: v.carb, fiber: v.fiber, calcium: g2(v.calcium_mg), phosphorus: g2(v.phosphorus_mg),
      sodium: g2(v.sodium_mg), potassium: g2(v.potassium_mg), magnesium: g2(v.magnesium_mg), iron: v.iron, zinc: v.zinc, copper: v.copper, selenium: v.selenium,
      vit_a_iu: v.vit_a_iu, vit_d: v.vit_d, vit_e_iu: v.vit_e_iu, taurine: v.taurine });
    mine.push(mineFrom(v.name, n)); ls.set(LSM, mine);
    MINE_FIELDS.forEach(f => { $('m-' + f[0]).value = ''; });
    $('mineMsg').textContent = 'บันทึก "' + v.name + '" แล้ว อยู่ในกลุ่ม "ของฉัน"';
    S.group = 'mine'; renderPicker(); $('mineJson').value = JSON.stringify(mine.map(m => ({ name: m.name_th, n: m.n })));
  }

  // ---------- persistence ----------
  function save() { ls.set(LS, S); }
  window.claude?.hot?.snapshot?.(() => ({ S, mine }));

  function summaryText() {
    const r = last || compute();
    const lines = [`${r.a.species === 'dog' ? 'สุนัข' : 'แมว'} ${r.a.bw} กก. · ${C.STATES[r.a.species][r.a.state].th}`,
      `ต้องการ ${fmt(r.en.mer)} kcal/วัน · สูตรให้ ${fmt(r.t.kcal)} kcal (${fmt(r.t.kcal / r.en.mer * 100)}%)`,
      'วัตถุดิบ: ' + r.its.map((it, i) => it.food.name_th + ' ' + fmt(it.g) + ' ก.' + (isRatio() ? ' (' + fmt(+S.items[i].p || 0) + ' ส่วน)' : '')).join(', '),
      ...(isRatio() && ratioRes ? ['แบ่งให้วันละ ' + (S.meals || 1) + ' มื้อ มื้อละ ' + fmt(ratioRes.totalGrams / (S.meals || 1)) + ' ก.'] : []),
      stageText(r) + (S.mode === 'daily' ? ' · เทียบต่อวัน' : ' · เทียบต่อ 1000 kcal')];
    r.rows.forEach(x => { if (x.have != null || x.req) lines.push(`${x.label}: ${x.have == null ? 'ไม่มีข้อมูล' : fmt(x.have)} / ${x.need == null ? '–' : fmt(x.need)} ${UNIT[x.unit] || x.unit} ${STATUS[x.status]}${x.pct != null ? ' ' + fmt(x.pct) + '%' : ''}`); });
    if (r.t.caP != null) lines.push('Ca:P = ' + fmt(r.t.caP) + ' : 1');
    r.warns.forEach(w => lines.push('อันตราย: ' + w.foods.join(', ')));
    return lines.join('\n');
  }

  function start(saved) {
    const st = (saved && saved.S) || ls.get(LS);
    S = Object.assign({}, DEFAULT, st || { items: sample() });
    const AL = D.aliases || {}; // ids renamed in v1.1 keep saved recipes working
    S.items = (S.items || []).map(it => AL[it.id] ? Object.assign({}, it, { id: AL[it.id] }) : it);
    mine = (saved && saved.mine) || ls.get(LSM) || [];
    renderMineForm(); syncPetForm(); renderPicker(); renderSources(); update(true);

    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { S.species = b.dataset.sp; S.factor = null; if (S.species === 'cat' && S.bw > 8) S.bw = 4; syncPetForm(); update(false); });
    document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; syncPetForm(); update(false); });
    $('state').onchange = e => { S.state = e.target.value; S.factor = null; showOpts(); update(false); };
    $('method').onchange = e => { S.method = e.target.value; showOpts(); update(false); };
    $('standard').onchange = e => { S.standard = e.target.value; showOpts(); update(false); };
    $('catOverweight').onchange = e => { S.catOverweight = e.target.checked; update(false); };
    [['bw', 'bw'], ['ageMonths', 'ageMonths'], ['adultBw', 'adultBw'], ['targetBw', 'targetBw'], ['factor', 'factor'], ['customKcal', 'customKcal']].forEach(([id, k]) => {
      $(id).oninput = e => { S[k] = num(e.target.value); if (id === 'ageMonths') showOpts(); update(false); };
    });
    $('items').oninput = e => {
      const row = e.target.closest('.it'); if (!row || e.target.tagName !== 'INPUT') return;
      S.items[+row.dataset.i][isRatio() ? 'p' : 'g'] = Math.max(0, num(e.target.value) || 0); update(false);
      if (!isRatio()) refreshItemSubs();
    };
    $('items').onclick = e => {
      const row = e.target.closest('.it'); if (!row) return; const i = +row.dataset.i;
      if (e.target.closest('.it-x')) { S.items.splice(i, 1); update(true); return; }
      const d = e.target.closest('[data-d]'); if (d) { const k = isRatio() ? 'p' : 'g'; S.items[i][k] = Math.max(0, Math.round(((+S.items[i][k] || 0) + (+d.dataset.d)) * 100) / 100); update(true); }
    };
    document.querySelectorAll('[data-input]').forEach(b => b.onclick = () => {
      if (S.input === b.dataset.input) return;
      if (b.dataset.input === 'ratio') { // start the ratio from the current grams, smallest main item = 1 part
        const gs = S.items.map(it => +it.g || 0).filter(g => g > 0), big = gs.filter(g => g >= 10);
        const base = big.length ? Math.min(...big) : gs.length ? Math.min(...gs) : 1;
        S.items.forEach(it => { if (it.p == null || !(it.p > 0)) it.p = Math.round((+it.g || 0) / base * 100) / 100; });
      }
      S.input = b.dataset.input; syncPetForm(); update(true);
    });
    $('portion').onchange = e => { if (e.target.id === 'meals') { S.meals = +e.target.value; save(); renderPortion(); } };
    $('groups').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; S.group = b.dataset.g; save(); renderPicker(); };
    $('search').oninput = e => { S.q = e.target.value; renderPicker(); };
    $('pick').onclick = e => { const b = e.target.closest('[data-add]'); if (b) addFood(b.dataset.add); };
    $('btnExample').onclick = () => { S.items = sample(); update(true); };
    $('btnClear').onclick = () => { S.items = []; update(true); };
    $('btnScale').onclick = () => {
      const r = last || compute(); const sc = C.scaleToEnergy(r.its, r.en.mer); if (!sc) return;
      S.items = sc.map(it => ({ id: it.food.id, g: it.g })); update(true);
    };
    $('chkFull').onchange = e => $('table').classList.toggle('full', e.target.checked);
    if (window.IntersectionObserver) { // the floating bar shows only while editing the recipe, never over the hero or the results
      const seen = {}, watch = new IntersectionObserver(es => { es.forEach(e => { seen[e.target.id || 'sum'] = e.isIntersecting; }); $('dock').classList.toggle('off', !(seen.work && !seen.gauge && !seen.sum)); });
      [$('gauge'), $('work'), document.querySelector('.sum')].forEach(e => watch.observe(e));
    }
    if (window.ResizeObserver) { let was = $('scene').clientWidth < 520; const size = new ResizeObserver(() => { const now = $('scene').clientWidth < 520; if (now !== was) { was = now; drawScene(last); } }); size.observe($('scene')); }
    $('petName').oninput = e => { S.name = e.target.value; save(); };
    $('coats').onclick = e => { const b = e.target.closest('[data-coat]'); if (!b) return; S.coat = Object.assign({}, S.coat, { [S.species]: b.dataset.coat }); save(); renderCoats(); drawScene(last); $('coats').querySelector('[aria-checked=true]').focus(); };
    const over = (el, sel) => { el.onpointerover = e => { const t = e.target.closest(sel); hot(t ? t.dataset.i : null); }; el.onpointerleave = e => { if (e.pointerType === 'mouse') hot(null); }; };
    over($('scene'), '[data-i]'); over($('items'), '.it');
    $('items').addEventListener('focusin', e => { const t = e.target.closest('.it'); if (t) hot(t.dataset.i); }); $('items').addEventListener('focusout', () => hot(null));
    $('btnCard').onclick = makeCard; $('cardClose').onclick = () => $('card').close(); $('card').onclick = e => { if (e.target === $('card')) $('card').close(); };
    $('btnMineSave').onclick = saveMine;
    $('btnMineCopy').onclick = () => { navigator.clipboard?.writeText($('mineJson').value).then(() => $('mineIo').textContent = 'คัดลอกแล้ว', () => { $('mineJson').select(); $('mineIo').textContent = 'คัดลอกไม่ได้ ให้กดค้างที่ข้อความแล้วคัดลอกเอง'; }); };
    $('btnMineImport').onclick = () => {
      try {
        const arr = JSON.parse($('mineJson').value); if (!Array.isArray(arr)) throw 0;
        let n = 0; arr.forEach(x => { if (x && typeof x.name === 'string' && x.n && typeof x.n === 'object') { mine.push(mineFrom(x.name.slice(0, 80), x.n)); n++; } });
        ls.set(LSM, mine); renderPicker(); $('mineIo').textContent = 'นำเข้า ' + n + ' รายการ';
      } catch (e) { $('mineIo').textContent = 'ข้อความไม่ถูกต้อง'; }
    };
    $('btnCopy').onclick = () => { navigator.clipboard?.writeText(summaryText()).then(() => $('copyMsg').textContent = 'คัดลอกแล้ว', () => $('copyMsg').textContent = 'คัดลอกไม่ได้ในหน้านี้'); };
    addEventListener('claude:export', e => e.detail?.setRows?.('#table', (last ? last.rows : []).map(x => ({ 'สารอาหาร': x.label, 'ได้': x.have == null ? 'ไม่มีข้อมูล' : fmt(x.have), 'ต้องการ': x.need == null ? '' : fmt(x.need), 'หน่วย': x.unit, 'สถานะ': STATUS[x.status], '%': x.pct == null ? '' : fmt(x.pct) }))));
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
}

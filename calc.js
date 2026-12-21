/* Pet nutrition calculator: pure calculation logic (no DOM).
   Works in the browser (window.PNCalc) and in Node (module.exports) for tests. */
(function (root) {
  'use strict';

  // Display order, Thai label, unit, group. Units match requirements.csv.
  var NUTRIENTS = [
    ['protein', 'โปรตีน', 'g', 'main'],
    ['fat', 'ไขมัน', 'g', 'main'],
    ['linoleic', 'กรดไลโนเลอิก (โอเมกา 6)', 'g', 'main'],
    ['alpha_linolenic', 'กรดแอลฟาไลโนเลนิก (โอเมกา 3)', 'g', 'main'],
    ['arachidonic', 'กรดอะราคิโดนิก', 'mg', 'main'],
    ['epa_dha', 'EPA + DHA', 'g', 'main'],
    ['calcium', 'แคลเซียม', 'g', 'min'],
    ['phosphorus', 'ฟอสฟอรัส', 'g', 'min'],
    ['potassium', 'โพแทสเซียม', 'g', 'min'],
    ['sodium', 'โซเดียม', 'g', 'min'],
    ['chloride', 'คลอไรด์', 'g', 'min'],
    ['magnesium', 'แมกนีเซียม', 'g', 'min'],
    ['iron', 'เหล็ก', 'mg', 'min'],
    ['copper', 'ทองแดง', 'mg', 'min'],
    ['manganese', 'แมงกานีส', 'mg', 'min'],
    ['zinc', 'สังกะสี', 'mg', 'min'],
    ['iodine', 'ไอโอดีน', 'mg', 'min'],
    ['selenium', 'ซีลีเนียม', 'ug', 'min'],
    ['vit_a', 'วิตามินเอ', 'IU', 'vit'],
    ['vit_d', 'วิตามินดี', 'IU', 'vit'],
    ['vit_e', 'วิตามินอี', 'IU', 'vit'],
    ['vit_k', 'วิตามินเค', 'ug', 'vit'],
    ['thiamine', 'วิตามินบี 1 (ไทอามีน)', 'mg', 'vit'],
    ['riboflavin', 'วิตามินบี 2 (ไรโบฟลาวิน)', 'mg', 'vit'],
    ['niacin', 'วิตามินบี 3 (ไนอะซิน)', 'mg', 'vit'],
    ['pantothenic', 'วิตามินบี 5 (กรดแพนโทเทนิก)', 'mg', 'vit'],
    ['vit_b6', 'วิตามินบี 6', 'mg', 'vit'],
    ['folic_acid', 'โฟเลต', 'ug', 'vit'],
    ['vit_b12', 'วิตามินบี 12', 'ug', 'vit'],
    ['biotin', 'ไบโอติน', 'ug', 'vit'],
    ['choline', 'โคลีน', 'mg', 'vit'],
    ['arginine', 'อาร์จินีน', 'g', 'aa'],
    ['histidine', 'ฮิสทิดีน', 'g', 'aa'],
    ['isoleucine', 'ไอโซลิวซีน', 'g', 'aa'],
    ['leucine', 'ลิวซีน', 'g', 'aa'],
    ['lysine', 'ไลซีน', 'g', 'aa'],
    ['methionine', 'เมไทโอนีน', 'g', 'aa'],
    ['met_cys', 'เมไทโอนีน + ซิสทีน', 'g', 'aa'],
    ['phenylalanine', 'ฟีนิลอะลานีน', 'g', 'aa'],
    ['phe_tyr', 'ฟีนิลอะลานีน + ไทโรซีน', 'g', 'aa'],
    ['threonine', 'ทรีโอนีน', 'g', 'aa'],
    ['tryptophan', 'ทริปโตเฟน', 'g', 'aa'],
    ['valine', 'วาลีน', 'g', 'aa'],
    ['taurine', 'ทอรีน', 'g', 'aa']
  ];

  var VIT_E_IU_PER_MG = 1.49;     // natural RRR-alpha-tocopherol
  var IU_PER_UG_RETINOL = 1 / 0.3; // 1 IU vitamin A = 0.3 ug retinol

  function round(x, d) { var m = Math.pow(10, d || 0); return Math.round(x * m) / m; }

  // ---------- Energy ----------
  function rer(bw) { return 70 * Math.pow(bw, 0.75); }

  // Default MER factors (energy.json: AAHA 2021 / Merck / PNA). [default, low, high]
  var STATES = {
    dog: {
      adult_neutered: { th: 'โตเต็มวัย ทำหมันแล้ว', f: [1.6, 1.4, 1.6] },
      adult_intact: { th: 'โตเต็มวัย ยังไม่ทำหมัน', f: [1.8, 1.6, 1.8] },
      inactive: { th: 'โตเต็มวัย เคลื่อนไหวน้อย หรืออ้วนง่าย', f: [1.2, 1.0, 1.4] },
      weight_loss: { th: 'ลดน้ำหนัก (คิดจากน้ำหนักเป้าหมาย)', f: [1.0, 1.0, 1.0] },
      growth: { th: 'ลูกสุนัขกำลังโต', f: null },
      gestation: { th: 'ตั้งท้อง (ช่วง 21 วันสุดท้าย)', f: [3.0, 1.6, 3.0] },
      lactation: { th: 'ให้นมลูก', f: [4.0, 2.0, 6.0] }
    },
    cat: {
      adult_neutered: { th: 'โตเต็มวัย ทำหมันแล้ว', f: [1.2, 1.2, 1.4] },
      adult_intact: { th: 'โตเต็มวัย ยังไม่ทำหมัน', f: [1.4, 1.4, 1.6] },
      inactive: { th: 'โตเต็มวัย เคลื่อนไหวน้อย หรืออ้วนง่าย', f: [1.0, 1.0, 1.0] },
      weight_loss: { th: 'ลดน้ำหนัก (คิดจากน้ำหนักเป้าหมาย)', f: [0.8, 0.8, 1.0] },
      growth: { th: 'ลูกแมวกำลังโต', f: [2.5, 2.0, 3.0] },
      gestation: { th: 'ตั้งท้อง', f: [2.0, 1.6, 3.0] },
      lactation: { th: 'ให้นมลูก', f: [3.0, 2.0, 6.0] }
    }
  };

  function defaultFactor(a) {
    var s = STATES[a.species][a.state];
    if (a.species === 'dog' && a.state === 'growth') return (a.ageMonths != null && a.ageMonths < 4) ? 3.0 : 2.0;
    return s.f[0];
  }
  function factorRange(a) {
    var s = STATES[a.species][a.state];
    if (a.species === 'dog' && a.state === 'growth') return (a.ageMonths != null && a.ageMonths < 4) ? [3.0, 3.0] : [2.0, 3.0];
    return [s.f[1], s.f[2]];
  }

  // a = {species, bw, state, ageMonths, adultBw, targetBw, method, factor, customKcal, catOverweight}
  function energy(a) {
    var out = { notes: [] };
    var bwForRer = (a.state === 'weight_loss' && a.targetBw > 0) ? a.targetBw : a.bw;
    out.rer = rer(bwForRer);
    out.rerBw = bwForRer;
    var method = a.method || 'factor';
    if (method === 'custom' && a.customKcal > 0) {
      out.mer = a.customKcal; out.method = 'custom';
    } else if (method === 'nrc') {
      var m = nrcEnergy(a);
      if (m.mer) { out.mer = m.mer; out.method = 'nrc'; out.formula = m.formula; if (m.note) out.notes.push(m.note); }
      else { out.notes.push(m.note); method = 'factor'; }
    }
    if (!out.mer) {
      var f = (a.factor > 0) ? a.factor : defaultFactor(a);
      out.factor = f; out.mer = out.rer * f; out.method = 'factor';
    }
    out.density = a.species === 'dog' ? out.mer / Math.pow(a.bw, 0.75) : out.mer / Math.pow(a.bw, 0.67);
    return out;
  }

  function nrcEnergy(a) {
    var bw = a.bw, p;
    if (a.species === 'dog') {
      if (a.state === 'growth') {
        if (!(a.adultBw > 0)) return { note: 'สูตร NRC สำหรับลูกสุนัขต้องใส่น้ำหนักตอนโตเต็มที่ จึงใช้วิธีตัวคูณแทน' };
        p = bw / a.adultBw;
        return { mer: 130 * Math.pow(bw, 0.75) * 3.2 * (Math.exp(-0.87 * p) - 0.1), formula: '130 × BW^0.75 × 3.2 × (e^(−0.87p) − 0.1)' };
      }
      if (/^adult|inactive/.test(a.state)) return { mer: 95 * Math.pow(bw, 0.75), formula: '95 × BW^0.75', note: 'ค่าสัมประสิทธิ์ 95 มาจากแหล่งรอง ยังไม่ได้เทียบกับตาราง NRC ฉบับเต็ม' };
      return { note: 'ไม่มีสูตร NRC ที่ตรวจแล้วสำหรับช่วงนี้ จึงใช้วิธีตัวคูณแทน' };
    }
    if (a.state === 'growth') {
      if (!(a.adultBw > 0)) return { note: 'สูตร NRC สำหรับลูกแมวต้องใส่น้ำหนักตอนโตเต็มที่ จึงใช้วิธีตัวคูณแทน' };
      p = bw / a.adultBw;
      return { mer: 100 * Math.pow(bw, 0.67) * 6.7 * (Math.exp(-0.189 * p) - 0.66), formula: '100 × BW^0.67 × 6.7 × (e^(−0.189p) − 0.66)' };
    }
    if (/^adult|inactive/.test(a.state)) {
      if (a.catOverweight) return { mer: 130 * Math.pow(bw, 0.4), formula: '130 × BW^0.4 (แมวท้วม BCS > 5/9)' };
      return { mer: 100 * Math.pow(bw, 0.67), formula: '100 × BW^0.67 (แมวผอมเพรียว BCS ≤ 5/9)' };
    }
    return { note: 'ไม่มีสูตร NRC ที่ตรวจแล้วสำหรับช่วงนี้ จึงใช้วิธีตัวคูณแทน' };
  }

  // ---------- Foods ----------
  // ME per 100 g by modified Atwater (3.5 / 8.5 / 3.5), NFE = carbohydrate by difference − total dietary fibre.
  function foodKcal(food) {
    if (!food.n) return null;
    var n = food.n;
    if (n.kcal_me != null) return n.kcal_me;
    var nfe = Math.max(0, (n.carb || 0) - (n.fiber || 0));
    return 3.5 * (n.protein || 0) + 8.5 * (n.fat || 0) + 3.5 * nfe;
  }

  function foodValue(food, key, species) {
    var n = food.n;
    if (!n) return null;
    function sum2(a, b) { return (n[a] == null || n[b] == null) ? null : n[a] + n[b]; }
    switch (key) {
      case 'vit_a':
        if (n.vit_a_iu != null) return n.vit_a_iu; // custom food entered in IU
        if (species === 'cat') return n.retinol_ug == null ? null : n.retinol_ug * IU_PER_UG_RETINOL;
        return n.vit_a_iu_usda == null ? null : n.vit_a_iu_usda;
      case 'vit_e':
        if (n.vit_e_iu != null) return n.vit_e_iu;
        return n.vit_e_mg == null ? null : n.vit_e_mg * VIT_E_IU_PER_MG;
      case 'folic_acid': return n.folate == null ? null : n.folate;
      case 'met_cys': return sum2('methionine', 'cystine');
      case 'phe_tyr': return sum2('phenylalanine', 'tyrosine');
      default: return n[key] == null ? null : n[key];
    }
  }

  // items = [{food, g}]
  function totals(items, species) {
    var t = { kcal: 0, grams: 0, byFood: [], nut: {} };
    items.forEach(function (it) {
      var k = foodKcal(it.food);
      var kc = k == null ? 0 : k * it.g / 100;
      t.kcal += kc; t.grams += it.g;
      t.byFood.push({ id: it.food.id, g: it.g, kcal: kc });
    });
    NUTRIENTS.forEach(function (nu) {
      var key = nu[0], sum = 0, have = 0, missing = [];
      items.forEach(function (it) {
        if (!it.food.n || !(it.g > 0)) return; // warning-only items carry no nutrients
        var v = foodValue(it.food, key, species);
        if (v == null) missing.push(it.food.id); else { sum += v * it.g / 100; have++; }
      });
      t.nut[key] = { total: have ? sum : null, missing: missing };
    });
    var ca = t.nut.calcium.total, p = t.nut.phosphorus.total;
    t.caP = (ca != null && p > 0) ? ca / p : null;
    return t;
  }

  // ---------- Requirements ----------
  var VARIANT = { // which row variant fits home-cooked (moist) food
    selenium: ['selenium_wet', 'selenium'],
    copper: ['copper', 'copper_canned'],
    taurine: ['taurine_wet', 'taurine']
  };

  function profileStages(standard, a, en) {
    var sp = a.species, st = a.state;
    var growth = st === 'growth', repro = st === 'gestation' || st === 'lactation';
    if (standard === 'FEDIAF2025') {
      if (sp === 'dog') {
        if (repro) return ['early_growth_reproduction'];
        if (growth) {
          var weeks = a.ageMonths != null ? a.ageMonths * 4.345 : null;
          if (weeks != null && weeks < 14) return ['early_growth_reproduction'];
          var sub = (a.adultBw > 15) ? 'late_growth_adult_bw_gt15kg' : 'late_growth_adult_bw_le15kg';
          return ['late_growth', sub];
        }
        return [en.density < 102.5 ? 'adult_mer95' : 'adult_mer110'];
      }
      if (growth) return ['growth_reproduction', 'growth'];
      if (repro) return ['growth_reproduction', 'reproduction'];
      return [en.density < 87.5 ? 'adult_mer75' : 'adult_mer100'];
    }
    if (standard === 'AAFCO2016') {
      if (growth || repro) {
        var s = ['growth_reproduction'];
        if (sp === 'dog' && growth && a.adultBw >= 32) s.push('growth_large_breed');
        return s;
      }
      return ['adult_maintenance'];
    }
    if (standard === 'NRC2006') {
      if (sp === 'dog' && growth) {
        var w = a.ageMonths != null ? a.ageMonths * 4.345 : null;
        return (w != null && w >= 4 && w <= 14) ? ['growth_4_14wk_RA'] : [];
      }
      if (growth || repro) return [];
      return ['adult_maintenance_RA'];
    }
    return [];
  }

  // returns {stages, rows: {nutrientKey: {min,max,maxType,note,verified,stage,variant,unit}}}
  function profile(req, standard, a, en) {
    var stages = profileStages(standard, a, en), rows = {};
    stages.forEach(function (stage) { // later stages override earlier ones
      var raw = {};
      req.forEach(function (r) {
        if (r[0] === standard && r[1] === a.species && r[2] === stage && (r[5] != null || r[6] != null)) raw[r[3]] = r;
      });
      Object.keys(VARIANT).forEach(function (base) {
        var pick = VARIANT[base].filter(function (v) { return raw[v]; })[0];
        var chosen = pick ? Object.assign([], raw[pick], { variant: pick }) : null;
        VARIANT[base].forEach(function (v) { delete raw[v]; });
        if (chosen) raw[base] = chosen;
      });
      Object.keys(raw).forEach(function (key) {
        var r = raw[key];
        rows[key] = { min: r[5], max: r[6], maxType: r[7], note: r[8], verified: r[9], stage: stage, variant: r.variant || r[3], unit: r[4] };
      });
    });
    return { stages: stages, rows: rows };
  }

  // ---------- Comparison ----------
  // mode 'daily': recipe total vs min × MER/1000; mode 'density': recipe per 1000 kcal vs min.
  function compare(t, prof, en, mode) {
    var scale = en.mer / 1000;
    var out = [];
    NUTRIENTS.forEach(function (nu) {
      var key = nu[0], r = prof.rows[key], x = t.nut[key];
      var row = { key: key, label: nu[1], unit: nu[2], group: nu[3], total: x.total, missing: x.missing, req: r || null };
      row.per1000 = (x.total != null && t.kcal > 0) ? x.total / t.kcal * 1000 : null;
      if (r && r.min != null) row.need = mode === 'density' ? r.min : r.min * scale;
      if (r && r.max != null) row.maxAmt = mode === 'density' ? r.max : r.max * scale;
      var have = mode === 'density' ? row.per1000 : row.total;
      row.have = have;
      row.pct = (have != null && row.need > 0) ? have / row.need * 100 : null;
      row.overMax = !!(r && r.max != null && row.per1000 != null && row.per1000 > r.max);
      if (have == null) row.status = r ? 'nodata' : 'noreq';
      else if (row.overMax) row.status = 'over';
      else if (row.pct == null) row.status = 'noreq';
      else if (row.pct >= 100) row.status = x.missing.length ? 'ok_partial' : 'ok';
      else if (row.pct >= 90) row.status = 'near';
      else row.status = 'low';
      out.push(row);
    });
    return out;
  }

  function caPRange(prof) {
    var r = prof.rows.ca_p_ratio;
    return r ? { min: r.min, max: r.max, verified: r.verified } : null;
  }

  // ---------- Toxic foods ----------
  function toxicWarnings(items, a, toxicList) {
    var byId = {}; (toxicList.foods || []).forEach(function (x) { byId[x.id] = x; });
    var seen = {}, out = [];
    items.forEach(function (it) {
      var tid = it.food.toxic; if (!tid) return;
      var info = byId[tid];
      var w = seen[tid] || { id: tid, foods: [], grams: 0, info: info, doseText: null, appliesTo: info ? info.species.indexOf(a.species) >= 0 : true };
      w.foods.push(it.food.name_th); w.grams += it.g; seen[tid] = w;
    });
    Object.keys(seen).forEach(function (tid) {
      var w = seen[tid], gkg = w.grams / a.bw;
      if (tid === 'onion_garlic') w.doseText = 'ปริมาณที่ใส่ ' + round(gkg, 1) + ' กรัมต่อน้ำหนักตัว 1 กก. รายงานว่าหัวหอมเป็นพิษที่ประมาณ ' + (a.species === 'cat' ? '5 กรัม/กก. ในแมว' : '15–30 กรัม/กก. ในสุนัข') + ' กระเทียมแรงกว่าหัวหอม และการปรุงสุกไม่ทำให้หายพิษ';
      if (tid === 'chocolate') {
        var mg = 0;
        items.forEach(function (it) { if (it.food.toxic === 'chocolate' && it.food.n) mg += ((it.food.n.theobromine || 0) + (it.food.n.caffeine || 0)) * it.g / 100; });
        w.doseText = 'ธีโอโบรมีนรวมคาเฟอีนประมาณ ' + round(mg / a.bw, 0) + ' มก./กก. รายงานในสุนัข: อาการน้อยราว 20 มก./กก. รุนแรง 40–50 มก./กก. ชักราว 60 มก./กก.';
      }
      if (tid === 'xylitol') w.doseText = 'ปริมาณที่ใส่ ' + round(gkg, 2) + ' กรัม/กก. รายงานในสุนัข: น้ำตาลในเลือดต่ำตั้งแต่ 0.03 กรัม/กก. ตับวายตั้งแต่ 0.5 กรัม/กก.';
      if (tid === 'grapes_raisins') w.doseText = 'ไม่มีปริมาณที่ปลอดภัย ควรถือว่าทุกปริมาณอันตรายในสุนัข';
      if (tid === 'macadamia') w.doseText = 'ปริมาณที่ใส่ ' + round(gkg, 2) + ' กรัม/กก. รายงานในสุนัขเริ่มมีอาการราว 0.7 กรัม/กก.';
      out.push(w);
    });
    return out;
  }

  // Scale all grams so the recipe energy equals the target.
  function scaleToEnergy(items, targetKcal) {
    var k = 0; items.forEach(function (it) { var c = foodKcal(it.food); if (c) k += c * it.g / 100; });
    if (!(k > 0)) return null;
    var f = targetKcal / k;
    return items.map(function (it) { return { food: it.food, g: Math.round(it.g * f) }; });
  }

  // Ratio mode: items = [{food, p}] where p = parts by weight (e.g. chicken 2 : rice 1 : carrot 1).
  // Returns grams per day (0.1 g) so that the mix gives targetKcal; foods without energy data count as 0 kcal.
  function gramsFromRatio(items, targetKcal) {
    var parts = 0, kcalPerPart = 0;
    items.forEach(function (it) { var p = it.p > 0 ? it.p : 0; parts += p; var c = foodKcal(it.food); if (c) kcalPerPart += c * p / 100; });
    if (!(parts > 0) || !(kcalPerPart > 0) || !(targetKcal > 0)) return null;
    var gPerPart = targetKcal / kcalPerPart; // grams of food per 1 part
    return { gramsPerPart: gPerPart, totalGrams: gPerPart * parts, kcalPer100g: kcalPerPart / parts * 100,
      items: items.map(function (it) { var p = it.p > 0 ? it.p : 0; return { food: it.food, p: p, pct: p / parts * 100, g: Math.round(p * gPerPart * 10) / 10 }; }) };
  }

  var api = { NUTRIENTS: NUTRIENTS, STATES: STATES, rer: rer, energy: energy, defaultFactor: defaultFactor, factorRange: factorRange,
    foodKcal: foodKcal, foodValue: foodValue, totals: totals, profile: profile, profileStages: profileStages, compare: compare,
    caPRange: caPRange, toxicWarnings: toxicWarnings, scaleToEnergy: scaleToEnergy, gramsFromRatio: gramsFromRatio, round: round };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PNCalc = api;
})(typeof window !== 'undefined' ? window : this);

// Node test: compare calc.js with worked_example.json
const path = require('path');
const C = require(path.resolve(process.argv[2], 'calc.js'));
global.window = {}; require(path.resolve(process.argv[2], 'data.js')); const D = global.window.PN_DATA;
const W = require(process.argv[3]);
const byId = Object.fromEntries(D.foods.map(f => [f.id, f]));
const items = [{ food: byId.fdc_168880, g: 100 }, { food: byId.fdc_170393, g: 50 }, { food: byId.fdc_170440, g: 50 }];
const a = { species: 'dog', bw: 10, state: 'adult_neutered', method: 'factor' };
const en = C.energy(a);
const t = C.totals(items, 'dog');
let fails = 0;
function check(name, got, want, tol) { const ok = Math.abs(got - want) <= tol; if (!ok) fails++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name + ': got ' + (+got).toFixed(4) + ' want ' + want); }
check('RER', en.rer, W.dog.rer, 0.1);
check('MER', en.mer, W.dog.mer, 0.1);
check('recipe kcal ME', t.kcal, W.total_kcal_ME_modified_atwater, 0.1);
// v1.2 reads unrounded SR Legacy CSV values; the worked example used values rounded on the FDC web page (rice carb 28.6 vs 28.59)
W.energy_by_food.forEach((e, i) => check('kcal ' + e.food, t.byFood[i].kcal, e.kcal_ME_modified_atwater, 0.1));
check('% of MER', t.kcal / en.mer * 100, W.dog.pct_of_mer_covered, 0.1);
const prof = C.profile(D.req, 'FEDIAF2025', a, en);
console.log('stages', prof.stages, 'density', en.density.toFixed(1));
const rows = C.compare(t, prof, en, 'density');
const R = Object.fromEntries(rows.map(r => [r.key, r]));
W.comparison_vs_FEDIAF_dog_adult_MER110.forEach(c => {
  const r = R[c.nutrient];
  if (c.nutrient === 'selenium') { // app uses the moist-food row (selenium_wet); the worked example used the dry-food row
    check('selenium variant is wet', r.req.variant === 'selenium_wet' ? 1 : 0, 1, 0);
    check('selenium FEDIAF wet min', r.req.min, 57.5, 1e-9);
    check('selenium total', r.total, c.recipe_total, 0.01);
    return;
  }
  check(c.nutrient + ' total', r.total, c.recipe_total, Math.max(0.0015, c.recipe_total * 0.01));
  check(c.nutrient + ' per1000', r.per1000, c.recipe_per_1000kcal, Math.max(0.01, c.recipe_per_1000kcal * 0.01));
  check(c.nutrient + ' FEDIAF min', r.req.min, c.fediaf_adult110_min_per_1000kcal, 1e-9);
  check(c.nutrient + ' pct', r.pct, c.pct_of_min, 1.0);
});
// extra sanity: other profiles resolve
for (const sp of ['dog', 'cat']) for (const st of Object.keys(C.STATES[sp])) for (const std of ['FEDIAF2025', 'AAFCO2016', 'NRC2006']) {
  const aa = { species: sp, bw: sp === 'dog' ? 10 : 4, state: st, ageMonths: 3, adultBw: sp === 'dog' ? 20 : 4.5, targetBw: sp === 'dog' ? 9 : 3.6 };
  const e2 = C.energy(aa); const p2 = C.profile(D.req, std, aa, e2);
  console.log(sp, st, std, 'MER', e2.mer.toFixed(0), 'stages', p2.stages.join('+') || '-', 'nutrients', Object.keys(p2.rows).length, 'Se', p2.rows.selenium ? p2.rows.selenium.variant : '-');
}
// ratio mode: 2:1:1 by weight must give exactly MER and keep the proportions
const rr = C.gramsFromRatio([{ food: byId.fdc_168880, p: 2 }, { food: byId.fdc_170393, p: 1 }, { food: byId.fdc_170440, p: 1 }], en.mer);
check('ratio kcal = MER', C.totals(rr.items, 'dog').kcal, en.mer, 0.5);
check('ratio 2:1 kept', rr.items[0].g / rr.items[1].g, 2, 0.01);
check('ratio no energy -> null', C.gramsFromRatio([{ food: byId.fdc_168880, p: 0 }], en.mer) === null ? 1 : 0, 1, 0);
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);

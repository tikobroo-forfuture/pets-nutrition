const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const errs = [];
const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push('jsdomError: ' + e.message)); vc.on('error', m => errs.push('console.error: ' + m));
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
  .replace(/<link[^>]+fonts[^>]*>/g, '')
  .replace('<link rel="stylesheet" href="style.css">', '')
  .replace(/<script src="(\w+\.js)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole: vc, url: 'https://example.org/' });
const w = dom.window, d = w.document, t = s => d.querySelector(s).textContent.replace(/\s+/g, ' ').trim();
const click = s => d.querySelector(s).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
setTimeout(() => {
  click('#btnExample');
  console.log('gauge:', t('#gauge'));
  console.log('energy:', t('#energyLine'));
  console.log('counts:', t('#summary').slice(0, 200));
  console.log('first rows:', [...d.querySelectorAll('#table tr')].slice(1, 5).map(r => r.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
  click('[data-mode="density"]');
  const s = d.querySelector('#search'); s.value = 'ช็อก'; s.dispatchEvent(new w.Event('input', { bubbles: true }));
  click('[data-add="sr_19904"]');
  console.log('warn dog:', t('#warn'));
  click('[data-sp="cat"]');
  console.log('cat gauge:', t('#gauge'));
  console.log('cat warn:', t('#warn').slice(0, 500));
  click('#btnScale');
  console.log('scaled:', t('#gauge'), '| items:', [...d.querySelectorAll('.it')].map(x => x.querySelector('input').value).join(','));
  const st = d.querySelector('#state'); st.value = 'growth'; st.dispatchEvent(new w.Event('change', { bubbles: true }));
  const sd = d.querySelector('#standard'); sd.value = 'NRC2006'; sd.dispatchEvent(new w.Event('change', { bubbles: true }));
  console.log('kitten NRC:', t('#warn').slice(-140), '| age field hidden:', d.querySelector('#f-age').hidden);
  // grams input
  const gi = d.querySelector('.it input'); gi.value = '200'; gi.dispatchEvent(new w.Event('input', { bubbles: true }));
  console.log('after gram edit:', t('.it .kc'), '|', t('#gauge'));
  console.log('localStorage saved:', !!w.localStorage.getItem('pn-calc-state-v1'));
  console.log('sources:', d.querySelectorAll('#srcList .src').length);
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS');
}, 50);

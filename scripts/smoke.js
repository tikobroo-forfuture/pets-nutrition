const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2];
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const errs = [];
  for (const [w, h, name] of [[390, 844, 'phone'], [1280, 900, 'desktop']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(name + ' console: ' + m.text()); });
    await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p.goto('file://' + dir + '/index.html');
    await p.click('#btnExample');
    console.log(name, 'gauge:', (await p.textContent('#gauge')).replace(/\s+/g, ' ').trim());
    console.log(name, 'counts:', (await p.textContent('#summary')).replace(/\s+/g, ' ').trim().slice(0, 160));
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    console.log(name, 'scrollWidth', sw, 'viewport', w);
    await p.screenshot({ path: `/home/user/build/shot-${name}.png`, fullPage: false });
    if (name === 'phone') {
      await p.click('[data-mode="density"]');
      await p.fill('#search', 'ช็อก'); await p.click('[data-add="sr_19904"]');
      console.log('warn:', (await p.textContent('#warn')).replace(/\s+/g, ' ').trim().slice(0, 300));
      await p.click('[data-sp="cat"]');
      console.log('cat gauge:', (await p.textContent('#gauge')).replace(/\s+/g, ' ').trim());
      console.log('cat warn:', (await p.textContent('#warn')).replace(/\s+/g, ' ').trim().slice(0, 400));
      await p.click('#btnScale');
      console.log('scaled gauge:', (await p.textContent('#gauge')).replace(/\s+/g, ' ').trim());
      await p.selectOption('#standard', 'NRC2006');
      await p.selectOption('#state', 'growth');
      console.log('kitten NRC warn:', (await p.textContent('#warn')).replace(/\s+/g, ' ').trim().slice(-120));
      await p.evaluate(() => document.querySelector('#result').scrollIntoView());
      await p.screenshot({ path: '/home/user/build/shot-phone-result.png' });
      // reload keeps state
      await p.reload();
      console.log('after reload species btn:', await p.getAttribute('[data-sp="cat"]', 'aria-checked'), 'items:', await p.$$eval('.it', x => x.length));
    }
    await p.close();
  }
  await b.close();
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS');
})();

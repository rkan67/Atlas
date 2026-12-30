'use strict';
// Kører selvtesten fra kvalitet.php i en rigtig browser. Kræver Playwright: npm install --no-save playwright
// Kør: node test/sider.cjs http://127.0.0.1:8080/
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), s = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await s.goto(new URL('kvalitet.php?lang=da', process.argv[2] || 'http://127.0.0.1:8080/').href);
  await s.evaluate(() => document.querySelectorAll('#valg input').forEach(i => { i.checked = ['server,sikker,filer', 'side'].includes(i.value); }));
  await s.click('#start'); await s.waitForFunction(() => window.KVALITET && window.KVALITET.faerdig, null, { timeout: 15 * 60000, polling: 1000 });
  const k = await s.evaluate(() => window.KVALITET); console.log(k.rapport); await b.close();
  const slem = k.rapport.split('\n').filter(l => l.startsWith('[Fejl]') && !l.includes('Private mapper'));   // PHP's egen server læser ikke .htaccess
  process.exit(k.afbrudt || slem.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

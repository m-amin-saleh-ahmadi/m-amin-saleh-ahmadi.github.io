const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto('http://127.0.0.1:4173/Fractal/systems-lab.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#loopresult strong').waitFor({ state: 'visible' });
    const before = (await page.locator('#loopresult strong').textContent()).trim();
    if (!before) throw new Error('Loop gain output missing');
    await page.locator('#ga').fill('0.5');
    await page.waitForTimeout(100);
    const after = (await page.locator('#loopresult strong').textContent()).trim();
    if (!after || after === before) throw new Error('Loop gain did not react to input');
    await page.locator('#graphresult tbody tr').first().waitFor({ state: 'visible' });
    if ((await page.locator('#graphresult tbody tr').count()) < 3) throw new Error('Network centrality table missing nodes');
    await page.locator('#edges').fill('A-B;B-C;C-D');
    await page.locator('#graphbtn').click();
    if ((await page.locator('#graphresult tbody tr').count()) !== 4) throw new Error('Network graph did not update from edge list');
    if (errors.length) throw new Error('Uncaught browser errors: ' + errors.join('; '));
    console.log('Fractal systems smoke passed: loop gain and network centrality are interactive.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
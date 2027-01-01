const { chromium } = require('playwright');
(async () => {
  const target = process.env.WORKBENCH_PATH;
  if (!target) throw new Error('WORKBENCH_PATH is required');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto('http://127.0.0.1:4173/' + target, { waitUntil: 'domcontentloaded' });
    for (const selector of ['#mapview', '#calculators', '#decision', '#sources', '#rankbtn']) {
      if (!(await page.locator(selector).count())) throw new Error('Missing workbench component: ' + selector);
    }
    await page.locator('#calcresult strong').waitFor({ state: 'visible' });
    let calc = (await page.locator('#calcresult strong').textContent()).trim();
    if (!calc || calc === '—' || calc === 'Check inputs') throw new Error('Initial calculator did not produce a valid result: ' + calc);
    await page.locator('#rankresult table tbody tr').first().waitFor({ state: 'visible' });
    if ((await page.locator('.barrow').count()) < 2) throw new Error('TOPSIS score chart did not render');
    const before = calc;
    await page.locator('#v0').fill('12345');
    await page.waitForTimeout(100);
    calc = (await page.locator('#calcresult strong').textContent()).trim();
    if (!calc || calc === before) throw new Error('Calculator did not react to input changes');
    await page.locator('#w0').fill('0.55');
    await page.locator('#rankbtn').click();
    if (!(await page.locator('#rankresult table tbody tr').count())) throw new Error('Decision ranking did not update');
    const mapBox = await page.locator('#mapview').boundingBox();
    if (!mapBox || mapBox.width < 100 || mapBox.height < 100) throw new Error('Map viewport has no usable dimensions');
    if (errors.length) throw new Error('Uncaught browser errors: ' + errors.join('; '));
    console.log('Workbench browser smoke passed: map viewport, calculator, TOPSIS table and chart, reactive inputs.');
    await page.goto('http://127.0.0.1:4173/quantum-intelligence.html', { waitUntil: 'domcontentloaded' });
    for (const selector of ['#run', '#download', '#fetchLive', '#exportLive', '#liveResults', '#status', '#qAcc', '#cAcc', '#nSamples']) {
      if (!(await page.locator(selector).count())) throw new Error('Missing quantum-intelligence component: ' + selector);
    }
    await page.waitForFunction(() => document.querySelector('#qAcc')?.textContent !== '—'
      && document.querySelector('#cAcc')?.textContent !== '—'
      && document.querySelector('#nSamples')?.textContent === '100 / 20');
    if (!(await page.locator('#status').textContent()).includes('80 training / 20 held-out test records')) {
      throw new Error('Quantum/classical synthetic benchmark did not finish on page load');
    }
    await page.locator('#relA').evaluate(el => {
      el.value = '0.55';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    if ((await page.locator('#relAOut').textContent()).trim() !== '0.55') {
      throw new Error('Reliability control did not update its displayed value');
    }
    await page.locator('#run').click();
    if (!(await page.locator('#status').textContent()).includes('Completed deterministically')) {
      throw new Error('Quantum/classical benchmark did not rerun after a reliability change');
    }
    const quantumDownloadPromise = page.waitForEvent('download');
    await page.locator('#download').click();
    const quantumDownload = await quantumDownloadPromise;
    if (quantumDownload.suggestedFilename() !== 'masa-fused-synthetic-dataset.csv') {
      throw new Error('Synthetic fusion CSV export used an unexpected filename');
    }
    await page.locator('#siteLat').fill('35.7');
    await page.locator('#siteLon').fill('51.4');
    await page.locator('#eventStart').fill('2026-12-01');
    await page.locator('#eventEnd').fill('2027-01-15');
    await page.locator('#fetchLive').click();
    if (!(await page.locator('#liveStatus').textContent()).includes('at most 31 calendar days')) {
      throw new Error('Live public-source adapter did not enforce its 31-day query bound');
    }
    await page.locator('#exportLive').click();
    if (!(await page.locator('#liveStatus').textContent()).includes('No matched live records to export')) {
      throw new Error('Live CSV export did not safely handle an empty result set');
    }
    if (errors.length) throw new Error('Uncaught browser errors: ' + errors.join('; '));
    console.log('Quantum intelligence browser smoke passed: synthetic QML/classical benchmark, reliability controls, CSV export and live-query bounds.');

  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
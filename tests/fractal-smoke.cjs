const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error('[browser-pageerror]', e.message); });
  page.on('console', msg => { if (msg.type() === 'error') console.error('[browser-console-error]', msg.text()); });
  page.on('requestfailed', req => console.error('[browser-request-failed]', req.url(), req.failure()?.errorText || 'unknown'));
  page.on('response', res => { if (res.status() >= 400) console.error('[browser-http]', res.status(), res.url()); });
  try {
    const routeCases = [
      { source: '/undefined', target: '/' },
      { source: '/null', target: '/' },
      { source: '/network/relations.html', target: '/network/tree.html' },
      { source: '/masa-academic-website/', target: '/social/intelligence.html' },
      { source: '/masa-physics-informed-riskchanges/', targetUrl: 'https://m-amin-saleh-ahmadi.github.io/MHRP/singular-risk-engine/' }
    ];
    for (const route of routeCases) {
      if (route.targetUrl) {
        const expectedDestination = new URL(route.targetUrl);
        const isExpectedDestination = candidate => {
          const actual = new URL(candidate);
          return actual.origin === expectedDestination.origin && actual.pathname === expectedDestination.pathname;
        };
        const destinationResponsePromise = page.waitForResponse(response => isExpectedDestination(response.url()), { timeout: 20000 });
        await page.goto('http://127.0.0.1:4173' + route.source, { waitUntil: 'domcontentloaded' });
        const destinationResponse = await destinationResponsePromise;
        await page.waitForURL(url => isExpectedDestination(url.href), { timeout: 10000 });
        if (destinationResponse.status() >= 400) {
          throw new Error('Legacy cross-repository destination returned HTTP ' + destinationResponse.status() + ': ' + route.targetUrl);
        }
      } else {
        const response = await page.goto('http://127.0.0.1:4173' + route.source, { waitUntil: 'domcontentloaded' });
        await page.waitForURL(url => url.pathname === route.target, { timeout: 10000 });
        if (!response || response.status() >= 400) {
          throw new Error('Legacy route did not return a successful navigation response: ' + route.source);
        }
      }
    }

    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.locator('#fractal-ecosystem').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#fractal-sites .fractal-site-card').length >= 7, null, { timeout: 20000 }).catch(async error => {
      const diagnostic = await page.evaluate(() => ({
        title: document.title,
        scripts: [...document.scripts].map(x => x.src).filter(Boolean),
        siteHost: !!document.querySelector('#fractal-sites'),
        siteCards: document.querySelectorAll('#fractal-sites .fractal-site-card').length,
        statsHost: !!document.querySelector('#fractal-stats'),
        body: document.body.innerText.slice(0, 900)
      }));
      throw new Error('Specialist site cards failed to render: ' + JSON.stringify(diagnostic) + '; pageErrors=' + errors.join('; ') + '; ' + error.message);
    });
    await page.waitForFunction(() => document.querySelectorAll('#fractal-sites .fractal-site-card').length >= 7
      && document.querySelectorAll('#fractal-capabilities .fractal-capability').length >= 10
      && document.querySelectorAll('#fractal-social .fractal-social-card').length >= 12, null, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelectorAll('#fractal-live-tree .ft-node').length > 100 && document.querySelectorAll('#fractal-live-tree a.ft-node-link').length > 50, null, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelectorAll('#fractal-sites .fractal-tool-list a').length >= 30
      && document.querySelectorAll('#fractal-sites .fractal-site-title-link').length >= 7
      && document.querySelectorAll('#fractal-live-tree a.ft-node-label-link').length >= 5
      && document.querySelectorAll('#fractal-live-tree .ft-kind-social-channel').length === 17
      && document.querySelectorAll('#fractal-live-tree .ft-kind-social-cluster').length === 5, null, { timeout: 10000 });
    const directEntryLinks = await page.locator('#fractal-sites .fractal-tool-list a, #fractal-sites .fractal-site-title-link, #fractal-live-tree .ft-node[data-site-id] a.ft-node-label-link, #fractal-live-tree .ft-node[data-site-id] a.ft-leaf-link').evaluateAll(els =>
      els.map(a => ({ href: a.href, text: a.textContent.trim() }))
    );
    if (directEntryLinks.some(a => !a.href.startsWith('https://m-amin-saleh-ahmadi.github.io/'))) {
      throw new Error('A direct-entry module/tool link points outside the validated M.A.S.A. site network');
    }
    const unlinkedSiteModules = await page.locator('#fractal-live-tree .ft-node[data-site-id]').evaluateAll(nodes =>
      nodes.filter(n => !n.querySelector(':scope > details > summary > a.ft-node-label-link,:scope > .ft-leaf-row > a.ft-leaf-link')).map(n => n.textContent.trim())
    );
    if (unlinkedSiteModules.length) throw new Error('Site-owned modules without direct entry links: ' + unlinkedSiteModules.slice(0, 10).join(', '));
    const mismatchedToolLinks = await page.locator('#fractal-sites .fractal-site-card').evaluateAll(cards => cards.flatMap(card => {
      const owner = card.dataset.siteId;
      return [...card.querySelectorAll('.fractal-tool-list a')].filter(a =>
        a.dataset.ownerSite !== owner || !a.href.startsWith('https://m-amin-saleh-ahmadi.github.io/')
      ).map(a => a.textContent.trim());
    }));
    if (mismatchedToolLinks.length) throw new Error('Tool chips do not route to a safe canonical M.A.S.A. destination owned by their site card: ' + mismatchedToolLinks.join(', '));
    const dedicatedToolRoutes = await page.locator('#fractal-sites .fractal-tool-list a').evaluateAll(els =>
      els.filter(a => a.href !== a.closest('.fractal-site-card').querySelector('.fractal-site-title-link').href).length
    );
    if (dedicatedToolRoutes < 25) throw new Error('Too few tool chips resolve to dedicated tool pages instead of only site homepages');
    const socialLinks = await page.locator('#fractal-social .fractal-social-card').evaluateAll(els => els.map(a => a.href));
    if (socialLinks.length !== 17 || socialLinks.some(h => !h.startsWith('https://'))) throw new Error('Social channel registry is incomplete or contains an unsafe URL');
    const socialTreeLinks = await page.locator('#fractal-live-tree .ft-kind-social-channel a.ft-leaf-link').count();
    if (socialTreeLinks !== 17) throw new Error('The recursive social network tree does not link all 15 public profiles');
    const recursiveTreeText = await page.locator('#fractal-live-tree').textContent();
    for (const label of ['M.A.S.A.', 'Research', 'Advanced Research Lab', 'Coating', 'Civil', 'LinkedIn', 'Mastodon', 'Substack', 'ResearchGate', 'Academia.edu', 'SlideShare', 'Publons', 'DRI Connect', 'GitHub Pages']) {
      if (!recursiveTreeText.toLowerCase().includes(label.toLowerCase())) throw new Error('Recursive homepage tree is missing: ' + label);
    }
    await page.locator('[data-tree-action="expand"]').click();
    await page.waitForFunction(() => [...document.querySelectorAll('#fractal-live-tree details')].every(d => d.open), null, { timeout: 5000 });
    await page.locator('[data-tree-action="collapse"]').click();
    await page.waitForFunction(() => [...document.querySelectorAll('#fractal-live-tree details')].every(d => !d.open), null, { timeout: 5000 });
    const homeTree = await page.locator('#fractal-sites').textContent();
    for (const label of ['R&D', 'Risk', 'MHRP', 'QC', 'CEE', 'Fractal', 'SDE']) {
      if (!homeTree.includes(label)) throw new Error('Homepage fractal tree is missing branch: ' + label);
    }

    await page.goto('http://127.0.0.1:4173/SDE/', { waitUntil: 'domcontentloaded' });
    await page.locator('#decision-table').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#criteria tr').length === 8, null, { timeout: 10000 });
    const initialSdeRank = (await page.locator('#ranking').textContent()).trim();
    await page.locator('[data-w="0"]').fill('45');
    await page.locator('[data-s="0-0"]').fill('1');
    await page.locator('#recalc').click();
    await page.waitForFunction((initial) => document.querySelector('#ranking')?.textContent?.trim() !== initial, initialSdeRank, { timeout: 5000 });
    const sdeBody = await page.locator('body').textContent();
    for (const phrase of ['Performance-Based Design','Mining','Agro-industry','PROMETHEE','Pareto','M.A.S.A.']) {
      if (!sdeBody.includes(phrase)) throw new Error('SDE portal is missing expected structural-engineering content: ' + phrase);
    }
    await page.goto('http://127.0.0.1:4173/SDE/decision-lab.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#winner').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#criteria-body tr').length === 12
      && document.querySelectorAll('#matrix-body tr').length === window.SDEDecision.alternatives.filter(a => a.applicability.includes('building') || a.applicability.includes('all')).length, null, { timeout: 10000 });
    const initialSdeCandidates = await page.locator('#matrix-body tr').count();
    await page.locator('#asset').selectOption('mining');
    await page.waitForFunction(() => document.querySelectorAll('#matrix-body tr').length === window.SDEDecision.alternatives.filter(a => a.applicability.includes('mining') || a.applicability.includes('all')).length, null, { timeout: 5000 });
    const miningCandidateCount = await page.locator('#matrix-body tr').count();
    if (miningCandidateCount >= initialSdeCandidates) throw new Error('Asset-context filter did not narrow mining alternatives');
    await page.locator('#asset').selectOption('building');
    await page.waitForFunction(() => document.querySelectorAll('#matrix-body tr').length === window.SDEDecision.alternatives.filter(a => a.applicability.includes('building') || a.applicability.includes('all')).length, null, { timeout: 5000 });
    await page.locator('#method').selectOption('topsis');
    await page.locator('#run').click();
    await page.waitForFunction(() => document.querySelectorAll('#ranking .rankrow').length === document.querySelectorAll('#matrix-body tr').length, null, { timeout: 5000 });
    await page.locator('#sensitivity-run').click();
    await page.waitForFunction(() => document.querySelectorAll('#sensitivity-result .rankrow').length > 0, null, { timeout: 5000 });
    await page.locator('#ahp-calc').click();
    if (!(await page.locator('#ahp-status').textContent()).includes('CR =')) throw new Error('AHP consistency output missing');
    await page.locator('#add-criterion').click();
    if ((await page.locator('#criteria-body tr').count()) !== 13) throw new Error('Dynamic criterion creation failed');
    await page.locator('#add-alternative').click();
    if ((await page.locator('#matrix-body tr').count()) !== initialSdeCandidates + 1) throw new Error('Dynamic alternative creation failed');
    await page.locator('#pareto-run').click();
    if (!(await page.locator('#pareto-list').textContent()).trim()) throw new Error('Pareto set output missing');
    const decisionDownload = page.waitForEvent('download');
    await page.locator('#export-json').click();
    const exportedDecision = await decisionDownload;
    if (!exportedDecision.suggestedFilename().endsWith('.json')) throw new Error('Decision JSON export failed');

    await page.goto('http://127.0.0.1:4173/SDE/project-workflow.html', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-key="project.name"]').fill('SDE Browser Validation Project');
    await page.locator('[data-step="1"]').click();
    await page.locator('[data-check="site.hazards"][value="earthquake"]').check();
    await page.locator('[data-step="8"]').click();
    await page.locator('#generate').click();
    const projectRecord = JSON.parse(await page.locator('#summary').textContent());
    if (projectRecord.project.name !== 'SDE Browser Validation Project'
      || !projectRecord.site.hazards.includes('earthquake')
      || !projectRecord.completion.stages_completed.length) {
      throw new Error('SDE stage-gated project record did not capture user inputs and completion evidence');
    }

    await page.goto('http://127.0.0.1:4173/SDE/performance-matrix.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#rows tr').first().waitFor({ state: 'visible' });
    await page.locator('#rows input[data-f="demand"]').first().fill('0.8');
    await page.locator('#rows input[data-f="limit"]').first().fill('1.0');
    await page.locator('#rows input[data-f="unit"]').first().fill('%');
    await page.locator('#rows input[data-f="source"]').first().fill('Test criteria reference');
    await page.locator('#evaluate').click();
    if (!(await page.locator('#status-0').textContent()).includes('PASS')) throw new Error('PBD acceptance matrix numeric comparison failed');
    await page.locator('#add').click();
    if ((await page.locator('#rows tr').count()) !== 2) throw new Error('PBD acceptance row creation failed');

    await page.goto('http://127.0.0.1:4173/SDE/load-takeoff.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#calc').click();
    const loadTotal = await page.locator('#total').textContent();
    if (!loadTotal || loadTotal === '—' || !Number.isFinite(Number(loadTotal))) throw new Error('Preliminary tributary load take-off did not calculate');
    await page.locator('#factorG').fill('1.2');
    await page.locator('#factorQ').fill('1.5');
    await page.locator('#calc').click();
    if ((await page.locator('#factored').textContent()) === 'Not entered') throw new Error('User-factor action arithmetic did not calculate');

    await page.goto('http://127.0.0.1:4173/SDE/mechanics-lab.html', { waitUntil: 'domcontentloaded' });
    await page.locator('#b-L').fill('6');
    await page.locator('#b-w').fill('10');
    await page.locator('#b-P').fill('20');
    await page.locator('#b-E').fill('200');
    await page.locator('#b-I').fill('800000000');
    await page.locator('#beam-calc').click();
    if (Math.abs(Number(await page.locator('#b-V').textContent()) - 40) > 0.001
      || Math.abs(Number(await page.locator('#b-M').textContent()) - 75) > 0.001
      || !(Number(await page.locator('#b-d').textContent()) > 0)) throw new Error('Beam response closed-form calculation failed');
    await page.locator('#c-L').fill('3');
    await page.locator('#c-K').fill('1');
    await page.locator('#c-E').fill('200');
    await page.locator('#c-I').fill('8000000');
    await page.locator('#c-A').fill('5000');
    await page.locator('#column-calc').click();
    if (!(Number(await page.locator('#c-P').textContent()) > 0)) throw new Error('Euler column critical load calculation failed');
    await page.locator('#s-b').fill('300');
    await page.locator('#s-h').fill('500');
    await page.locator('#section-calc').click();
    if (Math.abs(Number(await page.locator('#s-A').textContent()) - 150000) > 0.001) throw new Error('Rectangle section property calculation failed');

    await page.goto('http://127.0.0.1:4173/network/site-fractal.html?site=sde', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#sf-title')?.textContent?.includes('SDE'), null, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#sf-tools')?.textContent?.includes('Advanced Structural Decision Laboratory'), null, { timeout: 10000 });
    const sdeTreeText = await page.locator('#sf-tree').textContent();
    if (!sdeTreeText.includes('Performance-Based Design') || !sdeTreeText.includes('Structural system alternatives')) {
      throw new Error('SDE fractal tree did not expose performance-based design and system alternatives');
    }

    await page.goto('http://127.0.0.1:4173/network/site-fractal.html?site=rd', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#sf-title')?.textContent?.includes('R&D'), null, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('#sf-tree .sf-node').length >= 3, null, { timeout: 15000 });
    const rdTree = await page.locator('#sf-tree').textContent();
    if (!rdTree.includes('Advanced Research Lab') || !rdTree.includes('Computational Workbench')) {
      throw new Error('R&D recursive branch did not expose registered specialist routes');
    }
    await page.waitForFunction(() => document.querySelectorAll('#sf-tools .sf-tool-card').length >= 6, null, { timeout: 15000 });
    if (!(await page.locator('#sf-tools').textContent()).includes('PINN / Physics-informed learning')) {
      throw new Error('R&D specialist methods and tools were not rendered');
    }
    await page.goto('http://127.0.0.1:4173/network/site-fractal.html?site=fractal', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#sf-tree')?.textContent?.includes('Systems Workbench'), null, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('#sf-tools')?.textContent?.includes('Systems Workbench'), null, { timeout: 15000 });
    await page.goto('http://127.0.0.1:4173/network/site-fractal.html?site=main', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#sf-title')?.textContent?.includes('M.A.S.A.'), null, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('#sf-tree .sf-node').length >= 2, null, { timeout: 15000 });
    for (const branch of [
      { id: 'risk', title: 'Risk & Decision Science', route: 'Risk/' },
      { id: 'mhrp', title: 'Multi-Hazard Risk Planning', route: 'MHRP/' },
      { id: 'qc', title: 'Coatings & Inspection Engineering', route: 'QC/' },
      { id: 'cee', title: 'Civil Engineering Examinations', route: 'CEE/' }
    ]) {
      await page.goto('http://127.0.0.1:4173/network/site-fractal.html?site=' + branch.id, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction((expected) => document.querySelector('#sf-title')?.textContent?.includes(expected), branch.title, { timeout: 15000 });
      await page.waitForFunction(() => document.querySelectorAll('#sf-tools .sf-tool-card').length >= 4, null, { timeout: 15000 });
      await page.waitForFunction(() => document.querySelector('#sf-tree')?.textContent?.trim().length > 20, null, { timeout: 15000 });
      const directUrl = await page.locator('#sf-actions a').first().getAttribute('href');
      if (directUrl !== 'https://m-amin-saleh-ahmadi.github.io/' + branch.route) {
        throw new Error(branch.id + ' specialist branch resolves to the wrong canonical destination: ' + directUrl);
      }
    }
    if (errors.length) throw new Error('Uncaught browser errors: ' + errors.join('; '));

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
    await page.goto('http://127.0.0.1:4173/hub/#search', { waitUntil: 'domcontentloaded' });
    await page.locator('#global-query').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#federation-health-list .card').length === 6, null, { timeout: 30000 });
    await page.waitForFunction(() => {
      const meta = document.querySelector('#federation-health-meta')?.textContent || '';
      return meta.includes('6 از 6 گره معتبر') || meta.includes('خطا') || meta.includes('نامعلوم');
    }, null, { timeout: 60000 }).catch(async error => {
      const diagnostic = await page.evaluate(() => ({
        meta: document.querySelector('#federation-health-meta')?.textContent || 'meta element missing',
        cards: [...document.querySelectorAll('#federation-health-list .card')].map(card => card.innerText),
        scripts: [...document.scripts].map(script => script.src).filter(Boolean)
      }));
      throw new Error('Federation health did not publish a final state; diagnostic=' + JSON.stringify(diagnostic) + '; pageErrors=' + errors.join('; ') + '; ' + error.message);
    });
    const federationHealthMeta = await page.locator('#federation-health-meta').textContent();
    if (!federationHealthMeta.includes('6 از 6 گره معتبر')) {
      const diagnostic = await page.locator('#federation-health-list').innerText();
      throw new Error('Federation health is degraded; meta=' + federationHealthMeta + '; nodes=' + diagnostic + '; pageErrors=' + errors.join('; '));
    }
    const federationStatuses = await page.locator('#federation-health-list .tag').allTextContents();
    if (federationStatuses.length !== 6 || federationStatuses.some(status => status.trim() !== 'قرارداد معتبر')) {
      throw new Error('The live federation health panel did not validate all six canonical node contracts');
    }
    const federationPanelText = await page.locator('#federation-health').textContent();
    if (!federationPanelText.includes('MHRP') || !federationPanelText.includes('R&D')) {
      throw new Error('The live federation health panel did not render all specialist nodes');
    }
    await page.locator('#masa-fractal-explorer .mfe-trigger').waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('#mf-tree-root').waitFor({ state: 'attached', timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('#mf-tree-root')?.textContent?.includes('Bilingual Intelligent Site Search'), null, { timeout: 15000 });
    await page.locator('#masa-fractal-explorer .mfe-trigger').click();
    await page.locator('#masa-fractal-explorer .mfe-content details').first().waitFor({ state: 'attached', timeout: 15000 });
    const treeText = await page.locator('#masa-fractal-explorer .mfe-content').textContent();
    if (!treeText.includes('Autonomous Fractal Agent') || !treeText.includes('Intelligent federated search')) {
      throw new Error('Recursive global explorer does not expose the canonical agent and search branches');
    }
    await page.waitForFunction(() => {
      const status = document.querySelector('#search-status')?.textContent || '';
      return /فهرست.*آماده است/.test(status) || /نمایه‌سازی محتوا ناموفق بود/.test(status);
    }, null, { timeout: 30000 }).catch(async error => {
      const diagnostic = await page.evaluate(() => ({
        status: document.querySelector('#search-status')?.textContent || 'status element missing',
        scripts: [...document.scripts].map(script => script.src).filter(Boolean),
        resources: performance.getEntriesByType('resource')
          .filter(entry => /masa-fractal-search|domain-navigation|latest\.json|source-registry|agent-skills/.test(entry.name))
          .map(entry => ({ name: entry.name, duration: Math.round(entry.duration), transferSize: entry.transferSize }))
      }));
      throw new Error('Federated search did not publish a ready/error state; diagnostic=' + JSON.stringify(diagnostic) + '; pageErrors=' + errors.join('; ') + '; ' + error.message);
    });
    const searchInitStatus = await page.locator('#search-status').textContent();
    if (/نمایه‌سازی محتوا ناموفق بود/.test(searchInitStatus)) {
      const diagnostic = await page.evaluate(() => ({
        scripts: [...document.scripts].map(script => script.src).filter(Boolean),
        resources: performance.getEntriesByType('resource')
          .filter(entry => /masa-fractal-search|domain-navigation|latest\.json|source-registry|agent-skills/.test(entry.name))
          .map(entry => ({ name: entry.name, duration: Math.round(entry.duration), transferSize: entry.transferSize }))
      }));
      throw new Error('Federated search initialization failed; status=' + searchInitStatus + '; diagnostic=' + JSON.stringify(diagnostic) + '; pageErrors=' + errors.join('; '));
    }
    await page.locator('#global-query').fill('سیلاب');
    await page.locator('#global-results .result').first().waitFor({ state: 'visible', timeout: 15000 });
    const searchText = await page.locator('#global-results').textContent();
    if (!searchText.includes('Compound Flood Methods')) throw new Error('Bilingual Persian-to-English search did not retrieve the flood research page');
    const resultHref = await page.locator('#global-results .result a').first().getAttribute('href');
    if (!String(resultHref || '').startsWith('https://') && !String(resultHref || '').startsWith('http://')) throw new Error('Search result URL is not an allowed HTTP(S) destination');
    await page.goto('http://127.0.0.1:4173/agent/', { waitUntil: 'domcontentloaded' });
    await page.locator('#skill-status').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelectorAll('#agents .skill-card').length === 10, null, { timeout: 15000 });
    const skillText = await page.locator('#agents').textContent();
    if (!skillText.includes('Protective Coatings') || !skillText.includes('Civil Engineering Exam Tutor') || !skillText.includes('Structural Systems Design')) {
      throw new Error('The agent workspace did not render the specialist skill contracts');
    }
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.MASA?.Learning?.version === '1.0.0'
      && window.MASA?.Interoperability?.schemaVersion === '2.0.0'
      && window.MASA?.Singularity?.version === '1.1.0'
      && window.MASA?.Federation?.schemaVersion === '2.0.0', null, { timeout: 30000 });
    const learningStatus = await page.evaluate(() => window.MASA.Learning.status());
    if (learningStatus.site_id !== 'main' || !learningStatus.profile_loaded || !learningStatus.registry_loaded) {
      throw new Error('Shared Learning Fabric did not load the main profile and canonical registry');
    }
    const learnedPrediction = await page.evaluate(async () => {
      const model = await window.MASA.Learning.runModule('fractal-orchestration', {
        task: 'regression:fit',
        features: [[0], [1], [2], [3]],
        targets: [1, 3, 5, 7],
        options: { alpha: 0, learningRate: 0.03, steps: 3000 }
      });
      return model.predict([[4]])[0];
    });
    if (Math.abs(learnedPrediction - 9) > 0.15) throw new Error('Module-level statistical learner returned an invalid regression result');
    const physicsRoute = await page.evaluate(() => window.MASA.Learning.supportsPhysics('geospatial-data-hub', 'shallow_water_2d'));
    if (!physicsRoute) throw new Error('Module-level physics plugin routing is unavailable');
    if (errors.length) throw new Error('Uncaught browser errors: ' + errors.join('; '));
    console.log('Fractal smoke passed: calculations, all seven specialist branches, recursive explorer, bilingual search and ten specialist skills.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
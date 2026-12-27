const { chromium } = require('playwright');
(async () => {
 const browser=await chromium.launch({headless:true}),page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.route('https://**/*',r=>r.abort());
  await page.goto('http://127.0.0.1:4173/platform/multihazard-performance-engine.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.MASA_MH_ENGINE);
  for(const id of ['runRisk','runMonte','runGeotech','runPerformance','runMcdm','runCba','exportAudit']) if(!(await page.locator('#'+id).count())) throw Error('Missing engine action '+id);
  const risk=await page.evaluate(()=>window.MASA_MH_ENGINE.runRisk()),expected=1e9*.35*(.02+.01+.005+.03+risk.cascade_probability_approx);
  if(Math.abs(risk.aal-expected)>1e-5) throw Error('AAL benchmark mismatch');
  const perf=await page.evaluate(()=>window.MASA_MH_ENGINE.runPerformance());
  if(Math.abs(perf.force_utilization-.6)>1e-9||Math.abs(perf.drift_utilization-.8/1.5)>1e-9) throw Error('DCR/drift benchmark mismatch');
  const geo=await page.evaluate(()=>{document.querySelector('#vsProfile').value=JSON.stringify([{thickness_m:5,vs_m_s:150},{thickness_m:10,vs_m_s:250},{thickness_m:15,vs_m_s:450}]);for(const [id,v] of Object.entries({bearingDemand:'150',bearingAllow:'200',settlementDemand:'12',settlementAllow:'25',liqFS:'0.8',gwDepth:'1.5',foundationDepth:'2'}))document.querySelector('#'+id).value=v;return window.MASA_MH_ENGINE.runGeotech();});
  const vs=30/(5/150+10/250+15/450);
  if(Math.abs(geo.vs30_m_s-vs)>1e-9||Math.abs(geo.bearing_utilization-.75)>1e-9||Math.abs(geo.settlement_utilization-.48)>1e-9) throw Error('Geotechnical numerical benchmark mismatch');
  if(!geo.checks.some(x=>x.item==='liquefaction'&&x.status.startsWith('triggering'))) throw Error('Liquefaction screening flag missing');
  const monte=await page.evaluate(()=>{document.querySelector('#nSim').value='500';return window.MASA_MH_ENGINE.runMonte();});
  if(monte.n!==500||monte.p05>monte.median||monte.median>monte.p95) throw Error('Monte Carlo quantiles failed');
  const rank=await page.evaluate(()=>window.MASA_MH_ENGINE.promethee());
  if(rank.length!==4||rank[0].net_flow<rank[3].net_flow) throw Error('PROMETHEE-II ranking failed');
  const cba=await page.evaluate(()=>window.MASA_MH_ENGINE.cba());
  if(!Number.isFinite(cba.npv)||!(cba.bcr>=0)) throw Error('CBA calculation failed');
  await page.goto('http://127.0.0.1:4173/platform/structural-design.html',{waitUntil:'domcontentloaded'});
  if(!(await page.locator('a[href="multihazard-performance-engine.html"]').count())) throw Error('Missing integrated engine cross-link');
  if(!(await page.locator('#engineering-curriculum details.edu-accordion').count())) throw Error('Engineering curriculum sections missing');
  if(errors.length) throw Error('Browser errors: '+errors.join('; '));
  console.log('Structural engineering QA passed: AAL, DCR/drift, Vs30, bearing, settlement, liquefaction, Monte Carlo, PROMETHEE-II, CBA and cross-page integration.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

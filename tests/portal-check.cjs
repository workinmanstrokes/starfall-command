// CrazyGames rewarded-ad check, 412x915 touch. Usage: node tests/portal-check.cjs
// Needs playwright(-core) via PW_PATH (or `playwright` installed) and a Chromium/Chrome/Edge at CHROME.
// The CrazyGames SDK is stubbed in the page; AD = 'finish' | 'error' decides how the rewarded ad ends.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require(process.env.PW_PATH || 'playwright');
const ROOT = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(b); }); });
const results = []; const ok = (name, pass, info) => { results.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const STUB = mode => `window.__sdkLog=[];window.CrazyGames={SDK:{init:${mode === 'slow' ? '()=>new Promise(()=>{})' : '()=>Promise.resolve()'},
  game:{loadingStart(){__sdkLog.push('loadingStart')},loadingStop(){__sdkLog.push('loadingStop')},gameplayStart(){__sdkLog.push('gameplayStart')},gameplayStop(){__sdkLog.push('gameplayStop')}},
  ad:{requestAd(t,cb){__sdkLog.push('requestAd:'+t);${mode === 'silent' ? 'return;' : ''}cb.adStarted&&cb.adStarted();setTimeout(()=>${mode === 'error' ? "cb.adError({code:'other'})" : 'cb.adFinished()'},800)}}}};`;

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--autoplay-policy=no-user-gesture-required"] });
  async function open(mode) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    await ctx.clock.install();
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.route(/crazygames-sdk-v3\.js/, r => r.abort());
    if (mode) await page.addInitScript(STUB(mode));
    await page.goto(base + (mode ? '?portal=crazygames' : '')); await page.clock.runFor(500);
    return { ctx, page, errs };
  }
  const T = (page, fn, a) => page.evaluate(fn, a);
  const start = page => T(page, () => { window.__STARFALL_TEST__.start('normal'); });
  const st = page => T(page, () => ({ mode: window.__STARFALL_TEST__.state.mode, crystals: window.__STARFALL_TEST__.state.crystals, reinforced: !!window.__STARFALL_TEST__.state.reinforced }));
  const btn = page => page.locator('#reinfBtn');

  // 1. No SDK: no offer, no errors after 20 s of play
  { const { ctx, page, errs } = await open(null);
    await start(page); await page.clock.runFor(20000);
    ok('no SDK: the reinforcements offer never shows', !(await btn(page).isVisible()));
    ok('no SDK: 20 s of play without page errors', errs.length === 0, errs);
    ok('no SDK: the top bar still fits the screen', await T(page, () => document.documentElement.scrollWidth <= innerWidth));
    await ctx.close(); }

  // 2 + 4 + 5. Ad finishes: +150 crystals once per match, offered again next match; gameplayStart/Stop order
  { const { ctx, page, errs } = await open('finish');
    await start(page); await page.clock.runFor(1500);
    ok('stubbed SDK: the offer shows during a match', await btn(page).isVisible());
    ok('stubbed SDK: the top bar with the offer fits the screen', await T(page, () => document.documentElement.scrollWidth <= innerWidth));
    const before = await st(page);
    await btn(page).click(); await page.clock.runFor(300);
    ok('the match is frozen while the ad plays', (await st(page)).mode === 'paused');
    ok('game audio is suspended while the ad plays', await T(page, () => audioCtx && audioCtx.state) === 'suspended');
    await page.clock.runFor(1200);
    const after = await st(page);
    ok('game audio is back after the ad', await T(page, () => audioCtx && audioCtx.state) === 'running');
    ok('a finished ad gives +150 crystals and resumes the match', after.reinforced && after.mode === 'playing' && after.crystals >= before.crystals + 150 && after.crystals < before.crystals + 165, { before, after });
    await page.clock.runFor(500);
    ok('the offer is gone for the rest of the match', !(await btn(page).isVisible()));
    const log = await T(page, () => window.__sdkLog);
    const gs = log.indexOf('gameplayStart'), stop = log.lastIndexOf('gameplayStop', log.indexOf('requestAd:rewarded'));
    ok('gameplayStart when play starts, gameplayStop before the ad', gs >= 0 && stop > gs && stop < log.indexOf('requestAd:rewarded'), log);
    await T(page, () => { window.__STARFALL_TEST__.damagePlayerCC(); }); await page.clock.runFor(1500);
    await page.locator('#againBtn').click(); await page.clock.runFor(1500);
    ok('a new match offers reinforcements again', await btn(page).isVisible() && !(await st(page)).reinforced);
    ok('no page errors (ad finishes)', errs.length === 0, errs);
    await ctx.close(); }

  // 3. Ad errors: no reward, match resumes
  { const { ctx, page, errs } = await open('error');
    await start(page); await page.clock.runFor(1500);
    const before = await st(page);
    await btn(page).click(); await page.clock.runFor(1500);
    const after = await st(page);
    ok('an ad error gives nothing and the match goes on', !after.reinforced && after.mode === 'playing' && after.crystals < before.crystals + 150, { before, after });
    ok('no page errors (ad error)', errs.length === 0, errs);
    await ctx.close(); }

  // 6. SDK init never finishes: treated as no SDK (no offer, no SDK calls)
  { const { ctx, page, errs } = await open('slow');
    await page.clock.runFor(4000); await start(page); await page.clock.runFor(1500);
    ok('SDK init never finishes: no reinforcements offer', !(await btn(page).isVisible()));
    const log = await T(page, () => window.__sdkLog);
    ok('SDK init never finishes: no calls into the unready SDK', !log.some(n => /^(loading|gameplay|requestAd)/.test(n)), log);
    ok('no page errors (slow SDK)', errs.length === 0, errs);
    await ctx.close(); }

  // 7. Ad never answers: after the backstop the match resumes with no reward
  { const { ctx, page, errs } = await open('silent');
    await start(page); await page.clock.runFor(1500);
    const before = await st(page);
    await btn(page).click(); await page.clock.runFor(11000);
    const after = await st(page);
    ok('an ad that never answers gives nothing and the match resumes', !after.reinforced && after.mode === 'playing' && after.crystals < before.crystals + 150, { before, after });
    ok('game audio is back after an ad that never answers', await T(page, () => audioCtx && audioCtx.state) === 'running');
    ok('no page errors (silent ad)', errs.length === 0, errs);
    await ctx.close(); }

  await browser.close(); srv.close();
  const pass = results.filter(Boolean).length;
  console.log(pass === results.length ? `ALL PASSED (${pass})` : `FAILED ${results.length - pass} of ${results.length}`);
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });

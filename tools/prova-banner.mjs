#!/usr/bin/env node
/**
 * Prova un banner con le regole della specifica: node tools/prova-banner.mjs <banner.js> [canale]
 *
 * Il file si carica con <script src>, parte da solo e disegna il banner, oppure usa quello della pagina. La configurazione è
 * in window.legalConsentConfig, il nome usato dall'implementazione di riferimento: per un banner con un'altra configurazione
 * passa un file che la traduce. Usa Chrome installato (o il canale indicato, per esempio msedge). Nessuna richiesta esce: ogni
 * indirizzo riceve una risposta finta.
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const [file, channel = 'chrome'] = process.argv.slice(2);
if (!file) {
  console.error('Uso: node tools/prova-banner.mjs <banner.js> [canale]');
  process.exit(2);
}
const banner = readFileSync(file, 'utf8');
const ORIGIN = 'https://sito.example';
const PAGE = `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Prova</title>
<script type="application/json" data-legal="cookie-declaration">{"v":"0.1","updated":"2026-12-01","services":[
{"id":"stat","name":"Stat","category":"analytics","cookies":[{"name":"_stat_*","duration":"1 anno"}]},
{"id":"video","name":"Video","category":"marketing"}]}</script>
<script>window.log=[];window.ev=[];window.legalConsentConfig={cookiePolicyUrl:'/cookie'};
for(const n of ['legal:ready','legal:consent'])document.addEventListener(n,e=>ev.push([n,e.detail]))</script>
<script src="/banner.js"></script>
<script type="text/plain" data-legal-category="analytics" data-legal-service="stat" data-legal-src="https://stat.example/lento.js" id="esterno" data-prova="1"></script>
<script type="text/plain" data-legal-category="analytics" data-legal-service="stat">log.push('linea:'+window.lento)</script>
<script type="text/plain" data-legal-category="analytics" data-legal-service="stat" data-legal-type="module">log.push('modulo:'+(document.currentScript===null))</script>
<script type="text/plain" data-legal-category="analytics marketing" data-legal-service="stat">log.push('due')</script>
<script type="text/plain" data-legal-category="analytics inventata" data-legal-service="stat">log.push('sconosciuta')</script>
</head><body><main><h1>Prova</h1>
<iframe title="Video" data-legal-category="marketing" data-legal-service="video" data-legal-src="https://video.example/embed"></iframe>
</main><footer><a href="#x" data-legal-action="reopen" id="riapri">Preferenze cookie</a></footer></body></html>`;

const browser = await chromium.launch({ channel, headless: true });
let failed = 0;
let passed = 0;
let advised = 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** `should`: raccomandazione della specifica; se manca è un avviso, non un errore. */
function check(section, name, ok, got, should = false) {
  if (ok) passed++;
  else if (should) advised++;
  else failed++;
  console.log(`${ok ? 'ok    ' : should ? 'avviso' : 'NO    '} ${String(section).padStart(2)}  ${name}${ok || got === undefined ? '' : `  → ${JSON.stringify(got)}`}`);
}

async function open(prepare) {
  const context = await browser.newContext({ baseURL: ORIGIN });
  const external = [];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === ORIGIN) return url.pathname === '/banner.js' ? route.fulfill({ contentType: 'text/javascript', body: banner }) : route.fulfill({ contentType: 'text/html', body: PAGE });
    external.push(url.hostname);
    if (url.pathname === '/lento.js') {
      await new Promise((r) => setTimeout(r, 200));
      return route.fulfill({ contentType: 'text/javascript', body: "window.lento=1;log.push('esterno')" });
    }
    return route.fulfill({ contentType: 'text/html', body: 'ok' });
  });
  const page = await context.newPage();
  if (prepare) await page.addInitScript(prepare.fn, prepare.arg);
  await page.goto('/', { timeout: 60_000 });
  await page.waitForFunction(() => window.ev.some(([n]) => n === 'legal:ready'), null, { timeout: 5000 }).catch(() => {});
  return { context, page, external };
}
const get = (page) => page.evaluate(() => window.legalConsent.get());
const settle = (page) => page.waitForTimeout(500);
const action = (page, name) => page.locator(`[data-legal="cookie-banner"] [data-legal-action="${name}"]`).first().click();
const cats = (p, a, m) => ({ necessary: true, preferences: p, analytics: a, marketing: m });
const sorted = (c) => c && { necessary: c.necessary, preferences: c.preferences, analytics: c.analytics, marketing: c.marketing };

try {
  // Prima della scelta
  let { context, page, external } = await open();
  await settle(page);
  check(6, 'prima della scelta nessuna richiesta e nessuno script', external.length === 0 && eq(await page.evaluate(() => window.log), []), external);
  check(9, 'get() è null senza una scelta', (await get(page)) === null);
  check(10, 'legal:ready una volta, con detail null', eq(await page.evaluate(() => window.ev), [['legal:ready', null]]));
  const box = await page.evaluate(() => {
    const b = document.querySelector('[data-legal="cookie-banner"]');
    const r = (a) => b?.querySelector(`[data-legal-action="${a}"]`)?.getBoundingClientRect();
    const [x, y] = [r('accept'), r('reject')];
    return { role: b?.getAttribute('role') ?? b?.tagName, label: !!(b?.getAttribute('aria-label') || b?.getAttribute('aria-labelledby')), same: !!x && !!y && Math.abs(x.height - y.height) < 2 && Math.abs(x.width - y.width) < Math.max(x.width, y.width) * 0.5 };
  });
  check(3, 'banner con ruolo ed etichetta', ['dialog', 'region', 'DIALOG'].includes(box.role) && box.label, box);
  check(14, 'accept e reject di dimensioni simili', box.same, box);
  check(6, "l'iframe ha un segnaposto con accept della sua categoria", await page.evaluate(() => !!document.querySelector('[data-legal-placeholder="video"] button[data-legal-action="accept"][data-legal-category="marketing"]')));

  // Accetta
  await action(page, 'accept');
  await page.waitForFunction(() => window.log.includes('due') || window.log.length > 3, null, { timeout: 7000 }).catch(() => {});
  await settle(page);
  const state = await get(page);
  check(9, 'accept concede analytics e marketing', state?.categories.analytics === true && state?.categories.marketing === true, state);
  check(9, 'accept lascia false una categoria non proposta', state?.categories.preferences === false, state?.categories);
  const log = await page.evaluate(() => window.log);
  check(6, 'ordine del documento, con attesa dello script esterno', log[0] === 'esterno' && log[1] === 'linea:1', log);
  check(6, 'data-legal-type="module"', log.includes('modulo:true'), log);
  check(6, 'più categorie: servono tutte, e ora ci sono', log.includes('due'), log);
  check(6, "una categoria sconosciuta lascia l'elemento bloccato", !log.includes('sconosciuta'), log);
  const el = await page.evaluate(() => ({ s: document.getElementById('esterno')?.outerHTML, f: document.querySelector('iframe[data-legal-service="video"]')?.outerHTML }));
  check(6, 'elementi attivati con data-legal-activated, altri attributi conservati', /data-legal-activated/.test(el.s) && /data-prova="1"/.test(el.s) && /data-legal-activated/.test(el.f) && / src="https:\/\/video\.example/.test(el.f), el);
  const copies = await page.evaluate(() => ({ ls: localStorage.getItem('legal-consent'), ck: document.cookie.split('; ').find((c) => c.startsWith('legal_consent='))?.slice(14) }));
  check(9, 'localStorage e cookie con lo stesso contenuto', !!copies.ls && !!copies.ck && eq(JSON.parse(copies.ls), JSON.parse(decodeURIComponent(copies.ck))), copies);
  const ck = (await context.cookies()).find((c) => c.name === 'legal_consent');
  const days = ck ? (ck.expires - Date.now() / 1000) / 86400 : 0;
  check(9, 'cookie Path=/, SameSite=Lax, Secure, circa 6 mesi', ck?.path === '/' && ck.sameSite === 'Lax' && ck.secure && days > 178 && days < 186, ck && { ...ck, days });
  check(9, 'policy ricavata da updated, id e at validi', state?.policy === '2026-12-01' && state.id?.length >= 6 && !Number.isNaN(Date.parse(state.at)) && /Z$/.test(state.at), state);

  // Revoca
  await page.evaluate(() => (document.cookie = '_stat_abc=1; Path=/'));
  await page.locator('#riapri').click();
  await settle(page);
  check(4, 'reopen su un link apre le scelte senza navigare', !page.url().includes('#x') && (await page.locator('[data-legal-action="reject"]:visible').count()) > 0);
  external.length = 0;
  const reload = page.waitForEvent('load', { timeout: 4000 }).then(() => true, () => false);
  await page.locator('[data-legal-action="reject"]:visible').first().click();
  check(11, 'revocare ricarica la pagina', await reload);
  await settle(page);
  check(11, 'cookie dichiarati cancellati, niente parte dopo la revoca', !(await page.evaluate(() => document.cookie)).includes('_stat_') && external.length === 0 && eq(await page.evaluate(() => window.log), []));
  check(9, 'la revoca resta dopo il ricaricamento', eq(sorted((await get(page))?.categories), cats(false, false, false)));
  await context.close();

  // Consenso dal segnaposto e API
  ({ context, page, external } = await open());
  await page.locator('[data-legal-placeholder="video"] [data-legal-action="accept"]').evaluate((b) => b.click());
  await settle(page);
  check(4, 'accept con una categoria concede solo quella', eq(sorted((await get(page))?.categories), cats(false, false, true)));
  await page.evaluate(() => window.legalConsent.set({ analytics: true, necessary: false, inventata: true }));
  await settle(page);
  check(10, 'set() aggiorna, non tocca necessary, ignora ciò che non conosce', eq((({ necessary, preferences, analytics, marketing, ...x }) => ({ necessary, preferences, analytics, marketing, x }))((await get(page)).categories), { ...cats(false, true, true), x: {} }));
  check(10, 'has() e legal:consent a ogni scelta', await page.evaluate(() => window.legalConsent.has('analytics') && !window.legalConsent.has('preferences') && window.ev.filter(([n]) => n === 'legal:consent').length === 2));
  await context.close();

  // Chiudere
  ({ context, page } = await open());
  if (await page.locator('[data-legal="cookie-banner"] [data-legal-action="close"]').count()) {
    await action(page, 'close');
    check(4, 'close equivale a reject', eq(sorted((await get(page))?.categories), cats(false, false, false)));
  }
  await context.close();
  ({ context, page } = await open());
  if (await page.locator('[data-legal="cookie-banner"] [data-legal-action="settings"]').count()) {
    await action(page, 'settings');
    await settle(page);
    const prefs = await page.evaluate(() => [...document.querySelectorAll('[data-legal="cookie-preferences"] input[data-legal-category]')].map((i) => [i.dataset.legalCategory, i.checked, i.disabled]));
    check(5, 'nelle preferenze solo necessary è spuntata, e disabilitata', prefs.length > 1 && prefs.every(([c, on, off]) => (c === 'necessary' ? on && off : !on)), prefs);
    check(5, 'le preferenze elencano solo le categorie usate', !prefs.some(([c]) => c === 'preferences'), prefs);
    await page.keyboard.press('Escape');
    await settle(page);
    check(4, 'Esc nelle preferenze non è una scelta', (await get(page)) === null && (await page.locator('[data-legal="cookie-banner"]').isVisible()));
  }
  await context.close();

  // Stati già salvati
  const iso = (d) => new Date(Date.now() - d * 864e5).toISOString();
  const saved = (o = {}) => JSON.stringify({ v: '0.1', id: 'a1b2c3d4', at: iso(1), policy: '2026-12-01', categories: cats(false, true, false), ...o });
  const cases = [
    ['scelta valida riletta', { ls: saved() }, true],
    ['basta il cookie', { ck: saved() }, true],
    ['vince la copia più recente', { ls: saved({ at: iso(5), categories: cats(false, false, false) }), ck: saved() }, true],
    ['scaduta dopo 6 mesi', { ls: saved({ at: iso(190) }) }, null],
    ['policy cambiata', { ls: saved({ policy: '2026-01-01' }) }, null],
    ['JSON rotto', { ls: '{"v":' }, null],
    ['senza categories', { ls: JSON.stringify({ v: '0.1', id: 'a', at: iso(1), policy: '2026-12-01' }) }, null],
    ['solo true è un consenso', { ls: saved({ categories: { analytics: 'true', marketing: 1 } }) }, false],
  ];
  await Promise.all(cases.map(async ([name, arg, expected]) => {
    const o = await open({
      fn: ({ ls, ck }) => {
        if (window.top !== window) return;
        if (ls) localStorage.setItem('legal-consent', ls);
        if (ck) document.cookie = `legal_consent=${encodeURIComponent(ck)}; Path=/`;
      },
      arg,
    });
    const s = await get(o.page);
    check(9, name, expected === null ? s === null : s?.categories.analytics === expected && s.categories.necessary === true && s.categories.marketing === false, s);
    await o.context.close();
  }));

  // Indirizzi pericolosi
  ({ context, page } = await open());
  await page.evaluate(() => {
    const f = document.createElement('iframe');
    f.title = 'x';
    f.setAttribute('data-legal-category', 'marketing');
    f.setAttribute('data-legal-service', 'x');
    f.setAttribute('data-legal-src', "javascript:void(parent.log.push('codice'))");
    document.body.append(f);
    window.legalConsent.set({ marketing: true });
  });
  await settle(page);
  check(6, 'data-legal-src con javascript: rifiutato', !(await page.evaluate(() => window.log)).includes('codice'), undefined, true);
  await context.close();
} finally {
  await browser.close();
}
console.log(`\n${passed} superate, ${failed} no, ${advised} avvisi`);
process.exitCode = failed ? 1 : 0;

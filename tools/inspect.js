/*!
 * data-legal inspect 0.1 · CC-BY-4.0 · https://github.com/sitoanorma/data-legal
 *
 * Riepilogo di quello che una pagina dichiara con lo standard data-legal, e dei problemi di markup.
 * Uso: incolla questo file nella console del browser sulla pagina da controllare, oppure `node tools/validate.mjs pagina.html`.
 * Controlla solo il markup: non dice se il sito rispetta la legge né se si comporta come dichiara.
 * error = un DEVE della specifica non rispettato; warning = un DOVREBBE, o qualcosa da guardare a mano.
 */
(() => {
  const VOCAB = {
    'data-legal': ['cookie-banner', 'cookie-preferences', 'cookie-policy', 'privacy-policy', 'accessibility-statement', 'whistleblowing', 'terms', 'legal-notes', 'company-info', 'cookie-declaration'],
    'data-legal-action': ['accept', 'reject', 'settings', 'save', 'close', 'reopen'],
    'data-legal-category': ['necessary', 'preferences', 'analytics', 'marketing'],
    'data-legal-src': null,
    'data-legal-service': null,
    'data-legal-type': null,
    'data-legal-activated': null,
    'data-legal-placeholder': null,
    'data-legal-field': ['name', 'legal-form', 'vat', 'tax-code', 'address', 'rea', 'capital', 'pec', 'email', 'phone'],
    'data-legal-form': ['contact', 'newsletter', 'order', 'booking', 'quote', 'signup', 'other'],
    'data-legal-consent': ['privacy', 'newsletter', 'marketing', 'profiling', 'third-parties'],
  };
  const PRIVATE_OK = ['data-legal', 'data-legal-field', 'data-legal-form', 'data-legal-consent'];
  const CATS = VOCAB['data-legal-category'];

  // Tutta la pagina, compresi gli shadow DOM aperti (un banner può stare lì).
  const everything = [];
  (function walk(root) {
    for (const el of root.querySelectorAll('*')) {
      everything.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  })(document);
  const $$ = (s) => everything.filter((el) => el.matches(s));

  const issues = [];
  const add = (level, code, section, message, el) => issues.push({ level, code, section, message, ...(el ? { el } : {}) });
  const error = (...a) => add('error', ...a);
  const warning = (...a) => add('warning', ...a);
  const words = (v) => (v || '').split(/\s+/).filter(Boolean);

  // Versione
  const metas = $$('meta[name="legal-standard"]');
  const version = metas[0]?.getAttribute('content') || null;
  if (!version) warning('version-missing', 2, 'Manca <meta name="legal-standard" content="0.1">.');
  else if (version !== '0.1') warning('version-unknown', 2, `Versione "${version}" non nota a questo strumento (conosce la 0.1).`);
  if (metas.length > 1) warning('version-multiple', 2, 'Più di un meta legal-standard.');

  // Vocabolario
  for (const el of everything) {
    for (const { name, value } of el.attributes) {
      if (name !== 'data-legal' && !name.startsWith('data-legal-')) continue;
      if (!(name in VOCAB)) {
        warning('attribute-unknown', 17, `Attributo riservato e sconosciuto "${name}".`, el);
        continue;
      }
      const known = VOCAB[name];
      if (!known) continue;
      const values = name === 'data-legal-category' ? words(value) : [value];
      if (!values.length) warning('value-unknown', 1, `${name} è vuoto.`, el);
      for (const v of values) {
        if (known.includes(v) || (PRIVATE_OK.includes(name) && v.startsWith('x-'))) continue;
        warning('value-unknown', 1, `Valore sconosciuto ${name}="${v}".`, el);
      }
    }
  }

  // Ruoli e banner
  const roles = {};
  for (const el of $$('[data-legal]')) (roles[el.getAttribute('data-legal')] ||= []).push(el);
  const banners = roles['cookie-banner'] || [];
  if (banners.length > 1) error('banner-multiple', 3, 'Più di un data-legal="cookie-banner" nella pagina.');
  for (const b of banners) {
    if (!['dialog', 'region'].includes(b.getAttribute('role')) && b.tagName !== 'DIALOG') error('banner-role', 3, 'Il banner deve avere role="dialog" o role="region".', b);
    if (!b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')) error('banner-label', 3, 'Banner senza aria-label o aria-labelledby.', b);
    const own = (a) => everything.some((el) => el.getAttribute('data-legal-action') === a && b.contains(el) && !(el.closest('[data-legal="cookie-preferences"]') && !el.closest('[data-legal="cookie-preferences"]').contains(b)));
    if (own('accept') && !own('reject')) error('reject-missing', 4, 'Il banner ha accept ma non reject allo stesso livello.', b);
  }

  // Comandi
  const actions = {};
  for (const el of $$('[data-legal-action]')) {
    const a = el.getAttribute('data-legal-action');
    (actions[a] ||= []).push(el);
    if (el.tagName !== 'BUTTON' && !(a === 'reopen' && el.tagName === 'A' && el.hasAttribute('href'))) error('action-element', 4, `data-legal-action="${a}" su <${el.tagName.toLowerCase()}>: usa <button>${a === 'reopen' ? ' o <a href>' : ''}.`, el);
  }
  if (!actions.reopen) warning('reopen-missing', 4, 'Nessun comando reopen nella pagina: dopo la prima scelta deve esserci, scritto dal sito o dal banner.');

  // Caselle. Si guarda l'attributo checked (lo stato di partenza), non la scelta fatta poi dalla persona.
  for (const el of $$('input[data-legal-category]')) {
    if (el.getAttribute('data-legal-category') !== 'necessary' && el.hasAttribute('checked')) error('category-prechecked', 5, `Casella "${el.getAttribute('data-legal-category')}" già spuntata.`, el);
  }
  for (const el of $$('input[data-legal-consent]')) {
    const c = el.getAttribute('data-legal-consent');
    if (el.hasAttribute('checked')) error('consent-prechecked', 8, `Casella di consenso "${c}" già spuntata.`, el);
    if (c !== 'privacy' && el.required) error('consent-required', 8, `Consenso facoltativo "${c}" reso obbligatorio.`, el);
  }

  // Elementi bloccati
  let state = null;
  try {
    state = window.legalConsent?.get?.() ?? null;
  } catch {
    /* un banner che fallisce non ferma il controllo */
  }
  const isBlocked = (el) => !['INPUT', 'BUTTON'].includes(el.tagName) && !['switch', 'checkbox'].includes(el.getAttribute('role'));
  const blocked = $$('[data-legal-category]').filter(isBlocked);
  const services = new Set();
  for (const el of blocked) {
    const tag = el.tagName.toLowerCase();
    const cats = words(el.getAttribute('data-legal-category'));
    // Inserito o attivato dopo una scelta che lo consente: src e type normali sono giusti.
    const active = el.hasAttribute('data-legal-activated') || (cats.length > 0 && !!state && cats.every((c) => state.categories?.[c] === true));
    if (cats.includes('necessary')) warning('necessary-blocked', 6, `<${tag}> marcato necessary: ciò che è tecnico non si blocca.`, el);
    const service = el.getAttribute('data-legal-service');
    if (service) services.add(service);
    else warning('service-missing', 6, `<${tag}> bloccato senza data-legal-service.`, el);
    if (tag === 'source') warning('source-marked', 6, 'data-legal-category su <source>: marca il <video> o l\'<audio>.', el);
    if (active) continue;
    if (tag === 'script' && (el.getAttribute('type') || '').trim().toLowerCase() !== 'text/plain') error('script-active', 6, 'Script con data-legal-category ma senza type="text/plain": parte subito.', el);
    if (tag !== 'script' && (/^\s*(?!about:blank)\S/.test(el.getAttribute('src') || '') || el.hasAttribute('srcset'))) error('src-active', 6, `<${tag}> con src e data-legal-category: carica subito, usa data-legal-src.`, el);
  }
  for (const el of $$('[data-legal-src]')) {
    const src = el.getAttribute('data-legal-src').replace(/[\u0000-\u0020]/g, '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(src) && !/^https?:/i.test(src)) error('src-scheme', 6, 'data-legal-src deve essere http, https o relativo.', el);
    if (!el.hasAttribute('data-legal-category')) error('category-missing', 6, 'data-legal-src senza data-legal-category: nessun consenso lo attiverà.', el);
  }
  for (const el of $$('noscript')) {
    // Con JavaScript attivo il contenuto di <noscript> è testo.
    const html = el.children.length ? el.innerHTML : el.textContent;
    if (/<iframe\b[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i.test(html) || /<img\b(?=[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\/)(?=[^>]*(\b(width|height)\s*=\s*["']?[01]\b|display\s*:\s*none))/i.test(html)) error('noscript-tracker', 6, 'Iframe o pixel remoto in <noscript>: parte senza consenso.', el);
  }

  // Dichiarazione dei servizi
  let declaration = null;
  const decl = roles['cookie-declaration'] || [];
  if (decl.length > 1) error('declaration-multiple', 3, 'Più di una cookie-declaration.');
  if (decl[0]) {
    try {
      declaration = JSON.parse(decl[0].textContent);
    } catch (e) {
      error('declaration-json', 12, 'La cookie-declaration non è JSON valido: ' + e.message, decl[0]);
    }
    if (declaration !== null || !issues.some((i) => i.code === 'declaration-json')) {
      const list = Array.isArray(declaration?.services) ? declaration.services : null;
      if (typeof declaration?.v !== 'string' || !list) error('declaration-fields', 12, 'La cookie-declaration deve avere v e services.', decl[0]);
      if (declaration?.updated !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(declaration.updated)) error('declaration-updated', 12, `updated deve essere una data AAAA-MM-GG, non "${declaration.updated}".`, decl[0]);
      const ids = new Set();
      for (const s of list || []) {
        if (!s || typeof s.id !== 'string' || typeof s.name !== 'string' || !CATS.includes(s.category)) error('declaration-service', 12, `Servizio senza id, name o una categoria valida: ${JSON.stringify(s)?.slice(0, 80)}.`, decl[0]);
        else ids.add(s.id);
      }
      if (list) for (const s of services) if (!ids.has(s)) warning('service-undeclared', 12, `Il servizio "${s}" è nella pagina ma non nella dichiarazione.`);
    }
  }

  // Dati dell'azienda
  const company = {};
  for (const el of $$('[data-legal-field]')) {
    const f = el.getAttribute('data-legal-field');
    if (!el.closest('[data-legal="company-info"]')) warning('field-outside', 7, `Campo "${f}" fuori da data-legal="company-info": alcuni strumenti lo ignorano.`, el);
    company[f] ||= el.textContent.trim().replace(/\s+/g, ' ');
  }

  const count = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.length]));
  console.group('%cdata-legal ' + (version || '(versione non dichiarata)'), 'font-weight:bold;color:#1a56db');
  console.log('Ruoli:', count(roles));
  console.log('Comandi:', count(actions));
  console.log('Elementi bloccati:', blocked.length, '· attivati:', $$('[data-legal-activated]').length, '· servizi:', [...services]);
  console.log('Moduli:', $$('[data-legal-form]').map((f) => f.getAttribute('data-legal-form')));
  console.log("Dati dell'azienda:", company);
  if (declaration) console.log('Dichiarazione:', declaration);
  console.log('Stato del consenso:', state, window.legalConsent ? '' : '(nessuna API window.legalConsent)');
  if (issues.length) {
    const errors = issues.filter((i) => i.level === 'error').length;
    console.group(`%c${errors} errori, ${issues.length - errors} avvisi`, 'color:#b42318');
    for (const i of issues) console[i.level === 'error' ? 'error' : 'warn'](`${i.code}: ${i.message} (sezione ${i.section})`, ...(i.el ? [i.el] : []));
    console.groupEnd();
  } else console.log('%cNessun problema di markup trovato.', 'color:#067647');
  console.groupEnd();
  return {
    version,
    roles: Object.keys(roles),
    actions: Object.keys(actions),
    services: [...services],
    company,
    state,
    issues: issues.map(({ el, ...i }) => i),
  };
})();

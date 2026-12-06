/*!
 * data-legal inspect 0.1 · CC-BY-4.0 · https://github.com/sitoanorma/data-legal
 *
 * Riepilogo di quello che una pagina dichiara con lo standard data-legal, e dei problemi di markup.
 * Uso: incolla questo file nella console del browser sulla pagina da controllare.
 * Controlla solo il markup: non dice se il sito rispetta la legge né se si comporta come dichiara.
 */
(() => {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const issues = [];
  const warn = (msg, el) => issues.push(el ? [msg, el] : [msg]);
  const CATS = ['necessary', 'preferences', 'analytics', 'marketing'];
  const ACTIONS = ['accept', 'reject', 'settings', 'save', 'close', 'reopen'];
  const FIELDS = ['name', 'legal-form', 'vat', 'tax-code', 'address', 'rea', 'capital', 'pec', 'email', 'phone'];

  const version = document.querySelector('meta[name="legal-standard"]')?.content || null;
  if (!version) warn('Manca <meta name="legal-standard" content="0.1"> (sezione 2).');

  // Ruoli
  const roles = {};
  for (const el of $$('[data-legal]')) (roles[el.dataset.legal] ||= []).push(el);
  const banners = roles['cookie-banner'] || [];
  if (banners.length > 1) warn('Più di un data-legal="cookie-banner" nella pagina (sezione 3).');
  for (const b of banners) {
    if (!b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')) warn('Banner senza aria-label o aria-labelledby (sezione 3).', b);
  }

  // Comandi
  const actions = {};
  for (const el of $$('[data-legal-action]')) {
    const a = el.dataset.legalAction;
    (actions[a] ||= []).push(el);
    if (!ACTIONS.includes(a)) warn(`Comando sconosciuto "${a}".`, el);
    const ok = el.tagName === 'BUTTON' || (a === 'reopen' && el.tagName === 'A');
    if (!ok) warn(`data-legal-action="${a}" su <${el.tagName.toLowerCase()}>: usa <button> (sezione 4).`, el);
  }
  if (banners.length && !actions.reject) warn('Il banner non ha un comando reject (sezione 4).');
  if (!actions.reopen) warn('Nessun comando reopen: dopo la scelta deve esserci in ogni pagina (sezione 4).');

  // Caselle delle preferenze e dei moduli
  for (const el of $$('input[data-legal-category]')) {
    const c = el.dataset.legalCategory;
    if (c !== 'necessary' && el.checked) warn(`Casella "${c}" già spuntata (sezione 5).`, el);
  }
  for (const el of $$('input[data-legal-consent]')) {
    if (el.checked) warn(`Casella di consenso "${el.dataset.legalConsent}" già spuntata (sezione 8).`, el);
    if (el.dataset.legalConsent !== 'privacy' && el.required) warn(`Consenso facoltativo "${el.dataset.legalConsent}" reso obbligatorio (sezione 8).`, el);
  }

  // Elementi bloccati
  const blocked = $$('[data-legal-category]:not(input):not(button)');
  const services = new Set();
  for (const el of blocked) {
    for (const c of el.dataset.legalCategory.split(/\s+/)) if (!CATS.includes(c)) warn(`Categoria sconosciuta "${c}".`, el);
    if (el.dataset.legalService) services.add(el.dataset.legalService);
    else if (!el.hasAttribute('data-legal-activated')) warn('Elemento bloccato senza data-legal-service (sezione 6).', el);
    if (el.tagName === 'IFRAME' && el.getAttribute('src') && !el.hasAttribute('data-legal-activated')) warn('Iframe con src e data-legal-category: carica subito, usa data-legal-src (sezione 6).', el);
  }

  // Dichiarazione dei servizi
  let declaration = null;
  const decl = roles['cookie-declaration'] || [];
  if (decl.length > 1) warn('Più di una cookie-declaration (sezione 12).');
  if (decl[0]) {
    try {
      declaration = JSON.parse(decl[0].textContent);
      const ids = new Set((declaration.services || []).map((s) => s.id));
      for (const s of services) if (!ids.has(s)) warn(`Il servizio "${s}" è usato nella pagina ma non è nella dichiarazione (sezione 12).`);
    } catch (e) {
      warn('La cookie-declaration non è JSON valido: ' + e.message, decl[0]);
    }
  }

  // Dati dell'azienda
  const company = {};
  for (const el of $$('[data-legal-field]')) {
    const f = el.dataset.legalField;
    if (!FIELDS.includes(f)) warn(`Campo sconosciuto "${f}".`, el);
    else company[f] ||= el.textContent.trim();
  }

  const state = window.legalConsent?.get?.() ?? null;

  console.group('%cdata-legal ' + (version || '(versione non dichiarata)'), 'font-weight:bold;color:#1a56db');
  console.log('Ruoli:', Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, v.length])));
  console.log('Comandi:', Object.fromEntries(Object.entries(actions).map(([k, v]) => [k, v.length])));
  console.log('Elementi bloccati:', blocked.length, '· attivati:', $$('[data-legal-activated]').length, '· servizi:', [...services]);
  console.log('Moduli:', $$('[data-legal-form]').map((f) => f.dataset.legalForm));
  console.log('Dati dell\'azienda:', company);
  if (declaration) console.log('Dichiarazione:', declaration);
  console.log('Stato del consenso:', state, window.legalConsent ? '' : '(nessuna API window.legalConsent)');
  if (issues.length) {
    console.group(`%c${issues.length} problemi`, 'color:#b42318');
    for (const i of issues) console.warn(...i);
    console.groupEnd();
  } else console.log('%cNessun problema di markup trovato.', 'color:#067647');
  console.groupEnd();
  return { version, roles: Object.keys(roles), actions: Object.keys(actions), services: [...services], company, state, issues: issues.map((i) => i[0]) };
})();

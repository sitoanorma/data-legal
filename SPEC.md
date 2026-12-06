# Specifica `data-legal` 0.1

**Stato:** bozza stabile · **Versione:** 0.1 · **Aggiornata:** 2026-12-06 · **Licenza:** [CC BY 4.0](LICENSE)
English: [SPEC.en.md](SPEC.en.md)

`data-legal` è un vocabolario di attributi HTML per marcare le parti «legali» di un sito web: banner dei cookie,
preferenze, link alle informative, dati dell'azienda, moduli e script o iframe che aspettano il consenso.

Serve a tre cose:

1. **Chi costruisce il sito** (persona, tema, plugin, generatore con IA) ha un modo standard di scrivere queste parti.
2. **Gli strumenti** (scanner, estensioni del browser, agenti AI) le trovano senza indovinare dai testi.
3. **Il banner** sa quali elementi bloccare e come rispondere ai comandi, chiunque l'abbia scritto.

> **Lo standard dichiara, non certifica.** Chi lo legge confronta quello che il sito dichiara con quello che il sito fa
> davvero (cookie e richieste prima del consenso e dopo il rifiuto). Una dichiarazione falsa è un'incongruenza, non una
> prova di conformità. Usare `data-legal` non rende un sito conforme a nessuna norma.

## Indice

1. [Convenzioni](#1-convenzioni)
2. [Versione](#2-versione)
3. [Ruoli: `data-legal`](#3-ruoli-data-legal)
4. [Comandi: `data-legal-action`](#4-comandi-data-legal-action)
5. [Categorie: `data-legal-category`](#5-categorie-data-legal-category)
6. [Elementi bloccati fino al consenso](#6-elementi-bloccati-fino-al-consenso)
7. [Dati dell'azienda: `data-legal-field`](#7-dati-dellazienda-data-legal-field)
8. [Moduli: `data-legal-form`, `data-legal-consent`](#8-moduli-data-legal-form-data-legal-consent)
9. [Stato del consenso](#9-stato-del-consenso)
10. [API ed eventi in pagina](#10-api-ed-eventi-in-pagina)
11. [Revoca](#11-revoca)
12. [Dichiarazione dei servizi](#12-dichiarazione-dei-servizi)
13. [Google Consent Mode v2](#13-google-consent-mode-v2)
14. [Accessibilità](#14-accessibilità)
15. [Indicazioni per gli strumenti](#15-indicazioni-per-gli-strumenti)
16. [Compatibilità](#16-compatibilità)
17. [Attributi riservati](#17-attributi-riservati)
18. [Implementazioni](#18-implementazioni)
19. [Verso la 1.0](#19-verso-la-10)

## 1. Convenzioni

- **DEVE**, **NON DEVE**, **DOVREBBE**, **PUÒ** hanno il significato di MUST, MUST NOT, SHOULD, MAY della
  [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).
- **Sito**: chi scrive l'HTML (persona, tema, plugin, generatore). **Banner**: lo script che gestisce il consenso.
  **Strumento**: chi legge la pagina senza modificarla (scanner, estensione, agente).
- Tutti i valori sono in minuscolo, con parole separate da trattini. Dove un attributo ammette più valori, sono separati
  da spazi.
- Un valore sconosciuto DEVE essere ignorato dagli strumenti, non trattato come errore.

## 2. Versione

```html
<meta name="legal-standard" content="0.1">
```

Il sito DOVREBBE dichiarare la versione nell'`<head>`. Il banner che segue lo standard PUÒ aggiungere il meta se manca.

## 3. Ruoli: `data-legal`

Un attributo, un valore: che cosa è l'elemento.

| Valore | Elemento | Regole |
| --- | --- | --- |
| `cookie-banner` | contenitore del banner dei cookie | Uno per pagina. `role="dialog"` (con `aria-modal` solo se blocca la pagina) o `role="region"`, sempre con `aria-label` o `aria-labelledby`. |
| `cookie-preferences` | pannello delle preferenze per categoria | Dentro il banner o a parte. |
| `cookie-policy` | link alla cookie policy, o la pagina stessa | Sulla pagina: sul contenitore principale (`<main>` o `<article>`). |
| `privacy-policy` | link o pagina dell'informativa privacy | Come sopra. |
| `accessibility-statement` | link o pagina della dichiarazione di accessibilità | Come sopra. |
| `whistleblowing` | link o pagina della procedura di segnalazione (D.Lgs. 24/2023) | Come sopra. |
| `terms` | condizioni d'uso o di vendita | Come sopra. |
| `legal-notes` | note legali | Come sopra. |
| `company-info` | blocco con i dati dell'azienda, di solito nel footer | Contiene i campi della [sezione 7](#7-dati-dellazienda-data-legal-field). `<address>` è l'elemento consigliato. |
| `cookie-declaration` | `<script type="application/json">` con l'elenco dei servizi | Vedi [sezione 12](#12-dichiarazione-dei-servizi). Al massimo uno per pagina. |

```html
<footer>
  <a href="/privacy/" data-legal="privacy-policy">Privacy policy</a>
  <a href="/cookie/" data-legal="cookie-policy">Cookie policy</a>
</footer>
```

## 4. Comandi: `data-legal-action`

Sui comandi del banner, delle preferenze e dei segnaposto. L'elemento DEVE essere un `<button>`, mai un `<div>` o uno
`<span>` cliccabile. Unica eccezione: `reopen` PUÒ stare su un link (`<a href="…">`), perché nel footer è spesso un link
tra gli altri; il banner DEVE intercettarne il clic.

| Valore | Effetto |
| --- | --- |
| `accept` | Accetta tutte le categorie. Con `data-legal-category` sullo stesso elemento accetta **solo** le categorie indicate e lascia le altre come sono. |
| `reject` | Rifiuta tutto tranne `necessary`. |
| `settings` | Apre le preferenze. |
| `save` | Salva le categorie scelte nelle preferenze. |
| `close` | Chiude il banner senza consenso: equivale a `reject`. Vale solo al primo livello (il banner), non dentro le preferenze. |
| `reopen` | Riapre le scelte. DEVE esistere in ogni pagina dopo la prima scelta. |

Chiudere il pannello delle preferenze (X, tasto Esc) senza decidere NON DEVE cambiare la scelta: torna al banner, o alla
scelta già fatta se il pannello è stato aperto con `reopen`. Per questo comando non c'è un valore di `data-legal-action`.

```html
<div data-legal="cookie-banner" role="dialog" aria-labelledby="cb-title">
  <h2 id="cb-title">Cookie</h2>
  <p>Usiamo cookie tecnici e, con il tuo consenso, cookie di analisi. <a href="/cookie/" data-legal="cookie-policy">Cookie policy</a></p>
  <button type="button" data-legal-action="reject">Rifiuta</button>
  <button type="button" data-legal-action="settings">Personalizza</button>
  <button type="button" data-legal-action="accept">Accetta</button>
</div>
```

## 5. Categorie: `data-legal-category`

`necessary` · `preferences` · `analytics` · `marketing`

| Categoria | Che cosa comprende | Consenso |
| --- | --- | --- |
| `necessary` | strumenti tecnici: sessione, carrello, sicurezza, memoria della scelta sui cookie | non richiesto |
| `preferences` | funzionalità scelte dall'utente: lingua, tema, contenuti personalizzati | richiesto |
| `analytics` | misurazione del pubblico non anonimizzata | richiesto |
| `marketing` | pubblicità, profilazione, pixel, embed di terze parti che tracciano (video, mappe, social) | richiesto |

Dove compare:

- sulle **caselle** delle preferenze: `<input type="checkbox" data-legal-category="analytics">`. Le caselle NON DEVONO
  essere spuntate in partenza, tranne `necessary`, spuntata e disabilitata. Al posto della casella PUÒ esserci un
  interruttore con `role="switch"` e `aria-checked`;
- sugli **elementi bloccati** (script, iframe): [sezione 6](#6-elementi-bloccati-fino-al-consenso);
- sui comandi `accept` dei segnaposto: [sezione 4](#4-comandi-data-legal-action).

Le preferenze DOVREBBERO elencare solo le categorie usate dal sito (dai servizi dichiarati e dagli elementi marcati),
più `necessary`.

## 6. Elementi bloccati fino al consenso

### Script

```html
<!-- esterno -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics"
        data-legal-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
<!-- in linea -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics">
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date()); gtag('config', 'G-XXXX');
</script>
```

- `type="text/plain"` impedisce al browser di eseguirlo. Il banner, dopo il consenso a **tutte** le categorie indicate,
  ricrea lo `<script>`: senza `type`, o con il valore di `data-legal-type` (per esempio `module`), e con `src` preso da
  `data-legal-src`.
- Uno script `text/plain` con `src` non viene scaricato: il banner PUÒ accettarlo come `data-legal-src`, che ha comunque
  la precedenza. Il sito DOVREBBE usare `data-legal-src`.
- Il banner DEVE attivare gli script nell'ordine del documento, e attendere il caricamento di uno script esterno
  senza `async` prima di eseguire i successivi (gtag.js prima della sua configurazione).
- Gli attributi non propri dello standard (`async`, `defer`, `nonce`, `crossorigin`, `integrity`, `id`…) passano allo
  script ricreato.

### Iframe ed embed

```html
<iframe data-legal-category="marketing" data-legal-service="youtube" title="Video di presentazione"
        data-legal-src="https://www.youtube-nocookie.com/embed/VIDEO_ID" width="560" height="315"></iframe>
```

- L'iframe NON DEVE avere `src` finché manca il consenso: un iframe con `src` carica subito, qualunque altro attributo
  abbia. Il banner DOVREBBE segnalarlo in console.
- Finché manca il consenso il banner mostra al posto dell'iframe un segnaposto con il nome del servizio e un comando
  `accept` con le categorie dell'iframe (accetta solo quelle). Il segnaposto porta
  `data-legal-placeholder="<id servizio>"`.
- Le stesse regole valgono per `<img>`, `<video>`, `<audio>`, `<source>` ed `<embed>` marcati: niente `src`, il
  banner copia `data-legal-src` in `src` dopo il consenso.

### Regole comuni

- `data-legal-category` PUÒ contenere più categorie separate da spazi: servono **tutte**.
- `data-legal-service` DOVREBBE esserci sempre: è l'id stabile del servizio, uguale a quello della dichiarazione
  ([sezione 12](#12-dichiarazione-dei-servizi)). Id consigliati in [services.json](services.json).
- Un elemento attivato riceve `data-legal-activated`, così gli strumenti distinguono un elemento attivato dopo il
  consenso da uno mai bloccato.
- Il blocco degli script è richiesto anche con Google Consent Mode: Consent Mode da solo non impedisce le richieste.

## 7. Dati dell'azienda: `data-legal-field`

Dentro `data-legal="company-info"`, o ovunque nella pagina.

| Campo | Contenuto |
| --- | --- |
| `name` | ragione sociale o nome dell'attività |
| `legal-form` | forma giuridica come scritta nel registro: `S.r.l.`, `S.p.A.`, `S.n.c.`, `S.a.s.`, `ditta individuale`… |
| `vat` | partita IVA (solo cifre, con o senza prefisso `IT`) |
| `tax-code` | codice fiscale, se diverso dalla partita IVA |
| `address` | sede legale |
| `rea` | numero REA con la provincia (`MI-1234567`) |
| `capital` | capitale sociale, con l'indicazione «i.v.» se versato |
| `pec` | indirizzo PEC |
| `email` | email di contatto |
| `phone` | telefono |

```html
<address data-legal="company-info">
  <span data-legal-field="name">Rossi</span> <span data-legal-field="legal-form">S.r.l.</span> ·
  P.IVA <span data-legal-field="vat">01234567890</span> ·
  Sede legale <span data-legal-field="address">Via Roma 1, 20121 Milano (MI)</span> ·
  REA <span data-legal-field="rea">MI-1234567</span> ·
  Capitale sociale <span data-legal-field="capital">10.000 € i.v.</span> ·
  PEC <span data-legal-field="pec">rossi@pec.it</span>
</address>
```

Il valore è il testo dell'elemento. Su un link (`<a href="mailto:…">`, `<a href="tel:…">`) vale il testo, non l'`href`.

## 8. Moduli: `data-legal-form`, `data-legal-consent`

- Sul `<form>`: `data-legal-form` = `contact` · `newsletter` · `order` · `booking` · `quote` · `signup` · `other`.
- Sulle caselle di consenso: `data-legal-consent` = `privacy` · `newsletter` · `marketing` · `profiling` ·
  `third-parties`.
  - NON DEVONO essere spuntate in partenza.
  - `privacy` indica la presa visione dell'informativa (o il consenso, dove serve); le altre sono consensi facoltativi e
    NON DEVONO essere obbligatorie per inviare il modulo.

```html
<form data-legal-form="contact" method="post" action="/contatti">
  <label>Email <input type="email" name="email" required></label>
  <label><input type="checkbox" name="privacy" required data-legal-consent="privacy">
    Ho letto l'<a href="/privacy/" data-legal="privacy-policy">informativa privacy</a></label>
  <label><input type="checkbox" name="newsletter" data-legal-consent="newsletter">
    Voglio ricevere la newsletter (facoltativo)</label>
  <button type="submit">Invia</button>
</form>
```

## 9. Stato del consenso

Il banner conserva la scelta **solo sul sito**, in due copie con lo stesso contenuto:

- `localStorage["legal-consent"]`: il JSON;
- cookie di prima parte `legal_consent`: lo stesso JSON codificato con `encodeURIComponent`; `Path=/`,
  `SameSite=Lax`, `Secure` in https, durata 6 mesi.

```json
{ "v": "0.1", "id": "a1b2c3d4", "at": "2026-11-28T10:00:00Z", "policy": "2026-11-01",
  "categories": { "necessary": true, "preferences": false, "analytics": false, "marketing": false } }
```

| Campo | Significato |
| --- | --- |
| `v` | versione dello standard |
| `id` | identificativo casuale della scelta, per ritrovarla nel registro locale del sito se ne tiene uno. Non DEVE identificare la persona. |
| `at` | data e ora della scelta, ISO 8601 in UTC |
| `policy` | versione della cookie policy accettata. Se il sito non la indica, vale `updated` della dichiarazione dei servizi, altrimenti una stringa vuota. |
| `categories` | le quattro categorie, sempre tutte, con `necessary: true` |

Validità:

- la scelta scade **6 mesi di calendario dopo `at`**, anche se `localStorage` la conserva ancora;
- se `policy` è diversa dalla versione attuale della cookie policy, la scelta va richiesta di nuovo;
- se le due copie non coincidono vale la più recente (`at`).

Lo stato non DEVE essere inviato a server terzi. Il sito PUÒ registrarlo sul proprio server per dimostrare il consenso.

Il cookie `legal_consent` e la chiave `legal-consent` sono strumenti tecnici (`necessary`): il banner DOVREBBE mostrarli
nel pannello tra i necessari; la dichiarazione dei servizi PUÒ elencarli.

## 10. API ed eventi in pagina

```js
window.legalConsent.get()          // stato (sezione 9) o null se non c'è una scelta valida
window.legalConsent.has('analytics') // true solo se c'è una scelta valida e la categoria è accettata
window.legalConsent.set({ analytics: true }) // aggiorna le categorie indicate e salva
window.legalConsent.reset()        // cancella la scelta e mostra di nuovo il banner
window.legalConsent.open()         // apre le preferenze
```

| Evento (su `document`) | Quando | `detail` |
| --- | --- | --- |
| `legal:ready` | una volta, quando il banner è pronto, anche senza una scelta | lo stato o `null` |
| `legal:consent` | a ogni scelta (accetta, rifiuta, salva, `set`) | lo stato |

```js
function avvia(stato) { if (stato && stato.categories.analytics) caricaStatistiche(); }
if (window.legalConsent) avvia(window.legalConsent.get());
else document.addEventListener('legal:ready', (e) => avvia(e.detail), { once: true });
document.addEventListener('legal:consent', (e) => avvia(e.detail));
```

## 11. Revoca

Uno script già eseguito non si può fermare. Quando la persona toglie un consenso già dato, il banner:

1. cancella i cookie di prima parte dichiarati per le categorie negate (nella [dichiarazione](#12-dichiarazione-dei-servizi);
   `*` nel nome vale come qualunque sequenza di caratteri);
2. ricarica la pagina, così gli script di quelle categorie non girano più. Il ricaricamento PUÒ essere disattivato dal
   sito, che allora si occupa di fermare i servizi.

## 12. Dichiarazione dei servizi

Un elenco leggibile dai programmi dei servizi che il sito usa: lo stesso contenuto della tabella della cookie policy.

```html
<script type="application/json" data-legal="cookie-declaration">
{ "v": "0.1", "updated": "2026-11-01",
  "services": [
    { "id": "google-analytics", "name": "Google Analytics 4", "category": "analytics",
      "provider": "Google Ireland Ltd", "country": "IE", "transfer": "US (Data Privacy Framework)",
      "purpose": "Statistiche di visita",
      "cookies": [{ "name": "_ga", "duration": "2 anni" }, { "name": "_ga_*", "duration": "2 anni" }],
      "storage": [],
      "policy": "https://policies.google.com/privacy" } ] }
</script>
```

| Campo | Obbligatorio | Significato |
| --- | --- | --- |
| `v` | sì | versione dello standard |
| `updated` | sì | data dell'ultima modifica (`AAAA-MM-GG`); vale come versione della cookie policy se il sito non ne indica un'altra |
| `services[].id` | sì | id del servizio, uguale a `data-legal-service` |
| `services[].name` | sì | nome leggibile |
| `services[].category` | sì | una delle quattro categorie |
| `services[].provider` | no | chi fornisce il servizio |
| `services[].country` | no | paese del fornitore (ISO 3166-1 alpha-2) |
| `services[].transfer` | no | trasferimenti fuori dallo SEE e loro base |
| `services[].purpose` | no | finalità |
| `services[].cookies[]` | no | `name` (con `*` come jolly), `duration`, `purpose` facoltativo |
| `services[].storage[]` | no | altro spazio nel browser: `type` (`localStorage`, `sessionStorage`, `indexedDB`), `name`, `purpose` |
| `services[].policy` | no | URL dell'informativa del fornitore |

Schema JSON: [schema/cookie-declaration.schema.json](schema/cookie-declaration.schema.json).

## 13. Google Consent Mode v2

Facoltativo. Il banner che lo supporta invia `gtag('consent', 'default', …)` prima di ogni tag Google e
`gtag('consent', 'update', …)` a ogni scelta, con questa associazione:

| Categoria | Segnali |
| --- | --- |
| `analytics` | `analytics_storage` |
| `marketing` | `ad_storage`, `ad_user_data`, `ad_personalization` |
| `preferences` | `functionality_storage`, `personalization_storage` |
| — | `security_storage` sempre `granted` |

Consent Mode non sostituisce il blocco degli script ([sezione 6](#6-elementi-bloccati-fino-al-consenso)).

## 14. Accessibilità

Banner e preferenze fanno parte della pagina e DEVONO rispettare le [WCAG 2.2](https://www.w3.org/TR/WCAG22/) livello AA:

- comandi raggiungibili da tastiera in ordine logico e focus visibile;
- quando il banner si apre, il focus va al banner; quando si chiude, torna dov'era;
- contrasto sufficiente e testo ingrandibile al 200% senza perdere comandi;
- nessun blocco della pagina senza un modo per uscire;
- `accept` e `reject` con la **stessa evidenza**: stessa forma, dimensione e livello (niente «Rifiuta» come link);
- iframe e segnaposto con un `title` o un'etichetta che dica che cosa contengono.

## 15. Indicazioni per gli strumenti

- Cerca prima gli attributi `data-legal`, poi la bozza `data-sa-*`, poi i testi. Indica da dove viene ogni risultato.
- Confronta sempre la dichiarazione con il comportamento: cookie e richieste prima di ogni scelta, dopo `reject` e dopo
  `accept`. Un servizio che lavora prima del consenso, o non dichiarato, è un'incongruenza da segnalare.
- Riconosci `legal_consent` e `legal-consent` come tecnici.
- Non considerare conforme un sito per la sola presenza degli attributi.

## 16. Compatibilità

La bozza precedente usava `data-sa-*` (`data-sa-consent-ui`, `data-sa-action`, `data-sa-form`, `data-sa-consent`). Gli
strumenti DOVREBBERO continuare a leggerla; se una pagina ha entrambe, vale `data-legal`. I siti nuovi NON DOVREBBERO
usarla.

## 17. Attributi riservati

Gli attributi che iniziano con `data-legal` sono riservati allo standard. Oltre a quelli già descritti:

| Attributo | Chi lo scrive | Significato |
| --- | --- | --- |
| `data-legal-type` | sito | `type` dello script da ricreare (`module`) |
| `data-legal-activated` | banner | elemento attivato dopo il consenso |
| `data-legal-placeholder` | banner | segnaposto di un embed bloccato; valore = id del servizio |

Un'implementazione che ha bisogno di attributi propri DEVE usare un prefisso diverso (per esempio `data-lc-*`).

## 18. Implementazioni

| Progetto | Ruolo |
| --- | --- |
| [@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) | implementazione di riferimento del banner (JavaScript, nessuna dipendenza) |
| [@sitoanorma/astro](https://github.com/sitoanorma/astro), [@sitoanorma/next](https://github.com/sitoanorma/next) | componenti che scrivono il markup |
| [@sitoanorma/embed](https://github.com/sitoanorma/embed) | embed YouTube, Vimeo, Maps con segnaposto |
| [SitoANorma Cookie per WordPress](https://sitoanorma.it/wordpress/cookie/) | plugin WordPress |
| [Skill sitoanorma](https://github.com/sitoanorma/skills) | istruzioni per agenti AI |
| [SitoANorma](https://sitoanorma.it/) | scanner che legge lo standard |

Per aggiungere un'implementazione apri una pull request su questa tabella.

## 19. Verso la 1.0

Restano aperti:

- valori per altre pagine obbligatorie (`returns` per il recesso, `odr` per la risoluzione delle controversie online);
- un segnaposto fornito dal sito al posto di quello generato dal banner;
- regole di revisione del registro [services.json](services.json).

Le proposte si discutono nelle [issue](https://github.com/sitoanorma/data-legal/issues). Le modifiche alla specifica sono
elencate nel [CHANGELOG](CHANGELOG.md).

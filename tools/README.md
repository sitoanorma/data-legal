# Strumenti

Servono Node 22.18 o successivo e `npm install` nella radice del repository. Controllano la specifica, non la legge.

| Comando | Cosa fa |
| --- | --- |
| [inspect.js](inspect.js) nella console del browser | riepiloga ciò che la pagina aperta dichiara, con gli errori di markup |
| `npm run validate -- pagina.html dati.json` | gli stessi controlli su file HTML, più la validazione dei JSON con gli schemi. Esce con 1 se c'è un errore |
| `npm run banner -- percorso/banner.js` | prova un banner in Chrome, senza rete, con le regole delle sezioni 3, 4, 5, 6, 9, 10 e 11 |
| `npm test` | tutte le pagine e i JSON di [test/](../test/), la coerenza tra le due lingue, gli schemi e gli esempi |

`validate` legge il markup del file: gli script della pagina non girano, quindi non vede ciò che il banner aggiunge dopo. Per
quello usa `inspect.js` nella pagina aperta.

## Codici

Un **errore** è un obbligo della specifica non rispettato. Un **avviso** è una raccomandazione, o qualcosa da guardare a mano.

| Codice | Livello | Sezione | Significato |
| --- | --- | --- | --- |
| `version-missing` | avviso | 2 | manca il meta `legal-standard` |
| `version-unknown` | avviso | 2 | versione che lo strumento non conosce |
| `version-multiple` | avviso | 2 | più di un meta `legal-standard` |
| `attribute-unknown` | avviso | 17 | attributo `data-legal-*` che non esiste |
| `value-unknown` | avviso | 1 | valore fuori dagli elenchi, vuoto o con maiuscole |
| `banner-multiple` | errore | 3 | più di un `cookie-banner` |
| `banner-role` | errore | 3 | banner senza `role="dialog"` o `role="region"` |
| `banner-label` | errore | 3 | banner senza etichetta |
| `reject-missing` | errore | 4 | `accept` senza `reject` allo stesso livello |
| `action-element` | errore | 4 | comando su un elemento diverso da `<button>` |
| `reopen-missing` | avviso | 4 | nessun comando `reopen` nel markup: può aggiungerlo il banner |
| `category-prechecked` | errore | 5 | categoria facoltativa già spuntata |
| `consent-prechecked` | errore | 8 | consenso già spuntato in un modulo |
| `consent-required` | errore | 8 | consenso facoltativo obbligatorio |
| `script-active` | errore | 6 | script marcato senza `type="text/plain"` |
| `src-active` | errore | 6 | elemento marcato con `src` o `srcset`: carica subito |
| `src-scheme` | errore | 6 | `data-legal-src` con uno schema diverso da http(s) |
| `category-missing` | errore | 6 | `data-legal-src` senza categoria |
| `noscript-tracker` | errore | 6 | iframe o pixel remoto in `<noscript>` |
| `necessary-blocked` | avviso | 6 | elemento tecnico marcato come bloccato |
| `service-missing` | avviso | 6 | elemento bloccato senza `data-legal-service` |
| `source-marked` | avviso | 6 | attributi su `<source>` |
| `declaration-multiple` | errore | 3 | più di una dichiarazione |
| `declaration-json` | errore | 12 | dichiarazione che non è JSON |
| `declaration-fields` | errore | 12 | mancano `v` o `services` |
| `declaration-updated` | errore | 12 | `updated` che non è una data |
| `declaration-service` | errore | 12 | servizio senza `id`, `name` o categoria valida |
| `service-undeclared` | avviso | 12 | servizio usato nella pagina e assente dalla dichiarazione |
| `field-outside` | avviso | 7 | campo fuori da `company-info` |

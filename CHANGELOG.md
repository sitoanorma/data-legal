# Changelog

Modifiche alla specifica `data-legal`. Le versioni seguono il numero in `<meta name="legal-standard">`; le regole sono nella
[sezione 19](SPEC.md#19-versioni-ed-estensioni).

## 0.1 (bozza pubblica), revisione 2026-12-23

Prima pubblicazione del repository. Gli attributi sono quelli già usati dai pacchetti: chi segue la bozza precedente deve
guardare solo le voci **da controllare**.

Precisazioni:

- **da controllare** `data-legal-src` solo http, https o relativo; niente pixel o iframe in `<noscript>`; `<source>` sconsigliato;
- **da controllare** una categoria sconosciuta lascia l'elemento bloccato; `necessary` non si usa su un elemento bloccato;
- **da controllare** un banner con `accept` deve avere `reject` allo stesso livello; `accept` non concede categorie non proposte;
- **da controllare** `updated` della dichiarazione è consigliato, non più obbligatorio, e contiene solo una data;
- spazio nel browser: `cookies[].type`, equivalente a `storage[]`;
- ruolo sul link o sulla pagina, shadow DOM, campi dell'azienda dentro `company-info`;
- lettura di uno stato rotto o incompleto, durata diversa da 6 mesi, `set` e `reset`;
- caricamento di un solo contenuto su clic, senza salvare una scelta.

Sezioni nuove: conformità, versioni ed estensioni (valori privati con `x-`), registro dei servizi, sicurezza, privacy, rapporto con
Consent Mode, IAB TCF, Global Privacy Control e schema.org.

Strumenti: `vocabulary.json`, `tools/validate.mjs`, `tools/prova-banner.mjs`, codici e livelli in `tools/inspect.js`, pagine e JSON
di prova in `test/`.

Licenza: CC BY 4.0 al posto di CC0 1.0. Chi riusa specifica, esempi, schemi e registro cita la fonte.

Tolto da «Verso la 1.0» il valore per la piattaforma ODR: l'Unione europea l'ha chiusa il 20 luglio 2025.

## 0.1, revisione 2026-12-06

Mai pubblicata su GitHub, descritta nella documentazione di sitoanorma.it. Scrive le scelte già fatte dall'implementazione di
riferimento (`@sitoanorma/cookie-banner` 0.21):

- `accept` con `data-legal-category` accetta solo quelle categorie (segnaposto degli embed);
- `close` vale solo al primo livello; chiudere le preferenze non cambia la scelta;
- `reopen` ammesso anche su un link;
- più categorie separate da spazi su un elemento, servono tutte;
- `data-legal-type` per il `type` dello script ricreato; ordine del documento e attesa degli script esterni;
- iframe mai con `src` finché manca il consenso; regole per `img`, `video`, `audio`, `embed`;
- attributi riservati `data-legal-activated` e `data-legal-placeholder`;
- cookie `legal_consent` codificato con `encodeURIComponent`; scadenza a 6 mesi di calendario da `at`; vale la copia
  più recente; `policy` ricavata da `updated` se manca;
- `legalConsent.has()` ed evento `legal:ready`;
- sezione «Revoca»: cancellazione dei cookie dichiarati e ricaricamento;
- dichiarazione dei servizi: campi `purpose` e `storage`, `*` come jolly, JSON Schema;
- tabella categorie → segnali di Google Consent Mode v2;
- tipi di modulo `quote` e `signup`;
- registro dei servizi [services.json](services.json), strumento [tools/inspect.js](tools/inspect.js), esempi.

## 0.1, bozza del 2026-11-28

Primo testo. Sostituisce la bozza interna con attributi `data-sa-*`.

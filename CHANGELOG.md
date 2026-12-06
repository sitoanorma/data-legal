# Changelog

Modifiche alla specifica `data-legal`. Le versioni seguono il numero in `<meta name="legal-standard">`: dentro la stessa
versione si aggiungono solo precisazioni compatibili con le implementazioni esistenti.

## Non rilasciato

- Licenza cambiata da CC0 1.0 a CC BY 4.0: chi riusa specifica, esempi, schemi e registro deve citare la fonte.

## 0.1 — 2026-12-06 (bozza stabile)

Prima pubblicazione su GitHub. Rispetto alla bozza 0.1 del 2026-11-28 la specifica scrive le scelte già fatte
dall'implementazione di riferimento (`@sitoanorma/cookie-banner` 0.21):

- `accept` con `data-legal-category` accetta solo quelle categorie (segnaposto degli embed);
- `close` vale solo al primo livello; chiudere le preferenze non cambia la scelta;
- `reopen` ammesso anche su un link;
- più categorie separate da spazi su un elemento, servono tutte;
- `data-legal-type` per il `type` dello script ricreato; ordine del documento e attesa degli script esterni;
- iframe mai con `src` finché manca il consenso; regole per `img`, `video`, `audio`, `source`, `embed`;
- attributi riservati `data-legal-activated` e `data-legal-placeholder`;
- cookie `legal_consent` codificato con `encodeURIComponent`; scadenza a 6 mesi di calendario da `at`; vale la copia
  più recente; `policy` ricavata da `updated` se manca;
- `legalConsent.has()` ed evento `legal:ready`;
- sezione "Revoca": cancellazione dei cookie dichiarati e ricaricamento;
- dichiarazione dei servizi: campi `purpose` e `storage`, `*` come jolly, JSON Schema;
- tabella categorie → segnali di Google Consent Mode v2;
- tipi di modulo `quote` e `signup`;
- registro dei servizi [services.json](services.json), strumento [tools/inspect.js](tools/inspect.js), esempi.

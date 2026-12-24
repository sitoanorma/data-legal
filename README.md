<p align="center">
  <img src=".github/banner.svg" alt="data-legal: lo standard aperto per banner, consenso e dati legali" width="100%">
</p>

<p align="center">
  <a href="SPEC.md"><img alt="Specifica 0.1" src="https://img.shields.io/badge/specifica-0.1-1a56db"></a>
  <a href="LICENSE"><img alt="Licenza CC BY 4.0" src="https://img.shields.io/badge/licenza-CC_BY_4.0-1a56db"></a>
  <a href="https://sitoanorma.it/documentazione/sviluppo/standard-data-legal/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=data-legal"><img alt="Documentazione" src="https://img.shields.io/badge/docs-sitoanorma.it-1a56db"></a>
</p>

English: [README.en.md](README.en.md)

**`data-legal` è un vocabolario di attributi HTML per marcare le parti legali di un sito**: banner dei cookie,
comandi, script che aspettano il consenso, dati dell'azienda, moduli e link alle informative. Chi costruisce il sito le
scrive in un modo solo; banner, scanner, estensioni e agenti AI le trovano senza indovinare.

```html
<meta name="legal-standard" content="0.1">

<!-- Google Analytics parte solo dopo il consenso alla categoria "analytics" -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics"
        data-legal-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>

<!-- Il video resta un segnaposto finché non si accetta "marketing" -->
<iframe data-legal-category="marketing" data-legal-service="youtube" title="Presentazione"
        data-legal-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"></iframe>

<footer>
  <address data-legal="company-info">
    <span data-legal-field="name">Rossi S.r.l.</span> · P.IVA <span data-legal-field="vat">01234567890</span>
  </address>
  <a href="/privacy/" data-legal="privacy-policy">Privacy</a>
  <a href="/cookie/" data-legal="cookie-policy">Cookie</a>
  <a href="#" data-legal-action="reopen">Preferenze cookie</a>
</footer>
```

> Lo standard **dichiara, non certifica**: usarlo non rende un sito conforme. Chi lo legge confronta quello che il sito
> dichiara con quello che fa davvero.

**Stato: bozza pubblica 0.1.** Il vocabolario è già usato dai pacchetti SitoANorma, ma prima della 1.0 può cambiare. Non conosciamo
ancora implementazioni di altri: se ne scrivi una, le tue osservazioni pesano. Fa fede il testo italiano, l'inglese è completo.

## In una tabella

| Attributo | Dove | Valori |
| --- | --- | --- |
| `data-legal` | banner, pannello, link e pagine legali, dati aziendali, dichiarazione | `cookie-banner` `cookie-preferences` `cookie-policy` `privacy-policy` `accessibility-statement` `whistleblowing` `terms` `legal-notes` `company-info` `cookie-declaration` |
| `data-legal-action` | `<button>` del banner (anche `<a>` per `reopen`) | `accept` `reject` `settings` `save` `close` `reopen` |
| `data-legal-category` | script, iframe, caselle delle preferenze | `necessary` `preferences` `analytics` `marketing` |
| `data-legal-src` · `data-legal-type` | elementi bloccati | URL vero · `type` dello script |
| `data-legal-service` | elementi bloccati | id del servizio, vedi [services.json](services.json) |
| `data-legal-field` | dati dell'azienda | `name` `legal-form` `vat` `tax-code` `address` `rea` `capital` `pec` `email` `phone` |
| `data-legal-form` | `<form>` | `contact` `newsletter` `order` `booking` `quote` `signup` `other` |
| `data-legal-consent` | caselle di consenso | `privacy` `newsletter` `marketing` `profiling` `third-parties` |

Stato del consenso in `localStorage["legal-consent"]` e nel cookie `legal_consent`; API `window.legalConsent`
(`get` `has` `set` `reset` `open`); eventi `legal:ready` e `legal:consent`.

## Cosa c'è qui

| File | |
| --- | --- |
| [SPEC.md](SPEC.md) · [SPEC.en.md](SPEC.en.md) | la specifica completa, con conformità, sicurezza, privacy e rapporto con Consent Mode, TCF, GPC e schema.org |
| [vocabulary.json](vocabulary.json) | attributi e valori in un formato leggibile dai programmi |
| [examples/minimo.html](examples/minimo.html) | il minimo per un sito con Google Analytics |
| [examples/completo.html](examples/completo.html) | tutte le parti dello standard, con lo stato del consenso in diretta |
| [examples/banner-scritto-a-mano.html](examples/banner-scritto-a-mano.html) | un banner proprio scritto con gli attributi dello standard |
| [tools/](tools/README.md) | `inspect.js` da incollare nella console, un validatore per file HTML e JSON, una prova automatica per i banner |
| [test/](test/) | pagine e JSON validi e non validi, con l'esito atteso |
| [services.json](services.json) | registro degli id dei servizi (Google Analytics, Meta Pixel, YouTube…) con fornitore, cookie e domini |
| [schema/](schema/) | JSON Schema della dichiarazione dei servizi, dello stato del consenso e del registro. `policy.schema.json` è una prova, fuori dalla 0.1 |

## Come usarlo

**Con un banner già pronto.** [@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) è
l'implementazione di riferimento: un file JavaScript, senza dipendenze, gratuito.

```html
<script>window.legalConsentConfig = { policyVersion: '2026-12-01', cookiePolicyUrl: '/cookie/' };</script>
<script src="https://cdn.jsdelivr.net/npm/@sitoanorma/cookie-banner@0/dist/cookie-banner.min.js"></script>
```

Poi marca script e iframe come nell'esempio sopra. Per Astro, Next.js e WordPress ci sono componenti e plugin che
scrivono il markup da soli: vedi [Implementazioni](#implementazioni).

**Con un banner tuo.** Metti gli attributi sul tuo markup e segui le sezioni 6 (blocco), 9 (stato) e 10 (API) della
[specifica](SPEC.md). [examples/banner-scritto-a-mano.html](examples/banner-scritto-a-mano.html) mostra l'idea e
`npm run banner -- percorso/banner.js` prova il risultato in Chrome.

**Con un agente AI.** La skill [sitoanorma/skills](https://github.com/sitoanorma/skills) insegna lo standard a Claude
Code, Codex, Cursor e agli altri agenti: `npx skills add sitoanorma/skills`.

**Per controllare una pagina.** Incolla [tools/inspect.js](tools/inspect.js) nella console del browser, passa i file a
`npm run validate -- pagina.html`, oppure fai il
[controllo gratuito su SitoANorma](https://sitoanorma.it/?utm_source=github&utm_medium=readme&utm_campaign=data-legal),
che legge lo standard e lo confronta con cookie e richieste reali.

## Implementazioni

| Progetto | |
| --- | --- |
| [@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) | banner di riferimento |
| [@sitoanorma/astro](https://github.com/sitoanorma/astro) · [@sitoanorma/next](https://github.com/sitoanorma/next) | componenti per Astro e Next.js |
| [@sitoanorma/embed](https://github.com/sitoanorma/embed) | YouTube, Vimeo e Maps con segnaposto |
| [SitoANorma Cookie](https://sitoanorma.it/wordpress/cookie/?utm_source=github&utm_medium=readme&utm_campaign=data-legal) | plugin WordPress |
| [sitoanorma/skills](https://github.com/sitoanorma/skills) | skill per agenti AI |
| [SitoANorma](https://sitoanorma.it/?utm_source=github&utm_medium=readme&utm_campaign=data-legal) | scanner che legge lo standard |

Hai implementato lo standard? Aggiungiti con una pull request.

## Contribuire

Proposte, dubbi e nuovi servizi per il registro: [issue](https://github.com/sitoanorma/data-legal/issues) e
[CONTRIBUTING.md](CONTRIBUTING.md). Le modifiche sono nel [CHANGELOG](CHANGELOG.md).

## Licenza

Specifica, esempi, schemi e registro: [CC BY 4.0](LICENSE). Puoi usarli, copiarli, modificarli e implementarli anche a
fini commerciali, purché citi SitoANorma (Magazzini UFO) come fonte con un link a https://sitoanorma.it e indichi le modifiche.
La citazione riguarda chi ripubblica questi file. Per scrivere gli attributi in un sito, o un programma che li legge, non serve
nessuna citazione.

---

<p align="center">
  Uno standard aperto di <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=data-legal"><strong>SitoANorma</strong></a>,
  progetto di <a href="https://magazziniufo.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=data-legal">Magazzini UFO</a>.<br>
  Strumento tecnico, non consulenza legale.
</p>

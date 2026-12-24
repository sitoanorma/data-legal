<p align="center">
  <img src=".github/banner.svg" alt="data-legal: the open standard for cookie banners, consent and legal details" width="100%">
</p>

<p align="center">
  <a href="SPEC.en.md"><img alt="Spec 0.1" src="https://img.shields.io/badge/spec-0.1-1a56db"></a>
  <a href="LICENSE"><img alt="License CC BY 4.0" src="https://img.shields.io/badge/license-CC_BY_4.0-1a56db"></a>
</p>

Italiano: [README.md](README.md)

**`data-legal` is a vocabulary of HTML attributes for marking up the legal parts of a website**: cookie banner,
commands, scripts waiting for consent, company details, forms and links to policies. Site builders write them one way;
banners, scanners, extensions and AI agents find them without guessing.

```html
<meta name="legal-standard" content="0.1">

<!-- Google Analytics runs only after consent to "analytics" -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics"
        data-legal-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>

<!-- The video stays a placeholder until "marketing" is accepted -->
<iframe data-legal-category="marketing" data-legal-service="youtube" title="Intro"
        data-legal-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"></iframe>

<footer>
  <address data-legal="company-info">
    <span data-legal-field="name">Rossi S.r.l.</span> · VAT <span data-legal-field="vat">01234567890</span>
  </address>
  <a href="/privacy/" data-legal="privacy-policy">Privacy</a>
  <a href="/cookies/" data-legal="cookie-policy">Cookies</a>
  <a href="#" data-legal-action="reopen">Cookie preferences</a>
</footer>
```

> The standard **declares, it does not certify**: using it doesn't make a site compliant. Whoever reads it compares what
> the site declares with what it actually does.

**Status: public draft 0.1.** SitoANorma packages already use this vocabulary, but it may change before 1.0. We don't know of
implementations by others yet: if you write one, your remarks carry weight. The Italian text is normative; the English one is complete.

## At a glance

| Attribute | Where | Values |
| --- | --- | --- |
| `data-legal` | banner, panel, legal links and pages, company details, declaration | `cookie-banner` `cookie-preferences` `cookie-policy` `privacy-policy` `accessibility-statement` `whistleblowing` `terms` `legal-notes` `company-info` `cookie-declaration` |
| `data-legal-action` | banner `<button>`s (`<a>` allowed for `reopen`) | `accept` `reject` `settings` `save` `close` `reopen` |
| `data-legal-category` | scripts, iframes, preference checkboxes | `necessary` `preferences` `analytics` `marketing` |
| `data-legal-src` · `data-legal-type` | blocked elements | real URL · script `type` |
| `data-legal-service` | blocked elements | service id, see [services.json](services.json) |
| `data-legal-field` | company details | `name` `legal-form` `vat` `tax-code` `address` `rea` `capital` `pec` `email` `phone` |
| `data-legal-form` | `<form>` | `contact` `newsletter` `order` `booking` `quote` `signup` `other` |
| `data-legal-consent` | consent checkboxes | `privacy` `newsletter` `marketing` `profiling` `third-parties` |

Consent state in `localStorage["legal-consent"]` and the `legal_consent` cookie; `window.legalConsent` API
(`get` `has` `set` `reset` `open`); `legal:ready` and `legal:consent` events.

## What's here

| File | |
| --- | --- |
| [SPEC.en.md](SPEC.en.md) · [SPEC.md](SPEC.md) | the full specification, with conformance, security, privacy and relationship with Consent Mode, TCF, GPC and schema.org |
| [vocabulary.json](vocabulary.json) | machine-readable attributes and values |
| [examples/minimo.html](examples/minimo.html) | the minimum for a site with Google Analytics |
| [examples/completo.html](examples/completo.html) | every part of the standard, with live consent state |
| [examples/banner-scritto-a-mano.html](examples/banner-scritto-a-mano.html) | a hand-written banner using the attributes |
| [tools/](tools/README.md) | `inspect.js` to paste into the console, a validator for HTML and JSON files, an automated test for banners (in Italian) |
| [test/](test/) | valid and invalid pages and JSON, with the expected result |
| [services.json](services.json) | registry of service ids with provider, cookies and hosts |
| [schema/](schema/) | JSON Schemas for the service declaration, consent state and registry. `policy.schema.json` is an experiment, not part of 0.1 |

## How to use it

**With a ready-made banner.** [@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) is the reference
implementation: one JavaScript file, no dependencies, free.

```html
<script>window.legalConsentConfig = { policyVersion: '2026-12-01', cookiePolicyUrl: '/cookies/', lang: 'en' };</script>
<script src="https://cdn.jsdelivr.net/npm/@sitoanorma/cookie-banner@0/dist/cookie-banner.min.js"></script>
```

**With your own banner.** Put the attributes on your markup and follow sections 6 (blocking), 9 (state) and 10 (API)
of the [spec](SPEC.en.md). `npm run banner -- path/to/banner.js` tests the result in Chrome.

**With an AI agent.** The [sitoanorma/skills](https://github.com/sitoanorma/skills) skill teaches the standard to Claude
Code, Codex, Cursor and other agents: `npx skills add sitoanorma/skills`.

**To check a page.** Paste [tools/inspect.js](tools/inspect.js) into the browser console, or run
`npm run validate -- page.html`.

## Implementations

[@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) · [@sitoanorma/astro](https://github.com/sitoanorma/astro) ·
[@sitoanorma/next](https://github.com/sitoanorma/next) · [@sitoanorma/embed](https://github.com/sitoanorma/embed) ·
[SitoANorma Cookie for WordPress](https://sitoanorma.it/wordpress/cookie/) · [sitoanorma/skills](https://github.com/sitoanorma/skills) ·
[SitoANorma scanner](https://sitoanorma.it/). Implemented it? Add yourself with a pull request.

## License

Spec, examples, schemas and registry: [CC BY 4.0](LICENSE). You may use, copy, adapt and implement them, commercially too, as long as you credit SitoANorma (Magazzini UFO) with a link to https://sitoanorma.it and indicate changes.
Attribution concerns those who republish these files. Writing the attributes in a site, or a program that reads them, needs none.

---

<p align="center">
  An open standard by <a href="https://sitoanorma.it/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=data-legal"><strong>SitoANorma</strong></a>,
  a <a href="https://magazziniufo.it/">Magazzini UFO</a> project. A technical tool, not legal advice.
</p>

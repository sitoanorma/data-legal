# `data-legal` specification 0.1

**Status:** stable draft · **Version:** 0.1 · **Updated:** 2026-12-06 · **License:** [CC BY 4.0](LICENSE)
Italiano: [SPEC.md](SPEC.md) (the Italian text is the reference; this is a faithful translation)

`data-legal` is a vocabulary of HTML attributes for marking up the "legal" parts of a website: the cookie banner,
preferences, links to policies, company details, forms, and scripts or iframes waiting for consent.

It serves three purposes:

1. **Whoever builds the site** (person, theme, plugin, AI generator) gets a standard way to write these parts.
2. **Tools** (scanners, browser extensions, AI agents) find them without guessing from the text.
3. **The banner** knows which elements to block and how to respond to commands, whoever wrote it.

> **The standard declares, it does not certify.** Whoever reads it compares what the site declares with what the site
> actually does (cookies and requests before consent and after rejection). A false declaration is an inconsistency,
> not proof of compliance. Using `data-legal` does not make a site compliant with any law.

## Contents

1. [Conventions](#1-conventions)
2. [Version](#2-version)
3. [Roles: `data-legal`](#3-roles-data-legal)
4. [Commands: `data-legal-action`](#4-commands-data-legal-action)
5. [Categories: `data-legal-category`](#5-categories-data-legal-category)
6. [Elements blocked until consent](#6-elements-blocked-until-consent)
7. [Company details: `data-legal-field`](#7-company-details-data-legal-field)
8. [Forms: `data-legal-form`, `data-legal-consent`](#8-forms-data-legal-form-data-legal-consent)
9. [Consent state](#9-consent-state)
10. [In-page API and events](#10-in-page-api-and-events)
11. [Withdrawal](#11-withdrawal)
12. [Service declaration](#12-service-declaration)
13. [Google Consent Mode v2](#13-google-consent-mode-v2)
14. [Accessibility](#14-accessibility)
15. [Guidance for tools](#15-guidance-for-tools)
16. [Compatibility](#16-compatibility)
17. [Reserved attributes](#17-reserved-attributes)
18. [Implementations](#18-implementations)
19. [Towards 1.0](#19-towards-10)

## 1. Conventions

- **MUST**, **MUST NOT**, **SHOULD**, **MAY** are used as in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).
- **Site**: whoever writes the HTML (person, theme, plugin, generator). **Banner**: the script that manages consent.
  **Tool**: whatever reads the page without changing it (scanner, extension, agent).
- All values are lowercase, with words separated by hyphens. Where an attribute takes several values, they are separated
  by spaces.
- Tools MUST ignore unknown values rather than treat them as errors.

## 2. Version

```html
<meta name="legal-standard" content="0.1">
```

The site SHOULD declare the version in `<head>`. A conforming banner MAY add the meta if it is missing.

## 3. Roles: `data-legal`

One attribute, one value: what the element is.

| Value | Element | Rules |
| --- | --- | --- |
| `cookie-banner` | cookie banner container | One per page. `role="dialog"` (with `aria-modal` only if it blocks the page) or `role="region"`, always with `aria-label` or `aria-labelledby`. |
| `cookie-preferences` | per-category preferences panel | Inside the banner or separate. |
| `cookie-policy` | link to the cookie policy, or the page itself | On the page: on the main container (`<main>` or `<article>`). |
| `privacy-policy` | link to or page of the privacy notice | As above. |
| `accessibility-statement` | link to or page of the accessibility statement | As above. |
| `whistleblowing` | link to or page of the whistleblowing procedure (EU Directive 2019/1937) | As above. |
| `terms` | terms of use or sale | As above. |
| `legal-notes` | legal notice / imprint | As above. |
| `company-info` | block with the company details, usually in the footer | Holds the fields of [section 7](#7-company-details-data-legal-field). `<address>` is recommended. |
| `cookie-declaration` | `<script type="application/json">` listing the services | See [section 12](#12-service-declaration). At most one per page. |

```html
<footer>
  <a href="/privacy/" data-legal="privacy-policy">Privacy policy</a>
  <a href="/cookies/" data-legal="cookie-policy">Cookie policy</a>
</footer>
```

## 4. Commands: `data-legal-action`

On the commands of the banner, the preferences and the placeholders. The element MUST be a `<button>`, never a clickable
`<div>` or `<span>`. Only exception: `reopen` MAY be a link (`<a href="…">`), since in a footer it is often one link among
others; the banner MUST intercept its click.

| Value | Effect |
| --- | --- |
| `accept` | Accepts all categories. With `data-legal-category` on the same element it accepts **only** those categories and leaves the others unchanged. |
| `reject` | Rejects everything except `necessary`. |
| `settings` | Opens the preferences. |
| `save` | Saves the categories chosen in the preferences. |
| `close` | Closes the banner without consent: same as `reject`. Only at the first level (the banner), not inside the preferences. |
| `reopen` | Reopens the choices. MUST exist on every page after the first choice. |

Closing the preferences panel (X, Esc key) without deciding MUST NOT change the choice: it goes back to the banner, or to
the existing choice if the panel was opened with `reopen`. There is no `data-legal-action` value for this.

```html
<div data-legal="cookie-banner" role="dialog" aria-labelledby="cb-title">
  <h2 id="cb-title">Cookies</h2>
  <p>We use technical cookies and, with your consent, analytics cookies. <a href="/cookies/" data-legal="cookie-policy">Cookie policy</a></p>
  <button type="button" data-legal-action="reject">Reject</button>
  <button type="button" data-legal-action="settings">Customise</button>
  <button type="button" data-legal-action="accept">Accept</button>
</div>
```

## 5. Categories: `data-legal-category`

`necessary` · `preferences` · `analytics` · `marketing`

| Category | Covers | Consent |
| --- | --- | --- |
| `necessary` | technical tools: session, cart, security, memory of the cookie choice | not required |
| `preferences` | features chosen by the user: language, theme, personalised content | required |
| `analytics` | non-anonymised audience measurement | required |
| `marketing` | advertising, profiling, pixels, tracking third-party embeds (video, maps, social) | required |

Where it appears:

- on the preference **checkboxes**: `<input type="checkbox" data-legal-category="analytics">`. They MUST NOT be checked
  by default, except `necessary`, checked and disabled. A switch with `role="switch"` and `aria-checked` MAY replace the
  checkbox;
- on **blocked elements** (scripts, iframes): [section 6](#6-elements-blocked-until-consent);
- on placeholder `accept` commands: [section 4](#4-commands-data-legal-action).

Preferences SHOULD list only the categories the site uses (from declared services and marked elements), plus `necessary`.

## 6. Elements blocked until consent

### Scripts

```html
<!-- external -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics"
        data-legal-src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
<!-- inline -->
<script type="text/plain" data-legal-category="analytics" data-legal-service="google-analytics">
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date()); gtag('config', 'G-XXXX');
</script>
```

- `type="text/plain"` stops the browser from running it. After consent to **all** listed categories, the banner
  recreates the `<script>`: with no `type`, or with the value of `data-legal-type` (for example `module`), and with `src`
  taken from `data-legal-src`.
- A `text/plain` script with `src` is not downloaded: the banner MAY treat it as `data-legal-src`, which still takes
  precedence. Sites SHOULD use `data-legal-src`.
- The banner MUST activate scripts in document order, and wait for an external script without `async` to load before
  running the following ones (gtag.js before its configuration).
- Attributes not defined by the standard (`async`, `defer`, `nonce`, `crossorigin`, `integrity`, `id`…) are carried over
  to the recreated script.

### Iframes and embeds

```html
<iframe data-legal-category="marketing" data-legal-service="youtube" title="Intro video"
        data-legal-src="https://www.youtube-nocookie.com/embed/VIDEO_ID" width="560" height="315"></iframe>
```

- The iframe MUST NOT have `src` until consent is given: an iframe with `src` loads immediately, whatever other attributes
  it has. The banner SHOULD warn in the console.
- Until consent, the banner shows a placeholder in place of the iframe with the service name and an `accept` command
  carrying the iframe's categories (it accepts only those). The placeholder has `data-legal-placeholder="<service id>"`.
- The same rules apply to marked `<img>`, `<video>`, `<audio>`, `<source>` and `<embed>`: no `src`, the banner copies
  `data-legal-src` into `src` after consent.

### Common rules

- `data-legal-category` MAY hold several space-separated categories: **all** of them are required.
- `data-legal-service` SHOULD always be present: it is the stable service id, the same as in the declaration
  ([section 12](#12-service-declaration)). Recommended ids are in [services.json](services.json).
- An activated element gets `data-legal-activated`, so tools can tell an element activated after consent from one that
  was never blocked.
- Blocking is required even with Google Consent Mode: Consent Mode alone does not prevent requests.

## 7. Company details: `data-legal-field`

Inside `data-legal="company-info"`, or anywhere on the page. Field names come from Italian law (Civil Code art. 2250,
Legislative Decree 70/2003 art. 7) but fit most EU countries.

| Field | Content |
| --- | --- |
| `name` | company or business name |
| `legal-form` | legal form as registered: `S.r.l.`, `S.p.A.`, `GmbH`, `SAS`, `sole trader`… |
| `vat` | VAT number (with or without country prefix) |
| `tax-code` | tax code, if different from the VAT number |
| `address` | registered office |
| `rea` | business register number (Italian REA, with province: `MI-1234567`) |
| `capital` | share capital, noting if fully paid ("i.v.") |
| `pec` | certified email address (Italian PEC) |
| `email` | contact email |
| `phone` | phone |

```html
<address data-legal="company-info">
  <span data-legal-field="name">Rossi</span> <span data-legal-field="legal-form">S.r.l.</span> ·
  VAT <span data-legal-field="vat">01234567890</span> ·
  Registered office <span data-legal-field="address">Via Roma 1, 20121 Milano (MI)</span>
</address>
```

The value is the element's text. On a link (`<a href="mailto:…">`, `<a href="tel:…">`) the text counts, not the `href`.

## 8. Forms: `data-legal-form`, `data-legal-consent`

- On the `<form>`: `data-legal-form` = `contact` · `newsletter` · `order` · `booking` · `quote` · `signup` · `other`.
- On consent checkboxes: `data-legal-consent` = `privacy` · `newsletter` · `marketing` · `profiling` · `third-parties`.
  - They MUST NOT be checked by default.
  - `privacy` means acknowledging the privacy notice (or consent, where required); the others are optional consents
    and MUST NOT be required to submit the form.

```html
<form data-legal-form="contact" method="post" action="/contact">
  <label>Email <input type="email" name="email" required></label>
  <label><input type="checkbox" name="privacy" required data-legal-consent="privacy">
    I have read the <a href="/privacy/" data-legal="privacy-policy">privacy notice</a></label>
  <label><input type="checkbox" name="newsletter" data-legal-consent="newsletter">
    Send me the newsletter (optional)</label>
  <button type="submit">Send</button>
</form>
```

## 9. Consent state

The banner stores the choice **on the site only**, in two copies with the same content:

- `localStorage["legal-consent"]`: the JSON;
- first-party cookie `legal_consent`: the same JSON encoded with `encodeURIComponent`; `Path=/`, `SameSite=Lax`,
  `Secure` over https, 6 months.

```json
{ "v": "0.1", "id": "a1b2c3d4", "at": "2026-11-28T10:00:00Z", "policy": "2026-11-01",
  "categories": { "necessary": true, "preferences": false, "analytics": false, "marketing": false } }
```

| Field | Meaning |
| --- | --- |
| `v` | standard version |
| `id` | random id of the choice, to find it in the site's local log if it keeps one. It MUST NOT identify the person. |
| `at` | date and time of the choice, ISO 8601 in UTC |
| `policy` | cookie policy version accepted. If the site doesn't set it, the declaration's `updated` is used, otherwise an empty string. |
| `categories` | all four categories, always, with `necessary: true` |

Validity:

- the choice expires **6 calendar months after `at`**, even if `localStorage` still holds it;
- if `policy` differs from the current cookie policy version, the choice must be asked again;
- if the two copies differ, the most recent (`at`) wins.

The state MUST NOT be sent to third-party servers. The site MAY log it on its own server as proof of consent.

The `legal_consent` cookie and `legal-consent` key are technical (`necessary`): the banner SHOULD show them among the
necessary items; the service declaration MAY list them.

## 10. In-page API and events

```js
window.legalConsent.get()            // state (section 9) or null if there's no valid choice
window.legalConsent.has('analytics') // true only with a valid choice that accepts the category
window.legalConsent.set({ analytics: true }) // updates the given categories and saves
window.legalConsent.reset()          // clears the choice and shows the banner again
window.legalConsent.open()           // opens the preferences
```

| Event (on `document`) | When | `detail` |
| --- | --- | --- |
| `legal:ready` | once, when the banner is ready, even with no choice | the state or `null` |
| `legal:consent` | on every choice (accept, reject, save, `set`) | the state |

```js
function start(state) { if (state && state.categories.analytics) loadAnalytics(); }
if (window.legalConsent) start(window.legalConsent.get());
else document.addEventListener('legal:ready', (e) => start(e.detail), { once: true });
document.addEventListener('legal:consent', (e) => start(e.detail));
```

## 11. Withdrawal

A script that already ran can't be stopped. When a person withdraws a consent they gave, the banner:

1. deletes the first-party cookies declared for the denied categories (in the [declaration](#12-service-declaration);
   `*` in a name matches any sequence of characters);
2. reloads the page, so scripts of those categories no longer run. The site MAY turn off the reload, and then stops the
   services itself.

## 12. Service declaration

A machine-readable list of the services the site uses: the same content as the cookie policy table.

```html
<script type="application/json" data-legal="cookie-declaration">
{ "v": "0.1", "updated": "2026-11-01",
  "services": [
    { "id": "google-analytics", "name": "Google Analytics 4", "category": "analytics",
      "provider": "Google Ireland Ltd", "country": "IE", "transfer": "US (Data Privacy Framework)",
      "purpose": "Visit statistics",
      "cookies": [{ "name": "_ga", "duration": "2 years" }, { "name": "_ga_*", "duration": "2 years" }],
      "storage": [],
      "policy": "https://policies.google.com/privacy" } ] }
</script>
```

| Field | Required | Meaning |
| --- | --- | --- |
| `v` | yes | standard version |
| `updated` | yes | date of last change (`YYYY-MM-DD`); counts as cookie policy version if the site sets no other |
| `services[].id` | yes | service id, same as `data-legal-service` |
| `services[].name` | yes | human-readable name |
| `services[].category` | yes | one of the four categories |
| `services[].provider` | no | who provides the service |
| `services[].country` | no | provider's country (ISO 3166-1 alpha-2) |
| `services[].transfer` | no | transfers outside the EEA and their basis |
| `services[].purpose` | no | purpose |
| `services[].cookies[]` | no | `name` (`*` as wildcard), `duration`, optional `purpose` |
| `services[].storage[]` | no | other browser storage: `type` (`localStorage`, `sessionStorage`, `indexedDB`), `name`, `purpose` |
| `services[].policy` | no | URL of the provider's privacy notice |

JSON Schema: [schema/cookie-declaration.schema.json](schema/cookie-declaration.schema.json).

## 13. Google Consent Mode v2

Optional. A banner that supports it sends `gtag('consent', 'default', …)` before any Google tag and
`gtag('consent', 'update', …)` on every choice, with this mapping:

| Category | Signals |
| --- | --- |
| `analytics` | `analytics_storage` |
| `marketing` | `ad_storage`, `ad_user_data`, `ad_personalization` |
| `preferences` | `functionality_storage`, `personalization_storage` |
| — | `security_storage` always `granted` |

Consent Mode does not replace blocking ([section 6](#6-elements-blocked-until-consent)).

## 14. Accessibility

The banner and preferences are part of the page and MUST meet [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA:

- commands reachable by keyboard in a logical order, with visible focus;
- when the banner opens, focus moves to it; when it closes, focus returns where it was;
- sufficient contrast, and text zoomable to 200% without losing commands;
- no blocking of the page without a way out;
- `accept` and `reject` with **equal prominence**: same shape, size and level (no "Reject" as a text link);
- iframes and placeholders with a `title` or label saying what they contain.

## 15. Guidance for tools

- Look for `data-legal` attributes first, then the `data-sa-*` draft, then text. Report where each result came from.
- Always compare declaration and behaviour: cookies and requests before any choice, after `reject` and after `accept`.
  A service active before consent, or not declared, is an inconsistency to report.
- Treat `legal_consent` and `legal-consent` as technical.
- Never consider a site compliant just because the attributes are present.

## 16. Compatibility

The earlier draft used `data-sa-*` (`data-sa-consent-ui`, `data-sa-action`, `data-sa-form`, `data-sa-consent`). Tools
SHOULD keep reading it; if a page has both, `data-legal` wins. New sites SHOULD NOT use it.

## 17. Reserved attributes

Attributes starting with `data-legal` are reserved for the standard. Besides those described above:

| Attribute | Written by | Meaning |
| --- | --- | --- |
| `data-legal-type` | site | `type` of the script to recreate (`module`) |
| `data-legal-activated` | banner | element activated after consent |
| `data-legal-placeholder` | banner | placeholder of a blocked embed; value = service id |

An implementation that needs its own attributes MUST use a different prefix (for example `data-lc-*`).

## 18. Implementations

| Project | Role |
| --- | --- |
| [@sitoanorma/cookie-banner](https://github.com/sitoanorma/cookie-banner) | reference banner implementation (JavaScript, no dependencies) |
| [@sitoanorma/astro](https://github.com/sitoanorma/astro), [@sitoanorma/next](https://github.com/sitoanorma/next) | components that write the markup |
| [@sitoanorma/embed](https://github.com/sitoanorma/embed) | YouTube, Vimeo, Maps embeds with placeholder |
| [SitoANorma Cookie for WordPress](https://sitoanorma.it/wordpress/cookie/) | WordPress plugin |
| [sitoanorma skill](https://github.com/sitoanorma/skills) | instructions for AI agents |
| [SitoANorma](https://sitoanorma.it/) | scanner that reads the standard |

To add an implementation, open a pull request on this table.

## 19. Towards 1.0

Still open:

- values for other mandatory pages (`returns` for withdrawal from purchases, `odr` for online dispute resolution);
- a site-provided placeholder instead of the one generated by the banner;
- review rules for the [services.json](services.json) registry.

Proposals are discussed in the [issues](https://github.com/sitoanorma/data-legal/issues). Changes are listed in the
[CHANGELOG](CHANGELOG.md).

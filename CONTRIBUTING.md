# Contribuire a data-legal

Grazie! Lo standard è piccolo di proposito: ogni attributo in più è qualcosa che banner e strumenti devono capire.

*In English: open issues and pull requests in Italian or English. The Italian text is normative; if you can't write it, propose the
change in English and we will add the Italian.*

## Proposte alla specifica

1. Apri una [issue](https://github.com/sitoanorma/data-legal/issues) con il problema concreto (un sito, un banner, uno
   strumento che non sa come fare), non solo con la soluzione.
2. Se la proposta è accettata, la pull request modifica **insieme** `SPEC.md`, `SPEC.en.md`, `vocabulary.json`, gli schemi in
   `schema/` se servono e il `CHANGELOG.md`. Una regola nuova che si può controllare porta un caso in `test/`.
3. `npm install` e `npm test` devono passare: i test confrontano le due lingue, il vocabolario, gli schemi e gli esempi.
4. Se una modifica rompe le implementazioni esistenti cambia versione: le regole sono nella
   [sezione 19](SPEC.md#19-versioni-ed-estensioni).

Decide SitoANorma (Magazzini UFO), che mantiene il testo, e scrive il motivo nella issue. Una proposta sostenuta da
un'implementazione funzionante parte avvantaggiata.

## Nuovi servizi nel registro

Aggiungi una voce a [services.json](services.json) con almeno `id` (minuscolo con trattini), `name`, `category`,
`provider` e `policy`; se li conosci, `cookies` (con `days`, `0` se di sessione) e `hosts`. Aggiorna `updated`. Indica nella pull
request la fonte dei dati, cioè la documentazione del fornitore: non copiare elenchi di altri progetti, che hanno la loro licenza.
Un id già presente non si rinomina e non si riusa.

## Implementazioni

Hai scritto un banner, un plugin o uno strumento che segue lo standard? Aggiungilo alla tabella «Implementazioni» di
`README.md`, `README.en.md`, `SPEC.md` e `SPEC.en.md`, con le eccezioni che conosci. Per un banner allega l'esito di
`npm run banner` ([tools/README.md](tools/README.md)).

## Sicurezza

Un problema di sicurezza della specifica o degli strumenti non va in una issue pubblica: usa **Report a vulnerability** nella scheda
Security del repository.

## Licenza dei contributi

Contribuendo accetti che il tuo testo sia distribuito con la licenza [CC BY 4.0](LICENSE) del repository.

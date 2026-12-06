# Contribuire a data-legal

Grazie! Lo standard è piccolo di proposito: ogni attributo in più è qualcosa che banner e strumenti devono capire.

## Proposte alla specifica

1. Apri una [issue](https://github.com/sitoanorma/data-legal/issues) con il problema concreto (un sito, un banner, uno
   strumento che non sa come fare), non solo con la soluzione.
2. Se la proposta è accettata, la pull request modifica **insieme** `SPEC.md`, `SPEC.en.md`, gli schemi in `schema/` se
   servono e il `CHANGELOG.md`.
3. Una modifica che rompe le implementazioni esistenti cambia versione (`0.2`); le precisazioni compatibili restano
   nella versione corrente.

## Nuovi servizi nel registro

Aggiungi una voce a [services.json](services.json) con almeno `id` (minuscolo con trattini), `name`, `category`,
`provider` e `policy`; se li conosci, `cookies` (con `days`) e `hosts`. Indica nella pull request la fonte dei dati
(documentazione del fornitore). Il file deve restare valido per `schema/services.schema.json`.

## Implementazioni

Hai scritto un banner, un plugin o uno strumento che segue lo standard? Aggiungilo alla tabella "Implementazioni" di
`README.md` e `SPEC.md`.

## Lingua

Il testo di riferimento è quello italiano; la traduzione inglese va aggiornata nella stessa pull request.

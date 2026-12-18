# Urdu translation

The site is written in English. Urdu is applied at runtime by `src/i18n/translate.ts`, which swaps each English text node,
label and title for its Urdu from `src/i18n/ur.ts` while Urdu is on, and restores the English when it is switched off.

- `extract.cjs` lists every user-facing English string in `src` (needs `npm i @babel/parser @babel/traverse` in this folder).
- `keep.json` is the numbered list of strings. `tr/NN.txt` holds the Urdu, one `number<TAB>Urdu` per line.
- `extra.json` holds strings added after the main pass, and `build.py` holds animated headings (with ‹ › around accented words)
  and patterns with `{0}` placeholders.
- Run `python3 tools/i18n/build.py` from the repo root to regenerate `src/i18n/ur.ts`.

The Urdu was written by hand for this site, in a warm everyday register, with first-person lines kept gender-neutral where Urdu allows.
Please have a native speaker, ideally a counsellor, review the crisis and safety wording before launch.

# KYCure

**Find out why your government money is stuck, and fix it.**

**Live app: https://kycure-app.vercel.app** (works on any phone, in English, Tamil and Hindi)

Lakhs of Indians are eligible for and registered in schemes like PM-KISAN, pensions and scholarships, yet their payments fail because of small record problems: a name spelled differently on Aadhaar and the bank passbook, a different date of birth, a bank account that is not seeded with Aadhaar in the NPCI mapper, a dormant account, or pending eKYC.

Government portals (myScheme, SAMAVESH, Jugalbandi) help people *find* schemes. KYCure helps *after* that, when the money does not arrive:

- **Document cross-check.** Photograph Aadhaar, passbook, PAN, voter ID, ration card or land record. KYCure reads them on the phone, compares every record with Aadhaar, and explains each mismatch.
- **Status Decoder.** Paste, photograph or speak a portal message ("Aadhaar not seeded in NPCI", "Name mismatch", "Land Seeding: No") and get its meaning and next steps.
- **Fix plan.** Where to go, what to carry, and a ready request letter in English, Tamil or Hindi.
- **Family mode.** Check parents and grandparents in one place, the way volunteers help.
- **Private by design.** Static site, no server, no database. OCR runs in WebAssembly on the device, ID numbers are masked, photos are discarded.

## Our models

| Model | What it does | Built from |
|---|---|---|
| **NaamMatch** | Same person or not, and exactly what differs, for Indian names | Tamil/Devanagari transliteration, an Indian phonetic key, token alignment (initials, order, joined words), 19 features, 32-16 MLP trained with our own backprop + Adam |
| **Document reader** | Document type, name, DOB, gender, father's name; masks ID numbers | Tesseract (eng/tam/hin) in WebAssembly + our extractor and OCR fixes |
| **Cross-check engine** | Issues with severity, where to fix, what to carry, readiness score | Rules over NaamMatch results and confirmed facts |
| **Status Decoder** | Maps a status message to 13 explained causes | Character 3-4-gram TF-IDF written from scratch |

## Results

All from scripts in `core/experiments` (data is synthetic or rendered specimens; real-user accuracy is still to be measured).

**Name matching**, 10,000 pairs with names never seen in training:

| Method | F1 | AUC | Different father's initial caught |
|---|---|---|---|
| Exact match | 0.390 | n/a | 100% (recall only 24%) |
| Levenshtein | 0.747 | 0.799 | 22% |
| Jaro-Winkler (token-sorted) | 0.830 | 0.906 | 34% |
| Soundex word set | 0.890 | 0.896 | 23% |
| Our features + logistic regression | 0.974 | 0.994 | 87% |
| **NaamMatch** | **0.986** | **0.997** | **97%** |

**Document reading**, 160 specimen cards (half degraded like phone photos): type 159/160, name 91% clear / 90% photo-like, DOB 100% / 91%, ID masked 159/160, about 0.4 s per image on a laptop CPU.

**Status Decoder**, 42 messages worded differently from its patterns: 40/42 (keyword lookup 25/42); with OCR-style typos 39/42 (keyword 13/42); 6/6 unrelated messages rejected.

## Run it

```bash
cd core && npm install && npm test          # models and tests
npx tsx src/train-naam.ts                    # retrain NaamMatch
npx tsx experiments/eval-names.ts            # name matching vs baselines
python3 experiments/make-specimens.py && npx tsx experiments/eval-ocr.ts
npx tsx experiments/eval-decoder.ts

cd ../web && npm install && npm run dev      # http://localhost:3000
npm run build                                # static site in web/out
```

Deploy: import the repo on Vercel with **Root Directory = `web`**. No environment variables, no backend.

## Layout

```
core/   models, extraction, cross-check, decoder, letters, tests, experiments
web/    Next.js static PWA (English, Tamil, Hindi), on-device OCR in /public/ocr
```

KYCure is an independent tool, not a government service. It never asks for OTPs, passwords or money.

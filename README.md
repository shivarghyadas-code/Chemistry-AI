# Chemistry AI

A private chemistry teacher for an Android phone (made for an Oppo F31 Pro). It teaches chemistry from WBCHSE Class 11–12 and JEE/NEET up to BSc, BTech (engineering chemistry) and MSc (CSIR-NET, GATE, IIT-JAM), answers with Anthropic's Claude (your own API key) or Google's free Gemini, and works without an account or login.

## What it does
- **Ask**: type, speak (🎤) or photograph (📷) any chemistry question. Numericals come back as *Given → To find → Formula → Solution → Answer → Check*, with units at every step.
- **Teach me**: a one-to-one lesson on any topic — intuition, laws, worked examples, exceptions — with a check question after each part.
- **Reactions**: conversions ("convert X to Y"), "identify A, B, C" chains and name reactions — balanced equations with reagents over the arrow and conditions under it, the name of every compound, and the structures drawn.
- **Exam answer**: pick 1–5 marks and get the answer an examiner wants (WBCHSE board, or BSc/BTech/MSc university exams), with key words in bold and a list of where each mark comes from.
- **Quiz me**: pick a topic (the list follows your level). It asks one question at a time, marks your answer, explains mistakes and keeps score.
- **Check my work**: photograph your own written answer. It marks each line ✓/✗ (unbalanced equations, missing conditions, wrong structures…), gives the marks you'd get and shows the correct answer.
- **My PDFs** (up to 1 GB each): open a book, question paper or notes, flip to any page, pick up to 10 pages and tap *Solve all questions*, *Teach me*, *Explain*, *Short notes*, *Quiz me*, *Check my answers* or ask your own question. Only the pages you pick are sent to the AI (as pictures, so scanned books work). A PDF picked from Files stays where it is; a PDF shared from WhatsApp is copied into the app.
- Proper chemical equations ($\ce{}$ via KaTeX + mhchem), **real skeletal structures** drawn from SMILES (SmilesDrawer), and labelled diagrams (mechanisms, complexes, graphs, cells).
- **Periodic table** (offline): tap any element for its atomic mass, group/period/block and electronic configuration (NCERT values, including Cr, Cu, Gd and the other exceptions), plus *Ask about this element*.
- **Molar mass calculator** (offline): CuSO4.5H2O, K4[Fe(CN)6], Ca3(PO4)2 … with % by mass and the working; *Exam* values (Cl = 35.5, Cu = 63.5) or exact values.
- **Constants** (offline): R, F, Nₐ, h, k_B… and unit conversions (eV, cm⁻¹, L atm, cal).
- Four levels — **Class 11–12**, **JEE / NEET**, **BSc / BTech**, **MSc** — **বাংলা** answers (formulas, reagents and terms stay in English), light/dark mode, three text sizes.
- Share a question, a photo or a whole PDF to the app from WhatsApp, Gallery or a file manager, or select text anywhere and pick **Chemistry AI**.

## Private
- Chats, photos and PDFs are stored only on the phone. *Delete all chats* in Settings wipes them.
- The only thing sent anywhere is the question you ask, to the AI you chose (Claude or Gemini), to get the answer.
- The app needs only the internet permission. Camera, gallery and voice typing are done by the phone's own apps.

## One-time setup
1. Install `Chemistry-AI.apk` from the **download** branch or the latest Release.
2. Open the app → Settings, paste your key(s) → **Test key** → **Save**. The same Claude and Gemini keys as Physics AI work here.
   - Gemini (free): aistudio.google.com/apikey → **Create API key**.
   - Claude: console.anthropic.com → API keys (needs prepaid API credit, separate from a Claude.ai subscription). Pick Haiku (cheapest), Sonnet (best value, default) or Opus (strongest).
3. **Both at once:** save both keys and the app switches to **Both**. The AI you pick as first answers; if it can't (no credit, free limit used up, server busy) the other one answers automatically. Each answer has an **Ask Gemini too / Ask Claude too** button for a second opinion.

## Build
GitHub Actions builds the APK on every push to `main`. Add the repository secret `KEYSTORE_PASS` (any long password).
The first build makes a signing key, locks it with that password and saves it as `signing/release.jks.enc`,
so every later update installs over the old app.

Plain Android (Java) with no libraries. The screen is a local web page (`app/src/main/assets`) using bundled
KaTeX + mhchem, SmilesDrawer, marked and DOMPurify (MIT/Apache licences, see `assets/lib`).

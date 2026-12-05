# Chemistry AI

A private chemistry teacher for an Android phone (made for an Oppo F31 Pro). It teaches chemistry from WBCHSE Class 11–12 and JEE/NEET up to BSc, BTech (engineering chemistry) and MSc (CSIR-NET, GATE, IIT-JAM), answers with Anthropic's Claude (your own API key) or Google's free Gemini, and works without an account or login.

## What it does
- **Ask**: type, speak (🎤) or photograph (📷) any chemistry question. Numericals come back as *Given → To find → Formula → Solution → Answer → Check*, with units at every step.
- **Teach me**: a one-to-one lesson on any topic — intuition, laws, worked examples, exceptions — with a check question after each part.
- **Reactions**: conversions ("convert X to Y"), "identify A, B, C" chains and name reactions — balanced equations with reagents over the arrow and conditions under it, the name of every compound, and the structures drawn.
- **Exam answer**: pick 1–5 marks and get the answer an examiner wants (WBCHSE board, or BSc/BTech/MSc university exams), with key words in bold and a list of where each mark comes from.
- **Quiz me**: pick a topic (the list follows your level). It asks one question at a time, marks your answer, explains mistakes and keeps score.
- **Check answer sheet**: photograph your own written answer, or upload the whole answer sheet as a PDF. It marks each line ✓/✗ (unbalanced equations, missing conditions, wrong structures…), gives the marks you'd get and shows the correct answer.
- **Upload a PDF** (up to 1 GB): your scanned **answer sheet** → *Check my answer sheet* marks it like a board examiner (step-wise marks per question, balanced-equation rule, ½ mark off per spelling mistake, grammar corrections, marks table and total). Or a question paper / any question PDF → *Solve the questions*, *Explain it*, or ask your own question. The whole PDF (up to 30 pages) is sent at once, as pictures, so handwriting and scans work.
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

## Three AIs: Claude, ChatGPT and Gemini

Add any of the three keys in ⚙ Settings (Claude from console.anthropic.com, ChatGPT from platform.openai.com,
Gemini free from aistudio.google.com). With two or more keys the app uses **Auto**: it reads each question, decides
whether it is **easy** (explain, define, short doubts), **medium** (a normal problem, a lesson) or **hard** (long or
tricky problems, a photo of a question, checking answers), and gives it to **one AI** — by default easy → Gemini,
medium → ChatGPT, hard → Claude (change this in Settings). A lesson or quiz stays with the AI that started it; if an
AI fails, the next one answers. Each answer shows the level and which AI answered.

Optional: *Hardest problems → All AIs together* (all AIs solve it, the main AI compares their answers), or
*All together* for every question. You can also pick just one AI.

### Hardness level and teaching agents

Tap **🎯 Auto** (left of the modes) to say how hard your next question is — Easy, Medium or Hard — or let the app
decide. Each level has its own teaching agent:

- 🟢 **Quick tutor** (easy): short, simple explanation, one example, a check question.
- 🟡 **Step-by-step teacher** (medium): given/asked, method and why, every step with its reason, common mistake,
  one practice question.
- 🔴 **Expert solver** (hard): understand → plan → solve → verify independently → key insight. Uses the strongest
  model (Claude Opus / ChatGPT Best) unless turned off in Settings.

In Auto mode the level also chooses the AI (Easy/Medium/Hard rows in Settings).

### 📝 Question paper maker

Tap **📝 Question paper**: pick the WBCHSE pattern (Sem IV written paper with the official topic-wise marks, Sem III
MCQ paper, the full-syllabus paper, or any other full marks), optional chapters, all-compulsory or OR choices, and
answer key or paper only. The paper comes in board-booklet style (header, instructions, sections, right-aligned
marks, marks check) with new questions every time; **📄 Save as PDF** lays it out on A4 through Android's print screen.
You can also just type, e.g. "35 marks paper on Optics with answers".

**Booklet PDF:** every paper is saved as an A4 PDF booklet automatically — cover page with Q.B. Sl. No., Serial No.,
paper code and centre no., instructions and the examiner's marks cage; the numbers on every page; page x of y; answer
key on new pages. Write the Serial No. on your answer script (or tap *✍️ Check my answers*): in Check my work the app
finds that paper and marks your script against it, question by question.

### ⭐ Suggestion (exam-likely questions)

Tap **⭐ Suggestion**, then a Semester IV chapter (or **★ Full Sem IV suggestion**). The app lists the questions most
likely to come, written as in the paper, ranked ★★★ (must do) / ★★ / ★, only of the mark types that chapter carries in
the board's split (e.g. Application of Integrals: 2-mark and 4-mark). At JEE / BSc / MSc level the chips are that level's topics.

Low cost by design:
- **Free first:** the free Gemini key writes it whenever it is saved. Without Gemini: Claude Haiku first, then ChatGPT Terra,
  never Sonnet, Opus, Sol or Astra, with room for 7,000 tokens at most. Roughly ₹0.30 or less a chapter on Haiku.
- **Questions only:** answers only when you tap **✍️ Answers for ★★★** or **✍️ All answers** (answers are double-checked).
- **Saved:** tapping the same chapter again opens your saved suggestion free, with no AI used. **🆕 New set** asks for a different one.
- **WB board pattern:** at the Class 11–12 level, every Suggestion, Practice set and Question paper carries the app's WBCHSE board pack (`Board.java`): the official Semester IV syllabus with what is OUT, the exact marks split, and the question types the WB HS papers keep repeating — so all three AIs write West Bengal board questions, not CBSE ones. A typed chapter or "full syllabus" follows it too.
- **★ Whole Class XII:** a suggestion over both semesters in the old full-year HS style.

No one knows the real paper: a suggestion covers the common question types, so finish the chapter too.

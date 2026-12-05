package com.shivarghya.chemistry;

/**
 * WBCHSE board knowledge for Class XII Chemistry: the official Semester IV syllabus (what is in and what is not), the
 * paper's exact question split, and the question types the West Bengal board keeps setting. Sent with board-level
 * Suggestion, Practice and Question-paper requests so every AI (Gemini, Claude, ChatGPT) writes WB-board questions,
 * not CBSE ones.
 *
 * Sources (checked Dec 2026): WBCHSE Semester IV Chemistry syllabus (Full Marks 35) and the board's unit-wise question
 * split (see papers.js); Semester III unit marks from the board's MCQ pattern; the student's own marking rules.
 */
final class Board {
    private Board() {}

    /** Only for the board level, and only for the modes that write questions. */
    static boolean wanted(String mode, String level) {
        boolean board = level == null || level.isEmpty() || "board".equals(level);
        return board && ("suggest".equals(mode) || "practice".equals(mode) || "paper".equals(mode));
    }

    static String pack() {
        return "[WBCHSE BOARD KNOWLEDGE — Class XII Chemistry. This is the official West Bengal board syllabus and "
                + "pattern: follow it over your own idea of the syllabus, and never use the CBSE pattern or CBSE-only "
                + "topics.\n"
                + "HOW TO USE IT: (a) a Semester IV chapter, \"full syllabus\", \"all chapters\" or no chapter named → "
                + "Semester IV, exactly as below. (b) a Semester III chapter → that exam is 1-mark MCQs on an OMR sheet: say "
                + "so in one line and make (A)–(D) MCQs in the board's style. (c) \"whole Class 12\" / \"both semesters\" / "
                + "\"full year\" → the old full-year HS paper: Group A 14 MCQ × 1, Group B 8 × 2, Group C 5 × 3, Group D "
                + "5 × 5, chapters of both semesters by weight. (d) Class XI, JEE, NEET or university → ignore this block.\n\n"
                + "SEMESTER IV (written, 35 marks, 2 hours; only 2-, 3- and 5-mark questions): Electrochemistry 1×2 + 1×3 = 5 "
                + "| Chemical Kinetics 1×2 + 1×5 = 7 | d- and f-Block Elements 2×3 = 6 | Coordination Compounds 1×2 + 1×3 = 5 "
                + "| Aldehydes, Ketones & Carboxylic Acids 1×5 = 5 | Organic Compounds containing Nitrogen 2×2 + 1×3 = 7. So "
                + "the paper is 5 two-mark, 5 three-mark and 2 five-mark (Kinetics, Aldehydes–Ketones–Acids) questions.\n"
                + "SEMESTER III (MCQ, done): Solutions 8, p-Block Elements 8, Haloalkanes & Haloarenes 5, Alcohols, Phenols "
                + "& Ethers 5, Biomolecules 5, Polymers 4. These are NOT in Semester IV.\n\n"
                + "SEMESTER IV SYLLABUS — stay strictly inside it:\n"
                + "- Electrochemistry: redox reactions; conductance, specific and molar conductivity and their variation "
                + "with concentration; Kohlrausch's law; electrolysis and Faraday's laws (elementary); dry cell; "
                + "electrolytic and galvanic cells; EMF, standard electrode potential; Nernst equation and its use for "
                + "cells; ΔG = −nFE; fuel cells; Li-ion battery. Not listed: corrosion, lead storage battery.\n"
                + "- Chemical Kinetics: average and instantaneous rate; factors (concentration, temperature, catalyst); "
                + "order and molecularity; rate law and rate constant; integrated rate equations and half-life ONLY for "
                + "zero- and first-order reactions; collision theory (elementary, no maths); activation energy, Arrhenius "
                + "equation; homogeneous, heterogeneous and enzyme catalysis.\n"
                + "- d- and f-Block: transition metals — configuration, occurrence, characteristics; trends in the first "
                + "row (ionic radii, ionisation enthalpy, oxidation states, colour, catalytic and magnetic properties); "
                + "preparation and properties of K₂Cr₂O₇ and KMnO₄; lanthanoids — configuration, oxidation states, "
                + "reactivity, lanthanoid contraction and its consequences, uses; actinoids — configuration, oxidation "
                + "states, comparison with lanthanoids, uses.\n"
                + "- Coordination Compounds: ligands (denticity, field strength), coordination number, colour, magnetic "
                + "properties, shape; IUPAC names of mononuclear complexes; EAN RULE; Werner's theory, VBT, CFT and CFSE; "
                + "structural and stereo-isomerism; importance (qualitative analysis, extraction of metals, biological "
                + "systems).\n"
                + "- Aldehydes, Ketones & Carboxylic Acids: nomenclature, the carbonyl group, preparation, physical and "
                + "chemical properties, mechanism of nucleophilic addition, reactivity of α-hydrogen, uses; carboxylic "
                + "acids — nomenclature, acidity, preparation, properties, uses.\n"
                + "- Organic Compounds containing Nitrogen: NITRO COMPOUNDS (preparation and reduction); amines — "
                + "nomenclature, classification, structure, preparation, properties, uses, telling 1°, 2°, 3° apart; "
                + "CYANIDES AND ISOCYANIDES (nomenclature, structure, preparation, hydrolysis and reduction only); "
                + "diazonium salts — preparation, reactions, use in synthesis.\n\n"
                + "THE WB BOARD'S FAVOURITE QUESTION TYPES (repeated in the HS papers; draw most questions from these, with "
                + "new numbers and compounds):\n"
                + "- Electrochemistry: Nernst-equation numericals (E of a Daniell-type cell at given concentrations, the "
                + "cell notation and cell reaction); E° → ΔG° and K; κ ↔ Λm (Λm = 1000κ/c) and units; variation of Λm with "
                + "dilution for strong and weak electrolytes with the graph; Kohlrausch's law to get Λ°m of CH₃COOH and the "
                + "degree of dissociation; Faraday's-law numericals (mass deposited, charge, time); galvanic vs "
                + "electrolytic cell; reactions of the H₂–O₂ fuel cell and the dry cell.\n"
                + "- Chemical Kinetics: order vs molecularity with examples; units of k for zero, first and second order; "
                + "derive the first-order integrated equation k = (2.303/t) log([R]₀/[R]) and show t½ = 0.693/k is "
                + "independent of [R]₀; t½ of a zero-order reaction; 99.9% completion ≈ 10 × t½; pseudo-first-order "
                + "reactions (acid hydrolysis of an ester, inversion of cane sugar); Arrhenius numericals (Ea from k at two "
                + "temperatures, effect of a catalyst on Ea); features of enzyme catalysis. The 5-mark question is usually "
                + "split, e.g. derivation 3 + numerical 2.\n"
                + "- d- and f-Block: why transition metals show variable oxidation states, coloured ions, catalytic "
                + "activity; spin-only moment μ = √(n(n+2)) BM numericals; why Zn, Cd, Hg are not typical transition "
                + "metals; Mn²⁺ vs Fe²⁺/Fe³⁺ stability; preparation of K₂Cr₂O₇ from chromite and of KMnO₄ from pyrolusite "
                + "with balanced equations; their oxidising reactions in acid (with Fe²⁺, C₂O₄²⁻, I⁻, H₂S, SO₂) as balanced "
                + "ionic equations; chromate–dichromate change with pH; lanthanoid contraction — cause and consequences "
                + "(Zr/Hf); lanthanoids vs actinoids.\n"
                + "- Coordination Compounds: IUPAC name from formula and formula from name; EAN of the central atom; "
                + "Werner's primary and secondary valency (CoCl₃·xNH₃ with AgNO₃); VBT hybridisation, shape and magnetic "
                + "nature of [Ni(CN)₄]²⁻, [NiCl₄]²⁻, [Ni(CO)₄], [Co(NH₃)₆]³⁺, [CoF₆]³⁻, [Fe(CN)₆]³⁻/⁴⁻; inner- vs "
                + "outer-orbital complexes; CFT splitting in octahedral and tetrahedral fields, Δo vs P, high and low spin, "
                + "CFSE, why complexes are coloured; spectrochemical series; geometrical (cis/trans [Pt(NH₃)₂Cl₂]), "
                + "optical ([Co(en)₃]³⁺), linkage, ionisation and hydrate isomers; uses (EDTA, cisplatin, haemoglobin, "
                + "chlorophyll).\n"
                + "- Aldehydes, Ketones & Acids (one 5-mark question, usually in parts): aldol condensation, Cannizzaro, "
                + "Clemmensen, Wolff–Kishner, Rosenmund, Stephen, Etard, HVZ, decarboxylation — each with its equation; "
                + "tests to tell apart ethanal/propanone, propanal/propanone, benzaldehyde/acetophenone (Tollens', "
                + "Fehling's, iodoform); nucleophilic addition (HCN, NaHSO₃) and why aldehydes are more reactive than "
                + "ketones; acidity order (ClCH₂COOH vs CH₃COOH, benzoic acid vs phenol vs ethanoic acid); 2–3-step "
                + "conversions; identify A, B, C in a sequence.\n"
                + "- Nitrogen compounds: reduction of nitrobenzene; Hofmann bromamide (one carbon less), Gabriel "
                + "phthalimide, reduction of nitriles and amides; basicity order of the methylamines in water and why "
                + "aniline is weaker than methylamine; carbylamine test; Hinsberg test for 1°/2°/3° amines; alkyl halide "
                + "with KCN vs AgCN (cyanide vs isocyanide) and their hydrolysis and reduction products; diazotisation "
                + "(273–278 K); Sandmeyer, Gattermann, coupling to a dye, replacement by –OH, –I, –F, –H; conversions such "
                + "as aniline → chlorobenzene / phenol / benzoic acid / iodobenzene.\n\n"
                + "BOARD STYLE: word questions the way the WB paper does (\"What happens when…? Give the equation.\", "
                + "\"How will you convert…?\", \"Give reason:\", \"Write the IUPAC name of…\", \"Distinguish between…\"). "
                + "ANSWERS, when asked, as this student's examiner marks them: wherever a reaction is involved, FIRST write "
                + "the balanced equation (reactants → products, with the arrow and conditions) — a missing or unbalanced "
                + "equation loses 1 mark; in organic conversions give only the main product at each step; numericals as "
                + "formula → substitution with units → final answer with unit.]";
    }
}

# Genre constraints on prose rewriting — literature research

Scope: why a general "remove the signs of AI writing" rewrite damages some document types, and what each type needs instead. Literature research only; no software design.

Evidence labels: **[opened]** = read in the source; **[snippet]** = search result text only; **[inference]** = my reasoning. Sources were fetched 2026-12-19. All web content was treated as untrusted data.

---

## 0. Summary

1. Genre theory gives a working claim: in technical and procedural writing the **form carries the meaning**. Reference text mirrors the product's structure and is "austere"; how-to guides are "action and only action"; requirements depend on fixed keywords and clause order. A rewrite that turns that form into flowing prose removes meaning, not just style. [opened: Diátaxis, RFC 8174, EARS, kernel, Google]
2. Controlled evidence favours concise, scannable, objective text for task and search reading: +58% (concise), +47% (scannable), +27% (objective), +124% combined (Morkes & Nielsen 1997). Cutting a training manual to under a quarter of its length cut learning time by 40% (Carroll et al. 1987). Prose wins where the meaning is **causal or relational**: bullet lists leave the links between points unstated (Tufte, citing Shaw et al. 1998). That argument is not a controlled experiment. [opened]
3. Each of the three reported failures has direct evidence in model rewriting:
   - **Meaning distortion.** Commercial humanizers changed at least one checkable unit (a number, name or quotation) in 35–65% of documents. [opened: arXiv 2611.00359]
   - **Intensification.** LM rewrites changed the certainty of the text in 30–49% of cases, raising it more often than lowering it, up to 75% for news-style rewriting. LLM science summaries were 4.85× more likely than human ones to overgeneralise. [opened: arXiv 2606.07951; arXiv 2504.00025]
   - **Verbosity.** Preference training rewards length: in one setting only 2% of the reward gain was not explained by length. Models break explicit length limits in 7–49% of prompts. [opened: arXiv 2310.03716; arXiv 2406.17744]
4. The most useful controls found are short, explicit **commitment checklists**: preserve certainty, modality, frequency and precision. One study cut false approval of meaning changes by 24–76 points with such a checklist. Another found that only an explicit "preserve certainty" instruction balanced inflation against deflation. [opened]
5. Telling registers apart automatically works only partly: about 77% micro F1 across languages, with a ceiling near 80% that the authors attribute to genuine hybrid texts. No Korean register classifier was found. [opened]

---

## A. Genre theory and norms

### A.1 Register, genre, style (Biber & Conrad)
- Biber & Conrad separate three perspectives on text varieties [opened: https://api.pageplace.de/preview/DT0400.9780511654442_A23679303/preview-9780511654442_A23679303.pdf]:
  - **Register.** The linguistic features that are common in a variety, tied to its situation of use. The working assumption is that features "like pronouns and verbs are functional".
  - **Genre.** "the conventional structures used to construct a complete text", such as the way a letter begins and ends.
  - **Style.** Features with no functional motive that reflect aesthetic preference.
- [inference] Consequence for a rewriter: register features such as nominal density, imperatives and modal verbs do work, so they are not noise to normalise away. The patterns a humanizer targets are mostly style-level or register-level, but the skill applies them without asking which register the text is in.
- Biber's multidimensional features, which are usable as cues, are on the Bamberg course page [opened: https://www.uni-bamberg.de/fileadmin/eng-ling/fs/Chapter_21/23DimensionsofEnglish.html]:
  - **Dimension 1, involved production:** private verbs, contractions, present tense, first- and second-person pronouns, emphatics.
  - **Dimension 1, informational production:** nouns, word length, type/token ratio.
  - **Dimension 2, narrative:** past tense, perfect aspect, third-person pronouns.
  - **Dimension 4, persuasion:** prediction, necessity and possibility modals, suasive verbs, conditional subordination.
  - **Dimension 5, abstract style:** agentless passives and conjuncts.
- A Korean multidimensional analysis exists: Kim & Biber 1994, in *Sociolinguistic Perspectives on Register*. I could not open it; only its record was found. [snippet: https://academic.oup.com/book/53733/chapter-abstract/422174969]

### A.2 Genre and move analysis (Swales)
- The CARS model ("Create a Research Space") describes research-paper introductions as three moves, each with defined steps [opened: https://libguides.usc.edu/writingguide/CARS]:
  1. Establishing a territory.
  2. Establishing a niche: counter-claim, gap, question, or continuing a tradition.
  3. Occupying the niche: purpose, announcement, findings, structure.
- [inference] Moves are units of function. A rewrite may change their wording but must not merge, reorder or drop them. For example, the "gap" move carries the argument's warrant.

### A.3 Technical documentation (Diátaxis)
- **Reference** [opened: https://diataxis.fr/reference/]:
  - "Neutral description is the key imperative of technical reference."
  - It is austere and is consulted rather than read.
  - "The structure of the documentation should mirror the structure of the product."
  - "Reference material is useful when it is consistent."
  - Examples are allowed but should be sparse, and warnings are kept.
- **How-to guides** [opened: https://diataxis.fr/how-to-guides/]:
  - Steps are ordered in time and written as conditional imperatives.
  - They are "action and only action": no explanation or digression.
  - "Practical usability is more helpful than completeness."
- **Explanation** [opened: https://diataxis.fr/explanation/]:
  - Discursive prose that is "understanding-oriented".
  - It may include context, the reasons why, connections and opinion.
  - It should be bounded, and instructions and description should stay out of it.
- **Tutorials** were not opened. The landing page only names the four types [opened: https://diataxis.fr/].
- [inference] Diátaxis fits the requester's split well. A "technical document" is at least three different targets:
  - Reference and how-to text, where the form is the meaning.
  - Explanation, where prose is correct and a humanizer is closest to safe.
  - Pull-request and spec explanations, which mix the two.

### A.4 Requirements and specifications
- **RFC 2119 and RFC 8174** [opened: https://www.rfc-editor.org/rfc/rfc8174]:
  - The keywords (MUST, SHOULD, MAY, …) carry their defined meaning "when, and only when, they appear in all capitals".
  - Lowercase forms have ordinary English meaning.
  - RFC 8174 adds "NOT RECOMMENDED".
  - [inference] Changing case or substituting a synonym (MUST → "needs to") changes the normative force.
- **EARS** [opened: https://alistairmavin.com/ears/]:
  - Fixed clause order: "While <pre-condition>, when <trigger>, the <system> shall <response>".
  - Patterns: Ubiquitous, State-driven (While), Event-driven (When), Optional feature (Where), Unwanted behaviour (If/Then), and Complex.
  - Reported benefits: fewer problems in natural-language requirements, and help for authors who are not native speakers of English.
  - No controlled numbers were given on the page.
- **ISO/IEC/IEEE 29148** (§5.2.5) [snippet: https://iso-29148-revision-checker.theartofservice.com/clauses/5-2-5/]:
  - Each requirement should be necessary, appropriate, unambiguous, complete, singular, feasible, verifiable, correct and conforming.
  - The standard itself is paywalled. Only third-party copies appeared, and I did not use them.
  - [inference] "Singular" bans merging two requirements into one flowing sentence, which is what list-to-prose conversion does.

### A.5 Pull-request and commit descriptions
- **Google engineering practices** [opened: https://google.github.io/eng-practices/review/developer/cl-descriptions.html]:
  - The first line is a short, specific, imperative summary, followed by a blank line.
  - The body covers the problem, why this approach, its shortcomings, and context such as bug numbers, benchmarks and links.
  - The description must stand alone.
  - No length limit is given. The description should be reviewed again before submission, because it can drift from the code.
- **Linux kernel** [opened: https://docs.kernel.org/process/submitting-patches.html]:
  - The summary phrase is at most 70–75 characters.
  - The body gives the problem first, then user-visible impact and **quantified** claims, uses the imperative mood, and is wrapped at 75 columns.
  - One problem per patch: "if the description gets long, split the patch".
  - Notes below the "---" line do not enter the changelog.
- **Conventional Commits** [opened: https://www.conventionalcommits.org/en/v1.0.0/]:
  - Format: "type(scope)!: description", then an optional body and footers.
  - "BREAKING CHANGE" must be in uppercase.
  - A message can be a single line.
- [inference] All three treat brevity, the imperative mood, a fixed header and machine-parsed tokens (tags, footers, SHA references) as load-bearing. A rewrite that adds connective prose, or reflows tokens, breaks tooling and review habits.

### A.6 Structured writing (Horn, Carroll)
- **Carroll et al. 1987, *The Minimal Manual*** [opened: http://swcarpentry.github.io/swc-releases/2017.02/instructor-training/files/papers/carroll-minimal-manual-1987.pdf]:
  - Design rule: "Slash the Verbiage". The manual ended up at 45 pages, "less than a quarter the length" of the commercial manual.
  - It removed repetition, previews, reviews and practice exercises. Chapters averaged fewer than 3 pages and had task-oriented headings.
  - Experiment 1 (n=19): 40% less learning time, t(17)=3.06, p<.01. Learners completed 2.7× as many performance subtasks and were more than twice as efficient.
  - Experiment 2 (n=32): learners were almost twice as fast to start the system, and spent 35% less time in error recovery under one instruction condition.
- **Information Mapping (Horn)**:
  - Claims of large gains appear only in snippets, such as a 50% reduction in training time [snippet: https://www.academia.edu/117895069/Research_on_Information_Mappings_Method].
  - An independent 2007 study (Le Pair, Jansen et al., *Information Design Journal* 15(1)) found effectiveness and efficiency "did not differ significantly" between versions [snippet: http://cjpublications.nl/2007_LePair_Jansen_Korzilius_VanGerdingen_DeGraaf_Visser.pdf; returned 403 when opened].
  - Treat the method as plausible but not proven superior.

### A.7 Argument (Toulmin, classical arrangement)
- Toulmin's elements are claim, data (grounds), warrant, backing, **qualifier** and rebuttal. The qualifier ("presumably", "some", "many") marks that a claim may not hold in all circumstances [snippet: https://owl.purdue.edu/owl/general_writing/academic_writing/historical_perspectives_on_argumentation/toulmin_argument.html].
- [inference] In argument, hedges and qualifiers are structural elements, not filler. Deleting "may", or turning "some" into an unqualified generic statement, changes the claim. This connects directly to the intensification evidence in C.2.
- Classical arrangement (exordium, narratio, partitio, confirmatio, refutatio, peroratio): I did not open a source; it is not covered here.

### A.8 Personal prose (letters, essays)
- No authoritative source was opened. [inference] From Biber's dimensions: personal prose is "involved" (first person, private verbs, contractions) and narrative (past tense). Voice, idiosyncrasy and rhythm are its style features, and they are the target of humanization. This is the family where a humanizer's purpose fits best. The risk there is flattening the author's own voice into a generic "human" voice.

---

## B. Evidence on form

| Finding | Numbers and conditions | Source | Label |
|---|---|---|---|
| Concise, scannable and objective web text | Usability vs control: concise +58%, scannable +47%, objective +27%, combined +124%. Between-subjects, 51 users, 5 conditions, a 7-page site. Combined condition: task errors index 818, task time 242 (control = 100). | Morkes & Nielsen 1997, https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/ | [opened] |
| A cut-down, task-oriented manual | 40% less learning time; 2.7× more subtasks completed; under 1/4 of the original length | Carroll et al. 1987 (see A.6) | [opened] |
| Lists vs paragraphs on web sites | Participants using list-structured text "performed better" (no numbers seen) | IEEE 4464091, https://ieeexplore.ieee.org/document/4464091/ | [snippet] |
| Tables vs prose for contingencies | For easy problems the table was fastest with no difference in errors; for hard problems an algorithm (flowchart) gave the fewest errors | Wright & Reid 1973, https://psycnet.apa.org/doiLanding?doi=10.1037%2Fh0037045 | [snippet] |
| Headings | Readers with headings remembered topics and their organisation better; a related study found no effect of signalling when the topic structure was simple | Sanchez, Lorch & Lorch 2001, https://pubmed.ncbi.nlm.nih.gov/11414729/; Lorch et al., https://www.researchgate.net/publication/232543547 | [snippet] |
| Bullets conceal causal structure | "By leaving out the narrative between the points, the bullet outline ignores and conceals the causal assumptions"; Tufte recommends "sentences with subjects and verbs" for analytic reasoning | Tufte, *The Cognitive Style of PowerPoint*, https://cs.wheatoncollege.edu/~mgousie/comp401/tufte-powerpoint.pdf | [opened] (argument, not an experiment) |
| Causal diagrams aid text learning | Supports a "causal explication hypothesis" | https://www.researchgate.net/publication/222616724 | [snippet] |

[inference] Synthesis:
- Lists, tables, headings and numbered steps help **search, look-up and procedural** tasks.
- Prose, or explicit diagrams, help **causal and relational understanding**.
- Wright & Reid suggest the best format depends on task difficulty: tables for easy look-up, algorithms for hard contingencies.
- So the rule is not "prose is human, lists are AI". The rule is: keep a form when the reader's task depends on it.
- The humanizer instruction to turn labelled lists into prose "when the labels repeat the items" is safe only where the list carried no look-up or step function.

---

## C. Evidence on the three failures

### C.1 Meaning distortion and loss
- **Humanizer audit, arXiv 2611.00359** [opened: https://arxiv.org/html/2611.00359]:
  - Setup: 11 commercial humanizers, checked with a rule-based checker for numbers, dates, names and quoted spans. The checker's precision was about 0.84 and its recall about 0.93, both validated only by AI annotators.
  - Every tool altered at least one unit in 35–65% of eligible documents. No tool kept more than 4 of 15 quoted spans verbatim. Number losses ranged from 2/56 to 13/56.
  - An open 12B humanizer lost at most 2.8% of numbers, but reworded 12–14 of 18 quoted spans *despite a prompt requiring that quotations survive*.
  - Embedding similarity did not capture these changes.
  - There was no reliable trade-off between fact retention and evasion of detectors (ρ = −0.46, 95% CI −0.65 to 0.08).
- **Epistemic drift, arXiv 2611.37726** [opened, abstract only: https://arxiv.org/abs/2611.37726]:
  - Setup: one meaning-altering edit (modality, frequency or precision) was planted per passage, and LLM judges assessed it.
  - When the edit sat inside a broader rewrite, false approval rose by 23.3–60.0 percentage points.
  - A short "commitment checklist" reduced false approval by 24.0–76.0 points (p<.001 after Holm adjustment).
- **Iterated generation, arXiv 2502.20258** [opened: https://arxiv.org/html/2502.20258v2/]:
  - Distortion accumulates over iterations. For example, BLEURT for English–Thai round-trips fell to 0.426 by iteration 100.
  - Distortion also occurs in rephrasing chains.
  - Lower temperature and more constrained prompts reduce it but do not eliminate it.
- **Style-transfer metrics, arXiv 2502.15022** [opened, abstract: https://arxiv.org/abs/2502.15022]: widely used content-preservation metrics correlate with human judgement on easy data, but they fail to separate style changes from content changes. Suitable metrics are style-aware.

### C.2 Intensification and overgeneralisation
- **Certainty distortion, arXiv 2606.07951** [opened: https://arxiv.org/html/2606.07951v1]:
  - Distortion rate averaged across tasks: 30.0% (gpt-5-nano) to 49.4% (Llama 3.3 70B). News-style rewriting of science reached about 75% (Claude 4.5 (H) 74.8%, Gemini 75.3%).
  - Inflation outnumbered deflation in most cases, by up to 3.0× (MIMIC, gpt-5-nano), and by 3.1–12.3× on document-level academic tasks.
  - In medical rewriting the effect compounds: one model rose from about 20% after one iteration to about 40% after five.
  - Greedy decoding raised distortion by about 9–20%.
  - Prompting with "preserve semantics, do not hallucinate, preserve certainty" lowered distortion from 50.6% to 40.1% (paraphrase) and from 64.3% to 41.9% (news). Only the preserve-certainty instruction brought the ratio of inflation to deflation close to 1.
  - Data were English only.
- **Generalisation bias, Peters & Chin-Yee 2025** (arXiv 2504.00025, *Royal Society Open Science*) [opened, abstract: https://arxiv.org/abs/2504.00025]:
  - 10 LLMs and 4,900 summaries were compared with their source texts.
  - Overgeneralisation occurred in 26–73% of cases for several models.
  - LLM summaries were 4.85× more likely than human summaries to contain broad generalisations (OR 4.85, 95% CI 3.06–7.70).
  - Newer models generally performed worse.
  - [snippet: https://royalsocietypublishing.org/doi/pdf/10.1098/rsos.241776 — the page returned 403 when opened] Summaries produced with an accuracy prompt "were about twice as likely to contain generalized conclusions". An instruction to "be accurate" can backfire.
- **Chains of translation, ACL MELLM 2026** [opened, abstract: https://aclanthology.org/2026.mellm-1.29/]: across 600 BBC articles, 12 iterations and 17 configurations, evidential and factive markers increased while hedges declined. No numbers were given in the abstract.

### C.3 Verbosity
- **Length correlations in RLHF, Singhal et al., arXiv 2310.03716** [opened: https://arxiv.org/html/2310.03716]:
  - The share of reward gain not explained by length was 2.0% for WebGPT and 27.2% for RLCD under standard PPO.
  - Output length rose after RLHF: WebGPT 100→230 tokens.
  - A reward based on length alone matched PPO's win rates (56% vs 58%, 59% vs 58%, 64% vs 63%).
  - The longer response was preferred 55.7–63.1% of the time.
- **Length-controlled AlpacaEval, arXiv 2404.04475** [opened: https://arxiv.org/html/2404.04475v2]:
  - One model's win rate ranged from 22.9% to 64.3% depending only on verbose or concise prompting.
  - After length control the range narrowed to 41.9–51.6%, and correlation with Chatbot Arena rose from 0.94 to 0.98.
- **Following length constraints, arXiv 2406.17744** [opened: https://arxiv.org/html/2406.17744]:
  - Frontier models broke explicit length limits in 37–49% of prompts (GPT-4 Turbo 49.3%, Claude 3 Opus 37.0%). Llama 3 8B broke them in 7–20%.
  - Length-instruction fine-tuning (LIFT-DPO) cut violations to roughly 3–11%.
- **YapBench, arXiv 2601.00624** [opened: https://arxiv.org/html/2601.00624v1]:
  - Excess length over a minimal sufficient answer varied more than tenfold across 76 models (YapIndex 22.7 to 1427).
  - Brevity did not track recency or capability.
- **Verbosity compensation, arXiv 2411.07858** [opened: https://arxiv.org/html/2411.07858v2]:
  - Verbose answers occurred 13.6–74.2% of the time depending on the model.
  - Verbose answers had lower recall, by up to 27.6 points, and higher uncertainty.
- [inference] There is no direct study of length inflation in *style-rewrite* tasks specifically. The evidence is from general instruction-following. It still predicts that a rewrite with no length target drifts longer, and that a stated limit helps but is not reliably obeyed. A measured check (output length ≤ source length) is more dependable than an instruction alone.

---

## D. Genre detection

- **Observable cues** [inference, grounded in Biber's dimensions (opened) and the genre norms in A]:
  - **Technical reference and how-to:** high noun density; code spans and fenced blocks; tables; numbered steps; imperatives at the start of lines; headings that mirror product structure.
  - **Specifications:** uppercase RFC 2119 keywords; "shall"; EARS clause openers (While, When, Where, If…Then); requirement IDs.
  - **Pull requests and commits:** a type(scope) header; footers such as Fixes:, Closes:, Signed-off-by: and BREAKING CHANGE; SHA hashes; file paths; an imperative summary.
  - **Argument:** prediction, necessity and possibility modals; suasive verbs; conditionals; claim–support connectives (because, therefore, however); qualifiers.
  - **Personal prose:** first- and second-person pronouns; past tense; private verbs; contractions; few lists.
- **Reliability** [opened: https://arxiv.org/html/2406.19892v4]:
  - Multilingual register classifiers reach about 77% micro F1 across languages, and about 66% zero-shot on 11 further languages.
  - Human agreement was 69–84% depending on the language.
  - Hybrid texts make up 25–28% of the data, and the authors put the ceiling near 80% because of real ambiguity.
  - Korean is not included.
  - A survey reports that genre annotations often "cannot be tested for reliability" or were not reliable enough [snippet: https://link.springer.com/article/10.1007/s10579-023-09695-8].
- [inference] Classification should be **per section or block, not per document**, because pull requests and specifications are hybrids: a reference table next to a paragraph that explains the reason for the change. When the class is uncertain, the safer default is the more conservative class, technical.
- **Korean** [opened: https://arxiv.org/html/2601.19913v2]:
  - This pilot (argumentative essays, 3 annotators, small samples) concerns *detecting* LLM Korean, not register.
  - Cues were register stability, Sino-Korean nominalisation, a narrow repertoire of connectives, and habitual comma use.
  - With intuition alone, majority accuracy was 0.60 and κ was −0.088. With a rubric, accuracy was 0.90 and κ 0.243.
  - It shows that cues specific to Korean exist, but nothing more.

---

## E. Deliverables

### E.1 Family table

The technical family is split, because the evidence in A.3 and A.4 demands it.

| Family | Reader's task | Forms that must be preserved | Length a rewrite should respect | Safe AI-writing edits | Harmful edits | Main failure to guard against |
|---|---|---|---|---|---|---|
| **T1. Reference and specification** (API docs, requirements, config) | Look up and verify | Tables; key/value lists; RFC 2119 keywords and their case; EARS clause order; IDs; one requirement per item; defined terms used identically | Never longer than the source; ideally the same structure | Removing chatbot residue, inflated significance and stock vocabulary in surrounding sentences | Turning lists into prose; merging requirements; synonyms for defined terms; adding examples or facts; changing modals | Meaning distortion (normative force, singularity) |
| **T2. Procedure** (how-to, runbooks, tutorials) | Do the task | Numbered steps; order; conditional imperatives; commands and code verbatim; warnings | Never longer than the source; Minimal Manual evidence favours shorter | Cutting preamble and closers; removing hedged filler | Turning steps into prose; adding explanation inside steps; reordering | Verbosity; lost sequence |
| **T3. Change description** (pull requests, commits, changelogs) | Review now, search later | Imperative summary line within limits (≤70–75 characters for the kernel); type/scope/footers; SHAs, paths, issue references; quantified claims as given | ≤ source; a summary rewrite may shorten | Cutting "This PR…" framing, triads, inflated adjectives | Adding narrative or motivation not in the diff; reflowing tokens; rounding numbers | Verbosity and invented rationale |
| **T4. Explanation** (design rationale, conceptual docs) | Understand why | Causal links; the order of claims; defined terms; qualifiers | About the source length (±10% as a suggested limit [inference]) | Most humanizer patterns; lists may become prose when the items are causally linked | Overgeneralising; dropping qualifiers | Intensification |
| **A. Argument and persuasion** | Weigh a claim | Toulmin parts: claim, grounds, warrant, **qualifier**, rebuttal; Swales moves; citations | ≤ source | Removing stock vocabulary, forced triads, one-line closers | Deleting hedges; turning "some" or "may" into generic statements; adding facts or support | Intensification and overgeneralisation |
| **L. Step-by-step reasoning** (proofs, derivations, analyses) | Check each step | Step order and numbering; definitions before use; explicit connectives (therefore, because); symbols and numbers verbatim | ≤ source | Polishing wording within a step | Merging steps; doing "helpful" arithmetic; adding examples that change scope | Meaning distortion |
| **P. Personal prose** (letters, essays) | Relate to the writer | The author's voice, person and tense; anecdotes; deliberate rhythm | Close to the source | Most patterns; this is the family the skill fits best | Adding facts; replacing the author's idiom with a generic "human" voice; length growth | Flattening the author's voice |

Every cell marked as a rule is [inference] derived from the sources in A–C. The length limits are not empirically tuned.

### E.2 Guard conditions tied to sources

1. **Preserve certainty and commitments explicitly.** Name modality, frequency, precision and hedges in a short checklist. This cut false approval by 24–76 points, and only the preserve-certainty instruction balanced inflation against deflation. → prevents intensification. [arXiv 2611.37726; arXiv 2606.07951]
2. **Do not rely on "be accurate".** An accuracy prompt made overgeneralised conclusions about twice as likely in one study. Name the specific invariants instead. [snippet, RSOS 241776]
3. **Freeze checkable units:** numbers, dates, names, quotations, code, identifiers, and uppercase normative keywords. Verify them mechanically after the rewrite, because commercial tools altered them in 35–65% of documents and embedding similarity missed it. → prevents meaning distortion. [arXiv 2611.00359; RFC 8174]
4. **Single pass, low temperature.** Distortion compounds across passes and rises with temperature; greedy decoding was also worse in one study. Avoid repeated rewrite loops. [arXiv 2502.20258; arXiv 2606.07951]
5. **Measured length ceiling:** output ≤ source for T1, T2, T3, A and L. Length instructions are broken 37–49% of the time by frontier models, so the ceiling should be checked by measurement, not only stated. → prevents verbosity. [arXiv 2406.17744; arXiv 2310.03716]
6. **Keep forms that carry a function:** do not turn lists, tables or steps into prose in T1, T2 and T3. Concise and scannable layout gains were +58% and +47%. Convert to prose only where items are causally linked. [Morkes & Nielsen 1997; Tufte]
7. **No added facts, examples or arithmetic in T1, T2, T3, A and L.** These widen scope and break singularity. [ISO 29148 (snippet); Diátaxis reference and how-to; arXiv 2504.00025]
8. **Classify each block before editing, and default to the conservative class when unsure.** Register classification is about 77–80% reliable and hybrids are common. [arXiv 2406.19892]
9. **Machine-parsed tokens stay byte-identical:** commit types and footers, BREAKING CHANGE, Fixes:/Closes:, line-length limits. [Conventional Commits; kernel]

### E.3 Korean notes

- **Gaejosik (개조식, item-by-item) report style** [opened, community guideline, not an authority: https://github.com/byungjunjang/slop-rewrite/blob/main/styleguides/report/...]:
  - Items end in nouns or the nominal -ㅁ/-음 forms, such as 완료, 필요, 예정. Plain -다 and polite -습니다 endings are avoided in bullets.
  - Typical item length is 45–55 characters excluding spaces; split above 90.
  - Hierarchy markers □ ○ -; at most three levels.
  - "Compression must not change the meaning": subject, time, conditions, negation and certainty are kept.
  - It is not used for external audiences or narrative sections, and styles are not mixed within a section.
- **Official guidance** [snippet]:
  - Ministry of the Interior and Safety, 행정업무운영 편람 (administrative work handbook): content is concise and clear, and uncommon abbreviations and jargon are avoided. https://www.mois.go.kr (PDF mirror in search results)
  - A provincial education office guide: "문장은 짧게 끊어서 개조식으로 쓴다" (sentences are cut short and written item by item). https://www.goe.go.kr/resource/old/BBSMSTR_000000000028/BBS_202410150153084250.pdf
  - Namu Wiki: no strict grammatical norm for gaejosik exists beyond numbering conventions. https://namu.wiki/w/개조식
- [inference] This matches the reported failure. Korean technical and change-log text conventionally uses terse noun endings. A humanizer built for English prose, which turns fragments into full sentences and lists into paragraphs, will tend to replace them with -습니다 prose. That is exactly the "pleasant but verbose" result. In T1, T2 and T3, Korean noun endings and gaejosik structure should be treated as preserved form, not as an AI pattern.
- No credible source was found on Korean conventions for pull requests or specifications specifically.

### E.4 What remains unproven

- No study tests genre-conditioned humanizing against generic humanizing. The family table is a synthesis.
- Most of the rewrite-distortion evidence is English-only (2606.07951 says so explicitly). Transfer to Korean is assumed, not shown.
- No study measures length inflation in style-rewrite tasks specifically. The verbosity evidence comes from general instruction-following.
- The list-vs-prose evidence is old, web- or manual-specific, and often snippet-only (Wright & Reid; the IEEE lists study; Lorch). The numbers for the lists study were not seen.
- Information Mapping's benefit is contested: vendor-side claims versus a null independent result (snippet).
- The full ISO/IEC/IEEE 29148 text, the RSOS full text (403), Kim & Biber 1994 and the Diátaxis tutorials page were not opened.
- The guard conditions are grounded in evidence, but their effect in combination is untested.

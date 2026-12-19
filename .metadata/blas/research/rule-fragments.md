# Rule fragments for prose writing: evidence-checked catalogue

Research date: 2026-12-19. Scope: literature research only; no software design.

## How to read this report

- Every factual claim carries a label. **[opened]** means the source text (full paper, abstract page, official page, or an extracted PDF) was read. **[snippet]** means only a search-result snippet was seen. **[inference]** means my own reasoning.
- Evidence grades in the catalogue: **A** = controlled studies opened; **B** = standards, expert consensus, or a controlled study seen only as an abstract or snippet; **C** = analogy or tradition.
- Genre codes: **R** = technical reference and specifications; **P** = pull-request and change descriptions; **A** = explanatory or persuasive argument; **S** = step-by-step reasoning; **L** = letters and personal essays. Marks: **+** suits, **0** neutral, **−** tends to harm, **×** does not apply.
- Many publisher pages (SAGE, ScienceDirect, Springer, Wiley, Taylor and Francis, OpenReview) returned HTTP 403 or a browser check. Where that happened I used the author's PDF, ERIC, Europe PMC, or arXiv, and I say so. Several old papers are scanned images without a text layer; those I could not read.

## Summary of findings

1. The strongest controlled evidence supports: affirmative over negative statements (F17), quantified over vague expressions (F05), cutting irrelevant detail (F16), one concrete example per abstraction (F12), linking new information to given information (F04), and keeping causal and certainty strength aligned with evidence (F06, F07).
2. The failure the requester reports (overstatement and meaning drift during "humanising" rewrites) is now documented directly for language models: certainty distortion in up to 75% of rewrite outputs, with inflation 1.5 to 2 times more likely than deflation, and prompt instructions reduce it without removing it (Belem et al. 2026) [opened]. A separate audit found that rewriting the surrounding prose raised a judge model's false approval of a planted meaning change by 23.3 to 60.0 percentage points, and a short commitment checklist cut it by 24.0 to 76.0 points (Kaliutau 2026) [opened]. This supports a fragment that preserves claim strength (F06) and a separate comparison step, rather than relying on the fragment alone. [inference]
3. Instruction-load evidence: when several instructions must all hold, prompt-level success falls roughly as the product of per-instruction success rates. On ManyIFEval with ten simultaneous instructions, Claude 3.5 Sonnet satisfied all of them in 48% of prompts, GPT-4o in 21%, and o3-mini (high) in 78% [opened]. Writing fragments are global, every-sentence constraints and are harder to verify than the keyword constraints in those benchmarks, so a small active set per genre (about five to seven) is the defensible default. [inference]
4. Wording evidence: Anthropic's guidance recommends saying what to do instead of what not to do, adding the reason behind an instruction, and dropping aggressive emphasis such as "CRITICAL: You MUST" because newer models over-trigger on it [opened]. Pink-elephant results show that naming a forbidden item can fail to suppress it in weaker models (OpenHermes-7B mentioned the item at 0.33 without the instruction and 0.36 with it) [opened]. I found no controlled study isolating the effect of a reason clause or of fragment length; the arXiv 2512.17920 preprint is real but tests only a single 35-word limit and is not peer reviewed [opened].

## A. Evidence for the fifteen starting rules

Each entry gives the best primary source I could open, the result, and an honest strength statement. Final fragment ids are in brackets.

### 1. Conclusion first [F01]
- O'Keefe (1997), meta-analysis of conclusion articulation in persuasive messages. Messages with an explicitly stated conclusion were more persuasive than messages that omitted it: random-effects mean r = .110, 95% CI .055 to .164, k = 32, total N = 13,754. More specific recommendations also helped: r = .100, k = 18, N = 11,105 [opened: author PDF, https://dokeefe.net/pub/okeefe97aa.pdf]. This supports stating the conclusion explicitly; it does not test where the conclusion is placed. [inference]
- Bransford and Johnson (1972): giving the topic before a passage improved comprehension and recall [snippet: https://eric.ed.gov/?id=EJ068571 ; the full text was not reachable].
- Kieras (1978): readers' main-idea statements matched the intended theme sentence more closely when that sentence came first [snippet: https://link.springer.com/article/10.3758/BF03198274].
- Strength: B. Explicitness is well supported; position-first is supported by comprehension studies seen only as snippets plus strong professional consensus.

### 2. Actor as subject, action as verb [F02]
- Spyridakis and Isakson (1998), Journal of Technical Writing and Communication: replacing nominalisations and weak verbs with verbs helped native readers recall the more important information, but may not help non-native readers as much [opened: ERIC record summary via the ERIC API; publisher page 403; https://eric.ed.gov/?id=EJ569911].
- ASD-STE100 Simplified Technical English prefers the active voice and allows the passive in descriptive text only when the agent is unknown [opened: https://en.wikipedia.org/wiki/Simplified_Technical_English].
- Strength: A with a mixed result; effect sizes were not visible to me.

### 3. Plain words, no padding [F03]
- Morkes and Nielsen (1997), 51 web users, between-subjects: a concise version scored 58% higher on a composite usability measure than a promotional control; scannable layout added 47%; objective language added 27%; all three together 124%. Combined version task time was 149 s against 359 s, and errors 0.10 against 0.82. Some components were not significant individually [opened: https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/].
- Strength: A for web text from one study; the composite measure mixes speed, errors, memory and satisfaction.

### 4. Old information before new, new in the stress position [F04]
- Haviland and Clark (1974): a target sentence was understood faster when the context sentence had a direct antecedent for its given information, 835 ms against 1,016 ms (difference 181 ms); a second experiment gave 1,031 against 1,168 ms (137 ms), minF'(1,23) = 15.7, p < .001; repetition of the noun alone did not explain it [opened: author PDF, https://web.stanford.edu/~clark/1970s/Haviland,%20S.E.%20_%20Clark,%20H.H.%20_What's%20new_%20Acquiring%20new%20information%20as%20a%20process%20in%20comprehension_%201974.pdf].
- Gopen and Swan (1990), "The Science of Scientific Writing": topic position for backward-linking old information, stress position for emphasised new information. The article argues from expert reading of examples, not from experiments [opened: https://cseweb.ucsd.edu/~swanson/papers/science-of-writing.pdf].
- Strength: A for linking to given information; B for the stress-position half.

### 5. Quantify instead of intensify [F05]
- Mosteller and Youtz (1990), pooled estimates by science writers: "possible" had a median of 38.5% with an interquartile range from 7.5% to 50.2%; "likely" 71.1% (62.6% to 77.6%); "often" 72.5% (65.0% to 75.4%); "sometimes" 25.0% (17.5% to 35.0%) [opened: https://web.stanford.edu/~clark/1990s/Mosteller,%20F.%20_%20Youtz,%20C.%20_Quantifying%20probabilistic%20expressions_%201990.pdf].
- van der Bles et al. (2020), PNAS, five experiments, total n = 5,780: stating uncertainty as a numeric range barely lowered trust in the number (meta-analytic d = −0.15) while a verbal uncertainty statement lowered it more (d = −0.55); trust in the source fell only d = −0.12 [opened: https://pmc.ncbi.nlm.nih.gov/articles/PMC7149229/].
- Strength: A.

### 6. Distinguish cause from correlation [F07]
- Sumner et al. (2014), BMJ, 462 press releases and 668 news stories: 33% of press releases contained exaggerated causal claims; when they did, 81% of the related news did too, against 18% otherwise (odds ratio 20, 95% CI 7.6 to 51) [opened: Europe PMC abstract; https://www.bmj.com/content/349/bmj.g7015].
- Adams et al. (2019), BMC Medicine, randomised trial over 312 press releases and 2,257 news items: aligning causal claims with the evidence improved alignment in news headlines (as-treated 60% against 32%), and adding causality caveats did not reduce news uptake (as-treated 66% against 52%) [opened: https://doi.org/10.1186/s12916-019-1324-7].
- Strength: A for propagation and cost of caution. Direct tests of reader comprehension of causal wording exist in that research group's work but I did not open them.

### 7. Define key terms before arguing [F08]
- Definition by class and distinguishing trait is Aristotelian tradition; the "test for borderline cases" is a technical-writing convention. The pragma-dialectical model of argument (van Eemeren and Grootendorst) treats agreement on starting points as an obligation of the opening stage; O'Keefe (1997) cites it as a normative account [opened: mention only in O'Keefe 1997].
- I found no controlled study showing that front-loaded definitions improve comprehension of arguments. Strength: C.
- The requester's third example (start from definitions and agreed background) is merged here.

### 8. One term for one meaning [F09]
- ASD-STE100 restricts each approved word to one meaning and one part of speech [opened: Wikipedia summary].
- RFC 8174 shows the same idea at keyword level: the keywords carry their special meaning only in capitals [opened: https://www.rfc-editor.org/rfc/rfc8174].
- Strength: B (standards). No controlled study on synonym variation was opened.

### 9. Anchor every "this" and ambiguous pronoun [F10]
- Wulff, Römer and Swales (2012), corpus of student academic writing: 43% of 5,827 sentence-initial "this" were unattended (no following noun); style guides advise attending it; a model predicted attendance with 69.82% accuracy against 56.80% chance [opened: author PDF via CMU course page]. This describes usage, not comprehension. [inference]
- Gordon, Grosz and Gilliom (1993): repeating a name instead of a pronoun slows reading when the referent is the current centre of attention (the "repeated-name penalty") [snippet: https://onlinelibrary.wiley.com/doi/abs/10.1207/s15516709cog1703_1]. A review argues the penalty matters for null-subject languages [snippet: https://www.researchgate.net/publication/301204226].
- Strength: B/C. The fragment is limited to ambiguous cases because of the repeated-name penalty.

### 10. Claim, grounds, warrant, limit (Toulmin) [F11]
- O'Keefe (1999) meta-analysis: refutational two-sided messages on non-advertising topics were more credible and more persuasive than one-sided messages [snippet: https://www.tandfonline.com/doi/abs/10.1080/23808985.1999.11678963 ; publisher page 403]. Non-refutational two-sided messages (mentioning an objection without answering it) did worse than one-sided messages according to the same abstract as commonly summarised [snippet; not verified].
- Toulmin's 1958 model itself is analytic, not empirical. Strength: B.

### 11. Follow every abstraction with one worked example [F12]
- Micallef and Newton (2022), replication of Rawson et al. (2015) experiment one: studying definitions with concrete examples improved recognition of new examples of the concepts, d = 0.30 [opened: abstract via Semantic Scholar API; https://doi.org/10.1177/00986283211058069].
- Sadoski, Goetz and Rodriguez (2000): concreteness was the best predictor of comprehensibility, interest and recall across four text types [snippet].
- Strength: A, small effect.

### 12. Expand every abbreviation; state steps a smart non-specialist cannot infer [F13; second half dropped]
- Hales, Williams and Rector (2017): 98 students randomly read a message with abbreviations spelled out, defined once, or never defined; as clarity fell, readers found the text harder, were less interested, and reported more threat to basic needs. The article reports no effect sizes [opened: https://www.psychologicalscience.org/observer/alienating-the-audience-how-abbreviations-hamper-scientific-communication]. The authors recommend spelling abbreviations out on each use.
- The second half ("state every step a non-specialist cannot infer") is not kept as its own fragment. Carroll et al. (1987), "The Minimal Manual", found that a manual stripped of explanation let learners finish in 40% less learning time and start the system up almost twice as fast [opened: extracted PDF, https://doi.org/10.1207/s15327051hci0302_2]. Adding steps by default risks the verbosity the requester wants to avoid; F14 covers the needed part (state the precondition). [inference]
- Strength: B.

### 13. Precondition, action, postcondition [F14]
- Hoare (1969) introduced the notation P{Q}R for a precondition, a program, and a postcondition. The PDF I reached is a scanned image, so I did not read the definition [not opened].
- Dixon (1982): sentences in directions were read faster when the action came first and the state check came second ("Turn the left knob. The alpha meter should read 20.") [snippet: https://www.sciencedirect.com/science/article/abs/pii/S002253718290456X]. This matches the action-then-postcondition order. [inference]
- EARS writes state preconditions and triggers before the system response [opened, see B].
- Strength: B (formal methods tradition, one reading-time study seen as a snippet).

### 14. One command per sentence, condition before command [F15]
- ASD-STE100: one instruction per sentence; sentences at most 20 words in procedures and 25 in descriptive text; one topic per paragraph and at most six sentences per paragraph [opened: Wikipedia summary].
- Shubert, Spyridakis, Holmback and Coney (1995): Simplified English procedures were more comprehensible, with non-native readers gaining more than native readers [snippet: https://journals.sagepub.com/doi/10.2190/WG69-D74B-4DLL-2WBK].
- Holland and Rose (1981): complex conditional instructions were followed better as lists or flowcharts than as prose once readers had practised the format; the advantage reversed on first exposure [opened: https://files.eric.ed.gov/fulltext/ED213027.pdf].
- Strength: A/B.

### 15. Cut background that changes no decision [F16]
- Rey (2012), meta-analysis of 39 experimental effects: interesting but irrelevant ("seductive") details reduced retention (small to medium effect) and transfer (medium effect) [opened: ERIC record, https://eric.ed.gov/?id=EJ986386; exact effect sizes not visible].
- Carroll et al. (1987), minimal manual results above [opened].
- Strength: A.

## B. Candidates added

### Affirmative over negative statements [F17]
- Clark and Chase (1972): in sentence-picture verification, a negation added 685 ms to a base time of 1,763 ms, while a sentence-picture mismatch added 187 ms [opened: extracted PDF, https://web.stanford.edu/~clark/1970s/Clark.Chase.comparing.72.pdf].
- Kaup, Lüdtke and Zwaan (2006) on processing negated sentences [snippet only].
- Language-model evidence in section C. Strength: A.

### Necessary versus sufficient conditions and quantifier scope [F18]
- Confusing a necessary with a sufficient condition is the formal fallacy of affirming the consequent [snippet: https://en.wikipedia.org/wiki/Affirming_the_consequent]. A study of conditional inference reported most logical errors with necessary-and-sufficient antecedents [snippet; not opened].
- Strength: C (logic tradition; reasoning-error literature not opened).

### Requirement-level words used consistently (RFC 2119) [F19]
- RFC 2119 defines MUST, SHOULD and MAY and says to use them sparingly, only where actually required for interoperation or to limit harmful behaviour [opened: https://www.rfc-editor.org/rfc/rfc2119]. RFC 8174 adds that they carry this meaning only in capitals [opened].
- Strength: B.

### Parallel structure [F20]
- Frazier, Taft, Roeper, Clifton and Ehrlich (1984), Memory and Cognition: the second clause of a conjoined sentence was read faster when it was structurally similar to the first [snippet: https://link.springer.com/article/10.3758/BF03198303].
- Strength: B as opened; the underlying study is controlled.

### One idea per paragraph with a topic sentence [F21]
- Kieras (1978), see item 1 [snippet]. ASD-STE100: one topic per paragraph [opened]. Signalling meta-analyses (Schneider et al. 2018; Richter et al. 2016, r = .17 for signalling text-picture relations) [snippet].
- Strength: B.

### Separating observation from inference and stating what is unknown [F22]
- van der Bles et al. (2020): numeric uncertainty statements cost little trust [opened]. Adams et al. (2019): explicit caveats did not reduce news uptake [opened].
- Strength: A for "stating uncertainty costs little"; the three-way label itself is a convention. [inference]

### Concreteness [merged into F12]
- Sadoski and colleagues [snippet]; Rawson replication [opened]. Merged because a separate "be concrete" fragment duplicates F12 and F05. [inference]

### Sentence length [F23]
- The popular figures (8-word sentences understood 100%, 14-word 90%, 43-word under 10%) are attributed to American Press Institute research on 410 newspapers, but the page I opened gives no study, year or method, and I found no primary source [opened: https://www.wyliecomm.com/how-long-should-a-sentence-be/]. Treat the numbers as unverified.
- ASD-STE100 limits of 20 and 25 words are a standard, not a measured threshold [opened].
- Strength: B/C. The fragment targets "one claim per sentence", which is the mechanism the standards share. [inference]

### Lists and tables versus prose [F24]
- Holland and Rose (1981): lists and flowcharts helped with complex conditionals after practice [opened]. Morkes and Nielsen (1997): scannable layout +47% [opened]. A study of bulleted lists in functional text found faster answers for list formats [snippet: https://www.researchgate.net/publication/290470586].
- Anthropic's guidance also warns against excessive Markdown and bullet points in long-form reports and analyses, recommending prose paragraphs there [opened]. The fragment therefore splits by content type.
- Strength: A/B.

### EARS requirement syntax [F25]
- Mavin et al. (2009), IEEE Requirements Engineering Conference, Rolls-Royce case study: most requirements fitted one of the templates (ubiquitous, event-driven with When, state-driven with While, unwanted behaviour with If-Then, optional feature with Where), with qualitative and quantitative improvements over the conventional text; it is a case study, not a controlled experiment [opened: extracted PDF].
- Strength: B.

### Diátaxis separation of document purposes [F26]
- Diátaxis identifies four user needs and four matching forms (tutorials, how-to guides, reference, explanation) and argues for organising documentation around them [opened: https://diataxis.fr/].
- Strength: B/C (expert framework, no controlled study).

### Keep the source's form when revising [F27, new]
- Built from the requester's observation (humanising rewrites turn specifications and pull requests into long prose), Belem et al. (2026) and Kaliutau (2026) on rewrite drift [opened], and Anthropic's note that prompt style influences output style [opened]. The "no longer than the source" clause has no direct study behind it. [inference]
- Strength: B/C.

### Keep claim strength [F06, new and most relevant]
- Belem, Wu, Yao, Steyvers, Singh and Smyth (2026), "From 'May' to 'Is': Certainty Distortion in Language Model Rewriting", accepted at EMNLP 2026: distortion in up to 75% of outputs; most models 1.5 to 2 times more likely to raise than lower certainty; claude-haiku-4.5 raised certainty in 20% of medical examples after one paraphrase and 40% after five; prompt interventions reduce but do not eliminate it [opened: https://arxiv.org/abs/2606.07951].
- Kaliutau (2026), "Same Change, Different Meaning": rewriting raised false approval of planted modality, frequency or precision changes by 23.3 to 60.0 points; a short commitment checklist reduced it by 24.0 to 76.0 points; all eight complete-pair tests Holm-adjusted p < .001 [opened: https://arxiv.org/abs/2611.37726].
- Sumner et al. (2014) for the human analogue [opened].
- Strength: A for the failure; B for a prompt-only remedy.

### Considered and not added
- "Address the reader as 'you'" (plain-language guidelines): the plainlanguage.gov page now redirects to digital.gov and I did not open the guidelines; it also harms reference and specification genres. [inference]
- Inverted-pyramid news structure: covered by F01.

## C. Instruction-form evidence for large language models

### Harada et al., "Curse of Instructions" (ICLR 2025)
- The OpenReview page and PDF (https://openreview.net/forum?id=R6q67CDBCH) returned a browser check, so I did not read the ICLR paper itself.
- I opened the same group's extended paper, "When Instructions Multiply" (Harada, Yamazaki, Taniguchi, Marrese-Taylor, Kojima, Iwasawa, Matsuo; EMNLP 2025 Findings; https://arxiv.org/abs/2509.21051 and https://arxiv.org/html/2509.21051v1), which uses ManyIFEval with up to ten instructions [opened]. Prompt-level accuracy (all instructions followed) at 1, 2, 5 and 10 instructions: Claude 3.5 Sonnet 0.95, 0.90, 0.72, 0.48; GPT-4o 0.94, 0.85, 0.57, 0.21; Gemma2-9B 0.91, 0.75, 0.37, 0.04; o3-mini (high) 1.00, 0.96, 0.90, 0.78. Instruction-level accuracy at ten instructions stayed high (Claude 3.5 Sonnet 0.93, GPT-4o 0.85, o3-mini high 0.98) [opened]. A product of per-instruction rates approximates the prompt-level figure (0.93 to the tenth power is about 0.48), but not exactly for every model [inference from the opened tables]. A logistic regression on instruction count predicted performance within about 10% [opened].
- A secondary summary reports that iterative self-refinement raised GPT-4o from 15% to 31% and Claude 3.5 Sonnet from 44% to 58% [snippet-level: https://maxpool.dev/research-papers/curse_of_instructions_report.html is not the paper; unverified].

### Jaroslawicz et al., "How Many Instructions Can LLMs Follow at Once?" (arXiv 2507.11538)
- IFScale: a business report that must include N keywords, N from 10 to 500, 20 models [opened: https://arxiv.org/html/2507.11538v1]. At 500 instructions the best model (gemini-2.5-pro) reached 68.9%, o3 (high) 62.8%, claude-3.7-sonnet 52.7%, gpt-4o 15.4%. At 100 instructions o3 (high) scored 98.2%. Reasoning models showed threshold decay (near-perfect to about 150 instructions); gpt-4.1 and claude-3.7-sonnet showed linear decay; smaller models exponential decay. Models favoured earlier instructions; the primacy effect peaked around 150 to 200 instructions [opened].
- Caveat: every instruction is a checkable keyword inclusion. Style fragments that apply to every sentence and interact with each other are a heavier load per item. [inference]

### Castricato et al., "Suppressing Pink Elephants" (arXiv 2402.07896)
- Rate of mentioning the forbidden entity, without and with the instruction to avoid it: OpenHermes-7B 0.33 and 0.36; OpenHermes-13B 0.34 and 0.34; Llama-2-13B-Chat 0.33 and 0.25; GPT-4 0.33 and 0.13; their fine-tuned 13B model 0.34 and 0.15 [opened: https://arxiv.org/html/2402.07896v2]. Naming the forbidden item can fail to suppress it, and in weaker models it did not suppress it at all.

### Jang, Ye and Seo (2023), negated prompts [added]
- Across GPT-3, OPT and InstructGPT, performance on negated task prompts got worse as models grew (inverse scaling) [opened abstract: https://proceedings.mlr.press/v203/jang23a.html]. These are older models; current models may differ. [inference]

### arXiv 2512.17920
- Exists: Baxi, "Separating Constraint Compliance from Semantic Accuracy", arXiv preprint v1, 2 December 2025, no peer-review status shown [opened: https://arxiv.org/html/2512.17920v1].
- What it claims: across nine models and five compression levels of a prompt (about 2 to 135 words), compliance with one fixed constraint (a 35-word output limit) followed a U-curve, worst at about 27 words (mean compliance score 6.54 against about 8.1 at the extremes); removing "helpfulness" cues raised compliance on average 598%. The paper itself has internal inconsistencies (97.2% against 97.5%; 72 against 81 conditions) [opened].
- What it does not show: it tests one length constraint, not writing style, not several instructions, and not negative wording. It should not be used to set fragment length. [inference]

### Anthropic, "Prompting best practices"
- "Tell Claude what to do instead of what not to do", with the example of replacing "Do not use markdown" by a positive description of the wanted prose [opened: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices].
- Giving context or motivation helps: the page contrasts "NEVER use ellipses" with the same rule plus the text-to-speech reason, and says Claude can generalise from the explanation [opened].
- Emphasis: recent models are more responsive to the system prompt and may over-trigger; the fix is to soften aggressive language and replace "CRITICAL: You MUST use this tool when..." with "Use this tool when..." [opened].
- It also advises matching the prompt's own style to the desired output and avoiding excessive Markdown in long-form writing [opened].

### Li et al., "Measuring and Controlling Instruction (In)Stability" (arXiv 2402.10962, COLM 2024)
- In eight-round self-chats, LLaMA2-chat-70B drifted from its system prompt; gpt-3.5-turbo-16k still lost about 10% stability. Attention to system-prompt tokens dropped sharply between turns. Repeating the system prompt helped in later turns; their split-softmax method helped earlier [opened: https://arxiv.org/html/2402.10962v4].

### What the evidence supports
- **How many fragments at once.** Writing quality fails if any fragment fails, so prompt-level success is the relevant measure, and it falls multiplicatively. With per-fragment compliance around 0.93 to 0.98 for strong models, five fragments give roughly 0.70 to 0.90 joint compliance and ten give roughly 0.48 to 0.82 [inference from ManyIFEval tables]. A genre profile of about five to seven fragments, plus an always-on F06, is the defensible default; more needs a checking pass. [inference]
- **How long a fragment should be.** No study isolates fragment length. Indirect points: benchmark instructions that models follow well are one sentence; Anthropic's examples of effective instructions are one or two sentences including a reason; the 2512.17920 U-curve is too narrow to use. One to two sentences, under about 250 characters, is a reasonable target; all 27 catalogue fragments fall between 111 and 225 characters. [inference]
- **Positive versus negative wording.** Supported by human processing cost (Clark and Chase), vendor guidance (Anthropic), the pink-elephant results and the negated-prompt results. Phrase fragments as replacement behaviour. When a ban is necessary, state the replacement next to it, and avoid long lists of banned words, which name the very items to suppress. [inference from opened sources]
- **Reason clauses.** Supported by vendor guidance and its example only; I found no controlled ablation. Keep at most one short reason clause where the reason changes how the rule generalises. [inference]
- **Emphasis.** Avoid capitals and "CRITICAL"; they cause over-application in current Claude models [opened].
- **Drift over a conversation.** Instructions weaken over turns and re-injection helps [opened: Li et al.]. This bears on when fragments are delivered, which is a design question outside this brief.

## D. Genre fit

The catalogue column gives one mark per genre. Patterns that matter for the requester's complaint:
- Fragments that add text (F08 definitions, F11 grounds and limits, F12 examples, F22 unknowns) suit argument and reasoning but lengthen reference documents and pull requests. In those genres, F16 and F27 should take priority, and the additive fragments should apply only to the specific claim that needs them. [inference]
- Fragments that preserve structure (F24 lists, F25 EARS, F27 keep form, F19 requirement words) counter the observed flattening of specifications into prose. [inference]
- Letters and personal essays are harmed by F01 (a letter may build up), F09 (some variation is stylistic), F16 (digression can be the content), F23 (rhythm needs variation) and F24 (lists). For that genre the safe set is F06, F07, F17, F22 and F12. [inference]
- Step-by-step reasoning suits F08, F14, F18 and F22; F01 needs care, see conflicts.

## E. Korean

General facts:
- Korean is rigidly head-final (subject-object-verb, verb-final), dependent-marking, topic-prominent, and has pervasive null arguments and ellipsis [opened: Yoon, Oxford Research Encyclopedia article "Korean Syntax", http://publish.illinois.edu/jyoon/files/2021/01/published_article-3.pdf].
- The topic particle 은/는 overrides the subject and object case markers; subjects may be omitted [opened: https://en.wikipedia.org/wiki/Korean_grammar]. Korean has seven speech levels, with verb endings changing by level [opened: same page; https://en.wikipedia.org/wiki/Korean_speech_levels].
- The National Institute of Korean Language identifies the '-ㄴ다' endings used in news, textbooks and informational writing as the plain 해라체 style [opened: https://korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=98&qna_seq=312324&pageIndex=1]. Its "쉬운 공문서 쓰기 길잡이" (Easy Official Document Writing Guide, 2022 edition) exists [opened: https://www.korean.go.kr/front/etcData/etcDataView.do?etc_seq=700&pageIndex=1], but I could not read its PDF; guidance against translationese, noun stacking and over-long paragraphs is attributed to the institute's public-language guide only in a blog snippet [snippet].
- Double passive such as '되어지다' is described as unnecessary in institute answers and common references [snippet].

Implications for English fragments applied to Korean output: [inference throughout]
- Fragments phrased as English surface rules (word counts, "this", capitalised "MUST", "if" versus "only if") need a Korean equivalent or a language-neutral wording; the per-fragment notes give them.
- "Name the actor" (F02) and "anchor references" (F10) interact with argument drop: Korean readers expect omission when the referent is clear, so both fragments carry an "only when unclear" condition.
- Sentence-level position rules (F04 stress position, F01 at sentence level) shift: the predicate is always final, so new information falls in the pre-predicate slot.
- Hedges are endings ('-ㄹ 수 있다', '-는 편이다'); F06 must name them to survive a Korean rewrite.
- A sentence-final style (plain '-한다' or polite '-합니다') must be chosen once and kept; mixing levels reads as an error. This could be its own Korean-only fragment, but the brief keeps the scope to English fragments.

## F. Catalogue

| id | name | fragment (deploy text) | chars | failure it prevents | grade | genre fit (R P A S L) | Korean note | conflicts |
|---|---|---|---|---|---|---|---|---|
| F01 | Conclusion first | Open with the conclusion, decision or request in one sentence, then give the support. A reader who stops after that sentence must still know what you found or what you want. | 173 | Buried point; reader must read everything to learn the outcome | B | R+ P+ A+ S0 L− | Applies unchanged at document and paragraph level. Verb-final order puts the predicate last inside each sentence, so the rule cannot work at sentence level; it does not need to. [inference] Traditional Korean expository order (introduction-development-turn-conclusion) is inductive; the fragment overrides it deliberately for technical genres. [inference, no source opened] | F04, F08, S-genre |
| F02 | Actor and action | Make the doer the grammatical subject and the action the main verb: "the server rejects the request", not "rejection of the request is performed". Use the passive only when the doer is unknown or beside the point. | 213 | Nominalised, agentless prose that hides who does what | A (mixed) | R+ P+ A+ S+ L0 | Needs rewording. Korean drops subjects that context supplies, so ask to name the actor only when context does not. Korean nominal chains (noun + 하다/되다, '~에 대한', '~의 수행') and double passives such as '되어지다' are the local form of the failure. [snippet: National Institute of Korean Language answers on double passive] | F04 |
| F03 | Plain words, no padding | Use the shortest common word that is exact. Delete words that carry no information: openers that announce what follows, filler intensifiers, and sentences that restate the previous one. | 185 | Padding, throat-clearing, restatement | A (one study) | R+ P+ A+ S+ L0 | Applies unchanged. Korean padding forms include '~라고 할 수 있다', '~하는 것이다', '~적(的)' suffix stacking. [inference] | F06, F13 |
| F04 | Known before new | Start each sentence with something the reader already has, usually a term from the sentence before, and end it with the new point you want noticed. | 147 | Sentences that start with new, unlinked material; incoherent flow | A (link) / B (stress position) | R0 P+ A+ S+ L+ | Needs rewording. Korean is topic-prominent and verb-final: the known topic goes first (often with the topic particle 은/는) and the new information sits just before the final predicate rather than at the very end. [opened: Yoon, head-finality and topic prominence; inference for the placement] | F01, F02 |
| F05 | Quantify, do not intensify | Replace intensifiers and vague amounts ("very", "significant", "often", "a lot") with a number, range or count when you have one. When you have none, use the weakest word the evidence supports. | 193 | Overstatement by intensifier; vague probability or frequency words | A | R+ P+ A+ S+ L− | Applies unchanged. Korean intensifiers (매우, 굉장히, 상당히, 획기적) behave the same way. [inference] | F06, F03 |
| F06 | Keep claim strength | Carry every hedge, modal, quantifier and frequency word from the source into the rewrite: "may" stays "may", "some" stays "some", "often" stays "often". Change a claim's strength only when you add the evidence for the change. | 225 | Certainty inflation during rewriting ('may' becomes 'is', 'often' becomes 'always') | A (failure) / B (remedy) | R+ P+ A+ S+ L+ | Needs rewording: Korean hedges are mostly endings and adverbs, so the list should name '-ㄹ 수 있다', '-ㄹ 것이다', '-는 편이다', '-기도 하다', '대체로', '일부'. [inference] | F03, F05 |
| F07 | Cause versus correlation | Use causal verbs ("causes", "fixes", "reduces") only when the evidence shows cause, such as an experiment or a reproduced fix. For co-occurrence write "is associated with" or "appeared after", and say what was not tested. | 221 | Correlation reported as cause; 'fixes' for an untested change | A | R+ P+ A+ S+ L0 | Applies unchanged. Causal forms '때문에', '로 인해', '-면 -된다' versus '관련이 있다', '-와 함께 나타났다'. [inference] | none |
| F08 | Fix the ground first | Before arguing, fix the ground: define each key term by its class, the trait that sets it apart, and a test for borderline cases, and list the premises you take as agreed. Then argue only from those. | 199 | Arguments that slide between senses of a word; hidden premises | C | R+ P0 A+ S+ L− | Applies unchanged. [inference] | F01, F16 |
| F09 | One term, one meaning | Name each concept with one term and repeat that exact term every time it recurs; readers take a new word as a new thing. Keep a different word for a different concept. | 167 | Elegant variation that makes readers count two things | B | R+ P+ A+ S+ L− | Applies, with one addition: Korean technical prose mixes a native or Sino-Korean word, a transliteration and the English word for one concept (for example 배포, 디플로이, deploy); pick one. [inference] | F10, L-genre |
| F10 | Anchor references | When "this", "that", "it" or an omitted subject could point to more than one thing, name the thing: "this change", "that limit". Keep a bare pronoun only when the referent is the one just mentioned. | 198 | Ambiguous 'this', 'it' or dropped subject | B | R+ P+ A+ S+ L0 | Needs rewording: in Korean the common ambiguity is an omitted subject or a bare 이것/그것; add the noun (이 변경은, 그 제한은). Over-naming is unnatural in a null-subject language, so keep the 'only when ambiguous' condition. [snippet: review of the repeated-name penalty in null-subject languages] | F09 |
| F11 | Claim, grounds, warrant, limit | For each contested claim give the claim, the evidence, why the evidence supports the claim, and the condition under which it would fail. Answer the strongest objection instead of leaving it out. | 194 | Bare assertion; one-sided argument | B | R− P+ A+ S+ L− | Applies unchanged. [inference] | F16, F23, F27 |
| F12 | One concrete example | Follow each abstract rule or definition with one concrete example from the reader's own domain. One example per idea; stop there. | 129 | Abstraction with nothing to hold on to | A | R0 P0 A+ S+ L+ | Applies unchanged. [inference] | F16, F27 |
| F13 | Full forms | Write terms in full. Keep an abbreviation only when the reader's field uses it more than the full form, and expand it at first use. This includes clipped words, slang and in-group shorthand. | 190 | Undefined acronyms, clipped words, in-group slang | B | R+ P+ A+ S+ L0 | Needs rewording: name Korean clipped words (줄임말) and untranslated English acronyms explicitly, because both are frequent in Korean technical chat and pull requests. [inference] | F03, F23 |
| F14 | Precondition, action, postcondition | When you describe an operation, state what must be true before it, the action itself, and the observable result after it, in that order. | 136 | Operation described without the state it needs or the result it gives | B | R+ P+ A0 S+ L× | Applies unchanged; conditional clauses ('-면', '-ㄴ 상태에서') precede the main verb naturally. [inference] | F15 |
| F15 | One step per sentence | In instructions, write one action per sentence in the imperative and put its condition first: "If the build fails, rerun it." Number steps that must happen in order. | 165 | Steps hidden inside long sentences; conditions after the command | A/B | R+ P0 A× S+ L× | Applies; condition-first is the natural Korean order because the verb is final. Choose one sentence-final style for steps (plain '-한다' style or polite '-합니다' style) and keep it. [inference; opened: National Institute of Korean Language answer that news and textbooks use the plain 해라체 endings] | F14, F24 |
| F16 | Only decision-relevant background | Include background only when it changes what the reader will do or believe. Cut history, asides and interesting details that the task does not need. | 148 | Long preambles and background that decide nothing | A | R+ P+ A+ S0 L− | Applies unchanged. [inference] | F08, F11, F12, F22 |
| F17 | Affirmative form | State what is true and what to do in affirmative form ("keep the lock", "values above 10 are rejected"). Use a negative only when the denial itself is the point, and then give the alternative beside it. | 202 | Stacked negatives; bans without an alternative | A | R+ P+ A+ S+ L0 | Needs rewording for double negatives, which are idiomatic in Korean ('-지 않을 수 없다', '없지 않다'); turn them into the affirmative. [inference] | F19, F18 |
| F18 | Condition strength and scope | Mark whether a condition is enough ("if"), required ("only if") or both ("if and only if"), and state the scope of each quantifier: all, some, none, at least one. | 162 | Confusing sufficient with necessary; unclear 'all' versus 'some' | C | R+ P0 A+ S+ L× | Needs rewording: Korean '-면' does not distinguish 'if' from 'only if'; use '-어야만' or '-ㄹ 때에만' for 'only if', and '모든/일부/적어도 하나' for scope. [inference] | none |
| F19 | Fixed requirement words | Give requirement words one strength each and keep it: "must" for an absolute requirement, "should" for a recommendation with known exceptions, "may" for an option. Use them only for requirements. | 195 | 'Must' and 'should' drifting in strength; requirement words used as emphasis | B | R+ P+ A0 S0 L× | Needs rewording: Korean has no capitalisation convention; map to '반드시 -해야 한다' (must), '-하는 것이 좋다' or '권장한다' (should), '-할 수 있다' (may). '-할 수 있다' is ambiguous between permission and possibility, so state which. [inference] | F17 |
| F20 | Parallel form | Write parallel ideas in parallel form: every item in a list or series starts with the same part of speech and follows the same pattern. | 135 | Unparallel lists that read as different kinds of thing | B (controlled study, abstract only) | R+ P+ A+ S+ L0 | Applies; in Korean the shared pattern is the item ending (all noun phrases, all '-기' forms, or all full sentences). [inference] | none |
| F21 | One point per paragraph | Give each paragraph one point and state it in the first sentence. Start a new paragraph when the point changes. | 111 | Paragraphs that wander across several points | B | R0 P+ A+ S+ L− | Applies unchanged (head-first paragraphs). [snippet: public-language guidance to divide paragraphs] | F24 |
| F22 | Observed, inferred, unknown | Mark what you observed, what you infer from it, and what you do not know. State an unknown as a plain sentence ("not tested on Windows") instead of leaving it out. | 163 | Inference presented as observation; silent gaps | A | R+ P+ A+ S+ L0 | Applies; Korean endings such as '-로 보인다' and '-는 것 같다' mark inference and can carry the label. [inference] | F16 |
| F23 | Short sentences | Give each sentence one main claim. Split a sentence that joins two claims or chains more than two clauses; most sentences should stay under about 20 English words. | 163 | Run-on sentences carrying several claims | B/C | R+ P+ A+ S+ L− | Needs rewording: English word counts do not transfer to an agglutinative language. For Korean, split chains of connective endings ('-고', '-며', '-는데', '-아서') longer than two. [inference] | F13, F11 |
| F24 | Lists for parallel content | Put steps, options and three or more parallel items in a numbered list, bulleted list or table. Keep reasoning, causes and narrative in prose paragraphs. | 153 | Steps and options flattened into prose (the humanizer failure), or reasoning broken into bullets | A/B | R+ P+ A0 S0 L− | Applies unchanged. [inference] | F27, L-genre |
| F25 | EARS requirement pattern | Write each requirement as one sentence in a fixed pattern: "While <state>, when <trigger>, the <system> shall <response>." For faults use "If <unwanted condition>, then the <system> shall <response>." | 200 | Requirements with hidden triggers, states or fault handling | B | R+ P0 A× S× L× | Needs rewording to the verb-final pattern: '<상태>인 동안 <사건>이 발생하면 <시스템>은 <응답>해야 한다.' [inference] | F19 |
| F26 | One document purpose | Decide the document's single purpose before writing: tutorial (learning), how-to (a task), reference (lookup) or explanation (understanding). Move material that serves another purpose out, or link to it. | 203 | Documents that mix tutorial, task, reference and explanation | B/C | R+ P0 A+ S0 L× | Applies unchanged. [inference] | none |
| F27 | Keep the source's form | When revising, keep the source's genre and structure: headings, lists, tables, code, identifiers and field names stay; improve the wording inside them. Keep the result no longer than the source unless asked. | 207 | Rewrite that turns structured technical text into longer flowing prose | B/C | R+ P+ A+ S+ L0 | Applies unchanged. [inference] | F12, F11, F22 (they add text) |

Genre column order: R (reference and specification), P (pull request and change description), A (argument), S (step-by-step reasoning), L (letters and essays).

### Mapping from the starting list
1→F01, 2→F02, 3→F03, 4→F04, 5→F05, 6→F07, 7→F08 (merged with the requester's "start from definitions and shared background"), 8→F09, 9→F10, 10→F11, 11→F12 (concreteness merged), 12→F13 (second half dropped, see A.12), 13→F14 (the requester's "precondition, action and postcondition"), 14→F15, 15→F16. The requester's "never use abbreviations" is F13, reworded to keep field-standard terms.

### Five fragments with the best evidence per character
1. **F12** One concrete example (129 characters): replicated controlled effect, d = 0.30.
2. **F04** Known before new (147 characters): reading-time experiments, 137 to 181 ms advantage.
3. **F16** Only decision-relevant background (148 characters): meta-analysis of 39 effects plus the minimal-manual study.
4. **F05** Quantify, do not intensify (193 characters): measured spread of vague words plus a 5,780-person trust study.
5. **F17** Affirmative form (202 characters): 685 ms negation cost in humans plus convergent language-model evidence.

Close runners-up: F06 Keep claim strength (225 characters; the requester's main failure, with 2026 rewrite studies) and F07 Cause versus correlation (221 characters; BMJ observational study and a randomised trial).

### Known conflicts and resolutions
1. **F01 versus F04.** Conclusion-first works at document and paragraph level; known-before-new works inside sentences. Apply F01 to the first sentence of a document or section, F04 to every sentence.
2. **F01 versus step-by-step reasoning.** State the result first as a claim, then the derivation. In open exploration, where no result exists yet, F01 is switched off.
3. **F01 versus F08.** In an argument, order is: claim sentence, then definitions and premises, then reasoning.
4. **F02 versus F04.** A passive can put given information first. In descriptive text, F04 wins; in instructions, F02 wins (ASD-STE100 also permits the passive when the agent is unknown).
5. **F09 versus F10 and the repeated-name penalty.** Repeat terms for concepts; use a pronoun or omission for the single salient referent just mentioned.
6. **F06 versus F03 and F05.** A hedge that carries the evidence's strength is content, not padding. Delete only stacked duplicates ("might possibly" becomes "might").
7. **Additive fragments (F08, F11, F12, F22) versus F16, F23 and F27.** Accuracy fragments (F06, F07, F22) win over brevity. Otherwise cap additions: one example per idea, one sentence for a limit, unknowns as one line each.
8. **F24 versus prose guidance.** Lists for steps, options and parallel items of three or more; prose for causes, reasoning and narrative.
9. **F13 versus F03 and F23.** Expand at first use only; keep field-standard abbreviations.
10. **F17 versus F19.** "Must not" is a legitimate requirement; the denial is the content, so F17's exception covers it.
11. **F19 versus the no-emphasis guidance for prompts.** Capitalised RFC keywords belong in the output specification, not in the instructions given to the model. In Korean output, no capitalisation applies.
12. **F14 versus F15.** Consistent: F14 is the paragraph-level order (state before, action, state after); F15 is the sentence-level form of one step.
13. **F27 versus F12 and F11.** When F27 is active (revision mode), F12 and F11 should not add material that the source lacked unless the user allows added content. [inference]

## Not verified
- The ICLR 2025 "Curse of Instructions" paper itself (OpenReview browser check); its numbers above come from the authors' extended EMNLP paper, and the self-refinement figures from a secondary page only.
- O'Keefe (1999) two-sided messages; Frazier et al. (1984); Kieras (1978); Dixon (1982); Shubert et al. (1995); Gordon et al. (1993); Bransford and Johnson (1972): publisher pages blocked, so only snippets.
- Exact effect sizes in Rey (2012) and Spyridakis and Isakson (1998).
- Hoare (1969): scanned PDF without text.
- The American Press Institute sentence-length figures: no primary source found.
- Contents of the National Institute of Korean Language guide PDF.
- No controlled study found on reason clauses in prompts or on optimal instruction length for writing-style constraints.

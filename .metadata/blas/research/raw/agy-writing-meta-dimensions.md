status: success
provider: antigravity
session_id: 066eee17-1afe-4591-9123-a6f250334adf
calls: 2
note: The first answer came back in Korean, so I asked for an English re-issue and re-verification. The provider did not say which sources it actually opened. It dropped no sources and marked none as unverified. Several 2025-2026 citations (arXiv 2610.22940, the 2026 ACL Anthology items) are unconfirmed and should be opened before they are relied on.
---
This report separates established findings `[Established]`, design inference `[Inference]`, and gaps `[Unverified]`.

## 1. Frameworks Decomposing Style and Register `[Established]`

1. **Register**: [Halliday (1978), *Language as Social Semiotic*](https://archive.org/details/languageassocial0000hall) names **field** (action and topic), **tenor** (roles, status, familiarity), and **mode** (medium and rhetorical role).
2. **Multidimensional analysis (MDA)**: [Biber (1988), *Variation across Speech and Writing*](https://doi.org/10.1017/CBO9780511621024) names six dimensions: (1) involved vs. informational, (2) narrative vs. non-narrative, (3) explicit vs. situated reference, (4) overt persuasion, (5) abstract vs. concrete, (6) on-line elaboration. [Biber & Conrad (2009), *Register, Genre, and Style*](https://doi.org/10.1017/CBO9780511814358) split functional **register**, structural **genre**, and aesthetic **style**.
3. **Functions of language**: [Jakobson (1960/1966), in Sebeok (Ed.), *Style in Language*](https://archive.org/details/styleinlanguage00sebe) names **referential**, **emotive**, **conative**, **phatic**, **metalingual**, and **poetic**.
4. **Rhetorical situation**: [Bitzer (1968), *The Rhetorical Situation*](https://openalex.org/W45197673) names **exigence**, **audience**, and **constraints**. [Aristotle, *Rhetoric* (tr. Roberts)](http://classics.mit.edu/Aristotle/rhetoric.html) names **ethos**, **pathos**, and **logos**.
5. **Five styles**: [Joos (1962/1967), *The Five Clocks*](https://archive.org/details/fiveclockslingui0000mart) names **frozen**, **formal**, **consultative**, **casual**, and **intimate**.
6. **Audience design**: [Bell (1984), *Language style as audience design*](https://doi.org/10.1017/S004740450001037X) names **addressee**, **auditor**, **overhearer**, and **eavesdropper**, plus initiative **referee design**.
7. **Cooperative maxims**: [Grice (1975), *Logic and Conversation*](https://brill.com/display/book/edcoll/9789004368811/BP000003.xml) names **Quantity**, **Quality**, **Relation**, and **Manner**.
8. **Stylometry and idiolect**:
   - [Mosteller & Wallace (1964), *Inference and Disputed Authorship: The Federalist*](https://archive.org/details/inferencedispute00most) and [Burrows (2002), *'Delta': a Measure of Stylistic Difference*](https://doi.org/10.1093/llc/17.3.267) isolate **function-word frequencies**.
   - [Stamatatos (2009), *A survey of modern authorship attribution methods*](https://doi.org/10.1002/asi.21001) lists **character** (n-grams, punctuation), **lexical**, **syntactic**, **semantic**, and **application-specific** features.
   - [Coulthard (2004), *Author Identification, Idiolect, and Linguistic Uniqueness*](https://doi.org/10.1093/applin/25.4.431) isolates **multi-word co-selections**.
9. **Clarity and grace**: [Williams (1981/2010), *Style: Lessons in Clarity and Grace*](https://archive.org/details/stylelessonsincl0000will) names **characters as subjects**, **actions as verbs**, **old-before-new**, **stress position**, and concision.
10. **Classic style**: [Pinker (2014), *The Sense of Style*](https://stevenpinker.com/publications/sense-style-thinking-persons-guide-writing-21st-century) names **classic style** (prose as a window, **joint attention**, low metadiscourse), the **curse of knowledge**, and **arcs of coherence**.
11. **Reader expectations**: [Gopen & Swan (1990), *The Science of Scientific Writing*](https://openalex.org/W1642165138) names **topic position** (subject-verb proximity) and end-of-clause **stress position**.
12. **Brand guides**:
    - [Mailchimp (2023), *Voice and Tone*](https://styleguide.mailchimp.com/voice-and-tone/) separates a constant **voice** from a situation-reactive **tone**.
    - [Moran / NN/g (2016/2024), *The Four Dimensions of Tone of Voice*](https://www.nngroup.com/articles/tone-of-voice-dimensions/) scores **formal-casual**, **serious-funny**, **respectful-irreverent**, and **enthusiastic-matter-of-fact**.

## 2. Stable Identity vs. Per-Task Variables

- `[Established]` Halliday (1978), Biber & Conrad (2009), Bell (1984), and Bitzer (1968) establish that register and genre vary with topic, reader, medium, and exigence. Mailchimp's voice, Stamatatos's character, function-word and punctuation rates, and Coulthard's collocations persist across tasks.
- `[Inference]` **Persistent profile**:
  - ethos
  - stance and hedging
  - voice baseline and tone bounds
  - evidence habits
  - default knowledge floor
  - syntax and rhythm
  - punctuation and layout
  - replacement lexicon
  - writing samples
- `[Inference]` **Per-task inputs**:
  - audience (expertise, status, addressee vs. auditor)
  - exigence and function
  - genre and medium
  - tone offset (Joos, NN/g)
  - target language and honorifics

## 3. Critique of the Starting Guess and a Six-Document Partition

**Critique** `[Inference]`
- **Wrong**:
  - Freezing tone or register in the profile breaks the adaptation that Halliday, Bell, and Mailchimp describe.
  - Merging "sentences and arguments" mixes clause-level cohesion (Williams, Gopen & Swan) with macro structure (Pinker, Grice).
- **Redundant**: persona and tone overlap, which raises caricature risk ([Zheng et al., 2023](https://arxiv.org/abs/2311.10054); [Cheng et al., 2023](https://arxiv.org/abs/2310.11501)).
- **Missing**:
  - stance and hedging
  - evidence habits
  - formatting mechanics
  - per-task audience, kept separate from the default posture
  - taboo rules framed as replacements
  - few-shot anchors

**Proposed partition: six documents, at most 1 KB each, overwrite-only** `[Inference]`

1. `01-stance-voice.md` holds ethos, certainty and hedging, voice center, NN/g tone bounds, and referee posture.
   - Examples: "Label facts, inferences, gaps"; "Scope claims ('in corpus X'), cut 'maybe'"; "Stay matter-of-fact; skip meta-signposting ('In this paper...')".
   - Must not hold: task reader or genre, word lists, clause length.
2. `02-discourse-evidence.md` holds the argument arc, evidence priority, knowledge floor, and Gricean concision.
   - Examples: "Lead with the claim; place caveats last"; "Rank metrics and primary sources above anecdotes (at most one analogy per section)"; "Define jargon once; one sub-claim per paragraph".
   - Must not hold: clause grammar, tone labels, punctuation.
3. `03-syntax-cohesion.md` holds agent-verb alignment, nominalization caps, old-to-new flow, the stress slot, and cadence.
   - Examples: "Put agents in subjects, actions in verbs"; "Open with given context; put conclusions in stress slots"; "Follow two long clauses with one sentence under 12 words; drop 'moreover'".
   - Must not hold: macro order, vocabulary bans, layout.
4. `04-lexicon-taboo.md` holds lexical stratum, collocations, and at most 8 banned-to-preferred pairs.
   - Examples: "Prefer plain verbs ('use', 'show') over Latinate ('utilize')"; "Replace AI cliches ('delve', 'underscore') with concrete verbs or numbers"; "Replace intensifiers ('very') with bounds".
   - Must not hold: personality traits, syntax, bullets.
5. `05-formatting-mechanics.md` holds prose-vs-list rules, punctuation signature, and heading and bolding norms.
   - Examples: "Default to prose; bullets only for 3 or more parallel items"; "Cap parentheticals at one per paragraph, under 10 words"; "Bold key terms only; omit exclamation marks and emojis".
   - Must not hold: word meaning, argument arc, attitude.
6. `06-calibration-samples.md` holds 2 to 3 raw excerpts from different genres, at most 1 KB in total, replaced by overwriting.
   - Examples: "[Slot 1: about 110-word analysis paragraph]"; "[Slot 2: about 80-word critique email]"; "[Slot 3: about 60-word technical note; overwrite a slot to update]".
   - Must not hold: meta-commentary, task instructions, more than 3 samples.

`[Unverified]` No controlled ablation was found comparing a 4-6 x 1 KB split against one monolithic prompt.

## 4. LLM Style Conditioning Evidence (2022-2026)

**Descriptions vs. examples** `[Established]`
- [Jemama & Kumar (2025), *How Well Do LLMs Imitate Human Writing Style?*](https://arxiv.org/abs/2509.24930) tested Llama, Qwen, and Mixtral. Prompting strategy mattered more than model scale.
  - Zero-shot statistical summaries scored 3.1%-6.9%, against 91%-100% for two-paragraph few-shot prompts. That is up to **23.5x** higher style-matching accuracy (Llama-4-Scout-17B: 98.8% vs. 4.2%).
  - Completion-style prompting reached 99.9%, yet matched outputs stayed more predictable than human text (perplexity 15.2 vs. 29.5).
- [Wang et al. (2025), *Catch Me If You Can? Not Yet*](https://arxiv.org/abs/2509.14543), across more than 400 authors, found few-shot prompting imitates news and email better than blog and forum prose.
- [Kim & Jurgens (2026), *Interpreting Style Representations via Style-Eliciting Prompts*](https://aclanthology.org/2026.findings-acl.2039/) report that free-form style descriptions suffer bias and hallucination. Structured style-eliciting prompts (1,010 features, 26 categories) beat direct baselines.
- [Yang & Carpuat (2025), *Steering LLMs with Register Analysis*](https://arxiv.org/abs/2505.00679) report that Biber-based prompts improve style transfer and meaning preservation.
- [Tao et al. (2024), *CAT-LLM*](https://arxiv.org/abs/2401.05707) report that word- and sentence-level style definitions help long Chinese style transfer.
- [Yeh et al. (2024), *GhostWriter*](https://arxiv.org/abs/2402.08855) combine example learning with editable controls.
- [Tang et al. (2025), *The Few-shot Dilemma*](https://arxiv.org/abs/2509.13196) show that too many examples cause over-prompting collapse, which favors small curated sets.

**Failure modes** `[Established]`
- **Caricature**:
  - [Cheng et al. (2023), *CoMPosT*](https://arxiv.org/abs/2310.11501) formalize it.
  - [Nudo et al. (2025), *Generative Exaggeration in LLM Social Agents*](https://arxiv.org/abs/2507.00657) show richer context exaggerates traits past human baselines.
  - [Zheng et al. (2023), *When 'A Helpful Assistant' Is Not Really Helpful*](https://arxiv.org/abs/2311.10054) find role personas do not improve accuracy.
- **Drift**:
  - [Li et al. (2024), *Measuring and Controlling Instruction (In)Stability*](https://arxiv.org/abs/2402.10962) show instruction drift within about 8 turns, attributed to attention decay.
  - [Dongre et al. (2025), *Drift No More?*](https://arxiv.org/abs/2510.07777) model multi-turn drift and recovery by reminders.
  - `[Unverified]` Drift rates within a single long document for a 1 KB profile.
- **Overuse and pink elephants**:
  - [Juzek & Ward (2025), *Why Does ChatGPT 'Delve' So Much?*](https://arxiv.org/abs/2412.11385) link RLHF to 21 overused words (delve, intricate, underscore).
  - [Milička et al. (2025), *Benchmark of stylistic variation in LLM-generated texts*](https://arxiv.org/abs/2509.10179) map Biber-dimension shifts across 16 LLMs.
  - [Castricato et al. (2024), *Suppressing Pink Elephants*](https://arxiv.org/abs/2402.07896) show that negative constraints can activate the forbidden terms.
- `[Inference]` The most reliable profile form is operational rules (documents 01-05) plus 2 to 3 raw samples (06), with replacement pairs instead of bare bans.

## 5. English Profile to Korean Output

- `[Inference]` These transfer: stance and hedging (01), claim-first arc, evidence rank, and knowledge floor (02), and list norms (05). Cultural discourse conventions moderate this ([Kaplan, 1966](https://doi.org/10.1111/j.1467-1770.1966.tb00804.x)).
- `[Established]` These do not transfer:
  1. **Honorifics and endings.**
     - [Sohn (1999), *The Korean Language*](https://archive.org/details/koreanlanguage0000sohn) and [Yeon & Brown (2011), *Korean: A Comprehensive Grammar*](https://www.routledge.com/Korean-A-Comprehensive-Grammar/Yeon-Brown/p/book/9781138064492) document grammaticalized speech levels (hapsyo-che, haeyo-che, haera-che, hae-che), subject and object honorifics (-si-, lexical alternates), and epistemic and interpersonal sentence endings.
  2. **Topic prominence and subject drop.**
     - [Li & Thompson (1976), *Subject and Topic*](https://www.routledge.com/Subject-and-Topic/Li/p/book/9781041288220) show Korean favors topic-comment structure and frequent subject omission. A literal English "agent as subject" rule would read unnaturally.
  3. **LLM Korean failures.**
     - [Cihlar et al. (2026), *Investigating the Automatic Translation of Korean Honorifics*](https://aclanthology.org/2026.iaai-1.3/) find translation-tuned LLMs overuse polite forms.
     - [Cho & Kwon (2026), *Can language models process linguistic deference?*](https://aclanthology.org/2026.scil-main.35/) show LMs favor overt honorifics through surface heuristics, regardless of subject status.
     - [Kim & Lee (2026), *Beyond Surface Cues: Robust LLM-Generated Korean Text Detection*](https://arxiv.org/abs/2610.22940) observe LLMs collapsing Korean's four speech levels toward uniform formality and repetitive endings.
- `[Inference]` Korean overrides are needed for speech level, endings, Sino-Korean vs. native lexis, and Korean samples (in 06).
- `[Unverified]` No English-profile vs. Korean-profile ablation on Korean generation was found.

## Recommended Documents `[Inference]`

| Document | Cap | Dimensions owned | Must not hold | EN to KO transfer |
|---|---|---|---|---|
| `01-stance-voice.md` | 1 KB | Ethos, hedging, voice and tone bounds | Task reader or genre, lexis, syntax | High (minus honorifics) |
| `02-discourse-evidence.md` | 1 KB | Argument arc, evidence, knowledge floor | Clause grammar, tone, layout | High (discourse logic) |
| `03-syntax-cohesion.md` | 1 KB | Agent-verb, old-new, stress, cadence | Macro order, word bans, layout | Low (topic and subject-drop rules) |
| `04-lexicon-taboo.md` | 1 KB | Lexical stratum, replacement bans | Traits, syntax, layout | No (language-specific) |
| `05-formatting-mechanics.md` | 1 KB | Paragraph size, bullets, punctuation | Word choice, argument, attitude | Partial (spacing and marks) |
| `06-calibration-samples.md` | 1 KB | 2 to 3 raw multi-genre excerpts | Meta-notes, more than 3 samples | No (native text needed) |

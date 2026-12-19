# Storing a writer's style compactly: literature research

Scope: how a persistent style profile should be split into a small, fixed set of short documents that a language model reads before it writes or edits prose, and how those documents can be kept free of contradiction and bloat. This is research only. It does not design software.

Labels: **[opened]** means I read it in the source at the URL given. **[snippet]** means I saw it only in a search result. **[inference]** means it is my own reasoning from the opened material. Numbers are given only where I read them in the source.

Research date: 2026-12-19.

---

## 0. Summary of findings

1. **Voice and tone are separate things, and only voice is persistent.** Every professional style guide I opened says that voice stays the same while tone changes with the reader and the situation (Mailchimp, Microsoft, 18F, Atlassian, Nielsen Norman Group) [opened]. Biber and Conrad make the same split in linguistics: *style* is an author's aesthetic preference that the situation does not motivate, while *register* (Halliday's field, tenor and mode) and *genre* belong to the situation [opened]. So a persistent document called "tone" is the wrong partition. Tone, audience, genre and purpose have to be supplied for each task [inference].
2. **Samples beat descriptions by a large margin, but only for what the studies measured.** In Jemama and Kumar (2025), prompting with a statistical *description* of an author gave under 7% imitation accuracy for all five models. One sample paragraph gave 67.6–94.7%, and two paragraphs gave 91–100% [opened]. Wang et al. (2025) found that going from 2 to 10 samples changed their metrics "very little", and that choosing samples on the same topic *hurt* attribution [opened]. Nobody has yet tested whether descriptions add anything *on top of* samples (section 2.4).
3. **Contradictions cannot be fixed with a precedence rule. They must be made structurally impossible.** When instructions conflict, models mostly follow the first one, ignore both in about 29% of cases (PRIMEBench), and do not reliably respect a system-over-user hierarchy (Control Illusion; WhoWins) [opened]. Anthropic's Claude Code documentation says that when two instructions contradict each other, Claude may pick one arbitrarily [opened].
4. **Hard caps work only when the code enforces them.** MemGPT rejected an over-limit edit with a fixed error message saying that the edit exceeded the 2,000-character limit [opened]. A later Letta write path skipped that check, and blocks then grew without bound [opened]. A cap written only as an instruction to the model is not a cap [inference].
5. **Korean needs its own slots.** An English profile cannot fix the Korean speech level and sentence endings, the comma and spacing habits, or the balance between Sino-Korean and native words. These are exactly the features that separate model-written Korean from human Korean: comma features gave an AUROC of 94.88 on essays in KatFishNet, and 시사하다 ("suggest") appeared in 21.4% of 2026 abstracts against 5.3% expected [opened].
6. **Verdict on the count:** five persistent documents (voice, lexicon, sentence flow, mechanics, samples) plus one per-task occasion card that is never persisted. The evidence firmly supports the voice/occasion split and the use of samples. It supports the exact number five, rather than four or six, only weakly (section 5.2).

---

## A. Partition evidence: which style dimensions are separable and stable

### A.1 Halliday: register is a property of the situation

- Halliday and Hasan describe register through three situational variables [opened, https://en.wikipedia.org/wiki/Register_(sociolinguistics)]:
  - **field**: the activity, the purpose and the subject matter;
  - **tenor**: the role relationships between the participants;
  - **mode**: the function of the text in the event, including the channel (spoken or written) and the rhetorical genre (narrative, persuasion and so on).
- Register is variation by *use*, that is, by situation. Dialect is variation by *user*. The article notes that the line between the two is not always sharp [opened, same URL].
- **[inference]** Field, tenor and mode cover audience, purpose and genre, which are the things the requester sees changing between a technical document, an argument, a logical exposition and a letter. They are properties of the occasion, not of the writer, so they belong in a per-task input and not in the persistent profile.

### A.2 Biber's multidimensional analysis, and Biber and Conrad's register / genre / style

- Biber's dimensions of English variation [opened, https://www.uni-bamberg.de/fileadmin/eng-ling/fs/Chapter_21/23DimensionsofEnglish.html]:
  1. involved versus informational production;
  2. narrative versus non-narrative;
  3. elaborated versus situation-dependent reference;
  4. overtly argumentative versus not;
  5. abstract versus non-abstract;
  6. a sixth dimension that the page leaves unnamed;
  7. academic hedging.

  The page presents these as dimensions on which *registers and communicative situations* differ. It makes no claim that they characterise individual authors [opened].
- Biber and Conrad, *Register, Genre, and Style*, chapter 1 [opened, preview PDF at https://api.pageplace.de/preview/DT0400.9780511654442_A23679303/preview-9780511654442_A23679303.pdf; book page https://www.cambridge.org/core/books/register-genre-and-style/55217DB70BD87C93FA2BBA70DB4C2575]. The book treats register, genre and style as three perspectives on the same texts:
  - The **register** perspective looks at pervasive linguistic features such as pronouns and verbs. Those features occur because they serve the communicative purpose and situation.
  - The **genre** perspective looks at the conventional structures of a *complete* text, for example how a letter opens and closes.
  - The **style** perspective looks at the same pervasive features as register does, but for features that the situation does *not* motivate. They reflect aesthetic preferences tied to particular authors or periods.
- **[inference]** This is the cleanest theoretical basis for the partition:
  - **Style** (author-stable, aesthetic) goes in the persistent profile.
  - **Register** (situational and functional) goes in the per-task input.
  - **Genre** (whole-text conventions) also goes in the per-task input, as a fixed preset for each document type.

  The requester has seen a technical document or PR description turn into longer, more conversational prose. That outcome is what one would expect if a tool pushes every text toward the "involved" end of Biber's first dimension whatever the register. This is a hypothesis, and I did not test it against the humanizer's code.

### A.3 Stylometry: which feature families identify an author

- Stamatatos (2009) [opened, https://icsdweb.aegean.gr/stamatatos/papers/survey.pdf; publisher page https://onlinelibrary.wiley.com/doi/abs/10.1002/asi.21001]:
  - Function words are used largely unconsciously and do not depend on topic, so they capture an author's stylistic choices across topics. A few hundred words are enough to attribute authorship, against several thousand for topic classification.
  - Character n-grams were the most effective features in a comparison by Grieve (2007). Only a combination of frequent words and punctuation marks beat them.
  - Style is generally treated as orthogonal to topic. Features specific to a genre or topic can be defined only within that genre.
  - A good evaluation corpus has to be controlled for genre and topic, because genre and topic confound attribution.
- Huang et al. (2024) survey [opened, https://arxiv.org/html/2408.08946]:
  - It groups features as lexical, syntactic, semantic, structural and content-specific.
  - Content-specific features are the most tied to topic.
  - Accuracy falls when known and query texts differ in topic or genre.
  - Authors who adapt to different genres dilute their identifiable traits.
- **[inference]** The features that most reliably identify a writer (function-word rates, character patterns, punctuation) are unconscious and fine-grained, so they are hard to state as rules. That favours putting them in samples rather than descriptions. The one family that *can* be stated as rules is punctuation and mechanics, which supports a separate mechanics slot. Because authors adapt to genre, a single profile cannot fix every surface feature across all genres.

### A.4 Professional style guides: how each is partitioned, and how long its voice statement is

| Guide | Voice versus tone | Core voice statement | How the guide is partitioned | Source |
|---|---|---|---|---|
| Mailchimp | Voice is constant. Tone adjusts to the reader's emotional state. | One persona sentence of about 18 words, plus 4 traits (plainspoken, genuine, translators, dry humour) [opened] | 17 sections, including Voice and Tone; Grammar and Mechanics; Word List; and separate pages for each content type (educational, legal, email, social, accessibility, translation) [opened] | https://styleguide.mailchimp.com/voice-and-tone/ |
| Microsoft Writing Style Guide | Voice is constant. Tone adapts, from serious to lighthearted, to the context and the customer's state of mind. | 3 principles (warm and relaxed; crisp and clear; ready to lend a hand), one line each, plus 3 style tips. The whole page is about 350 words [opened] | A brand-voice page with linked sections for style and voice tips [opened] | https://learn.microsoft.com/en-us/style-guide/brand-voice-above-all-simple-human |
| Google developer documentation style guide | One voice-and-tone page | One sentence of about 23 words: conversational, friendly, respectful, no slang [opened] | That page holds an "avoid" list (jargon, placeholder phrases such as "please note", long-winded sentences, the same opening repeated, "simply" or "easy" in procedures) and an example table comparing too informal, about right and too formal [opened] | https://developers.google.com/style/tone |
| 18F Content Guide | Voice is the stable personality. Tone is the attitude or emotional context of one piece. | 5 one-word traits (authoritative, conversational, friendly, instructive, welcoming) [opened] | Tone guidance is keyed to the reader's situation, for example an obituary versus a technical blog post [opened] | https://guides.18f.org/content-guide/our-style/voice-and-tone/ |
| Atlassian Design System | Voice is the personality (bold, optimistic, practical with a wink). Tone shifts with the user's situation. | 3 traits plus 6 one-line principles [opened] | Each trait carries "more" and "less" guidance for each situation, for example more direct and concise when the user is blocked by an error [opened] | https://atlassian.design/foundations/content/voice-tone |
| GOV.UK | Tone has its own subpage | Not read. The subpage redirected and the plain-language page returned a 404 error. | Eight writing-guideline subpages (user needs, structure, clear language, tone, links, titles, summaries, change notes), plus a separate A to Z style guide for individual words [opened] | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/ |
| Nielsen Norman Group | Personality stays constant. Tone varies with the user's emotional state and the topic. | Four tone dimensions: formal–casual, serious–funny, respectful–irreverent, matter-of-fact–enthusiastic. They were reduced from 37 tone words, and a 50-person survey showed significant but modest differences of about 0.5–1 point on a 5-point scale [opened] | — | https://www.nngroup.com/articles/tone-of-voice-dimensions/ |

Observations:
- **Short voice statements.** Every core voice statement I could measure runs from one sentence (about 18–23 words) to three to six one-line traits. None is longer than a short page [opened]. **[inference]** A persistent voice document of about 600–800 bytes is in line with what professional guides find enough.
- **Recurring compartments.** The guides keep returning to the same compartments [opened]:
  - voice, which is constant;
  - tone, which depends on the situation;
  - grammar and mechanics;
  - a word list;
  - one page per content type, which is a genre preset.

  **[inference]** Mapped onto the requester's needs, that gives four persistent documents (voice, word list, mechanics, sentence and paragraph habits), with tone and content type going to the per-task card.
- **[inference]** The requester's original four documents were persona, word distinctions, tone and sentence development. "Persona" and "tone" overlap: both describe the speaker's attitude. The style guides resolve that overlap by making voice persistent and tone situational. Keeping both as persistent documents gives two owners for one dimension, which is the most likely source of contradictions.

### A.5 Derived partition

| Dimension | Stable for the writer, or set by the occasion? | Evidence | Where it goes |
|---|---|---|---|
| Voice and stance (who speaks, relation to the reader, certainty and hedging, humour) | Stable | Style guides on voice; Biber and Conrad on the style perspective | Persistent: voice |
| Word choice and term distinctions | Mostly stable; content words depend on topic | Stamatatos (function words); word lists in the guides | Persistent: lexicon |
| How sentences and paragraphs unfold (length, information order, connectives) | Stable at the level of habit, though genre shifts it | Stylometry (syntactic features); Biber and Conrad (style uses the same pervasive features as register) | Persistent: sentence flow |
| Punctuation, spacing, formatting | Stable, and highly identifying | Stamatatos (punctuation, character n-grams); KatFishNet (commas, spacing) | Persistent: mechanics |
| Unconscious texture (function-word rates, rhythm) | Stable, but cannot be described | Stamatatos; Jemama and Kumar (descriptions under 7%) | Persistent: samples |
| Tone (formal–casual, serious–funny and so on) | Occasion | All guides; Nielsen Norman Group | Per task |
| Audience and relationship (tenor) | Occasion | Halliday | Per task |
| Purpose and subject (field) | Occasion | Halliday | Per task |
| Genre and whole-text structure (technical document, argument, letter) | Occasion | Biber and Conrad on genre; Biber's dimensions | Per task (a fixed preset for each genre) |
| Interventions (whether facts may be added, length target) | Occasion | — | Per task |

**[inference]** The evidence supports **five persistent documents and one per-task card**. My confidence is: high that tone, genre and audience must leave the persistent profile; high that samples belong in it; moderate that mechanics deserves its own document (it rests on the Korean evidence and on how the guides are organised); low on the exact number. No study compares the number of partitions directly.

---

## B. Descriptions versus samples

### B.1 Jemama and Kumar (2025), "How Well Do LLMs Imitate Human Writing Style?" [opened, https://arxiv.org/html/2509.24930]

- **Models:** Llama-3.3-70B-Instruct, Llama-4-Scout-17B-16E, Mixtral 8x7B, Qwen 2.5 14B Instruct, Qwen 2.5 32B Instruct.
- **Data:** IvyPanda academic essays and EssayForum conversational essays. There were 1,000 held-out authors per model and condition, and the target was a 300–500-word essay.
- **Conditions:**
  - zero-shot: a statistical profile only, with syntax counts, punctuation ratios and common bigrams;
  - one-shot: the author's single longest paragraph, with an instruction to write on a different topic;
  - few-shot: the author's two longest paragraphs;
  - completion: the first half of the essay, to be continued.
- **Results** (imitation accuracy as judged by the authors' verifier, which reaches 97.49% same-domain accuracy):

| Model | Description only | 1 paragraph | 2 paragraphs | Completion |
|---|---|---|---|---|
| Mixtral 8x7B | 6% | 74% | 91% | 100% |
| Qwen 2.5 14B | 5.26% | 94.7% | 100% | 99% |
| Qwen 2.5 32B | 3.1% | 89.9% | 96.6% | 96.9% |
| Llama-3.3-70B | 6.9% | 78.2% | 95% | 99.9% |
| Llama-4-Scout | 4.2% | 67.6% | 98.8% | 99.9% |

- **Other findings:**
  - The prompting strategy influenced style fidelity more than model size did.
  - One-shot results varied widely between models.
  - Model outputs had much lower perplexity than human essays: about 15–16 against 29.5.
- **Problems with the paper:** It contains internal inconsistencies. The text says four of five models reached at least 99.9% on completion, but the table shows three. It also gives two different averages for model perplexity. The paper does not study diminishing returns beyond two paragraphs, and it does not study copying [opened].
- **[inference]** The "description" condition here was a statistical profile, not a well-written human style guide. So the result shows that numeric feature descriptions do not transfer style. It does not show that a careful rule list is worthless. The jump from one to two paragraphs (Llama-4-Scout went from 67.6% to 98.8%) suggests that **two short samples are the knee of the curve** in this setup.

### B.2 Wang et al. (2025), "Catch Me If You Can? Not Yet" (EMNLP 2025 Findings) [opened, https://arxiv.org/html/2509.14543v1; https://aclanthology.org/2025.findings-emnlp.532/]

- **Models:** GPT-4o, GPT-4o-mini, Gemini-2.0-Flash, Gemma-3-27B, DeepSeek-V3 and Llama-4-Maverick, at temperature 0.
- **Data:** more than 400 authors from four genres: Enron email (150 authors), Blog (100), CCAT50 news (50) and Reddit (100). Average lengths were roughly 309 to 584; the page does not state the unit.
- **Main setting:** 5 samples from the same author. A follow-up varied the number of samples from 2 to 10.
- **Results:**
  - Five samples beat zero samples in every cell. For GPT-4o, top-5 authorship attribution rose from 28.62 to 59.65 on Enron and from 17.22 to 39.39 on Blog.
  - Informal genres stayed hard. GPT-4o's verification accuracy on Blog was only 19.37 with five samples.
  - Going from 2 to 10 samples changed the metrics very little. The page gives no plateau value.
  - **Choosing samples on the same topic hurt.** Enron attribution fell from 69.33 to 36.00, and Blog from 43.93 to 22.13. The authors attribute this to reduced stylistic diversity.
  - Choosing samples by matching length raised the rate at which outputs were classified as human-written (Reddit, from 10.90 to 51.50) but lowered style-model accuracy (from 71.80 to 56.60).
- **Failure modes reported:** Without samples, output defaults to a generic average tone. The paper did not compare explicit style descriptions with samples, had no human evaluation, and tested within one genre only [opened].
- **[inference]** Samples should be **diverse in topic and genre-labelled**, not chosen to resemble the current task. Gains flatten early, so a small sample budget is not a large loss once there are two or more samples. Note, however, that each sample in this study was a few hundred words, far more than fits in 1 KB.

### B.3 Other work on in-context style imitation

- **STYLL** (Patel et al., "Low-Resource Authorship Style Transfer", AAAI 2024) [opened, https://arxiv.org/html/2212.08986v3]:
  - It uses 16 posts per target author, each about 500 tokens.
  - The model first summarises the posts into a few comma-separated adjectives, which the paper calls style descriptors (for example "clear, concise, persuasive, intelligent").
  - It then prompts with both the descriptors and the examples.
  - The paper reports a descriptor ablation in Appendix D, but the version I could extract does not contain that appendix. Whether descriptors helped on top of examples therefore remains **unverified**.
  - The paper includes a "copy the target post" baseline, which shows that copying a sample is a known shortcut that style metrics can reward [opened, PDF text].
- **Bhandarkar et al. (2024)**, "Emulating Author Style", tested 12 off-the-shelf models and concluded that they fall short of effective author emulation [opened, abstract only: https://aclanthology.org/2024.personalize-1.6/]. The strategies and numbers were not on the abstract page.

### B.4 Cross-language transfer: does a sample in one language help writing in another?

- **No study I found tests this directly.**
  - The one-shot style transfer method of 2025 (OSST) works on multilingual attribution data, but every evaluation stays within one language, and performance drops outside English [opened, https://arxiv.org/html/2510.13302v2].
  - Havaldar et al. (ACL 2025) report that politeness is often lost in translation, that LLM translations lean toward a neutral register, and that results are worse for non-Western languages [opened, abstract: https://aclanthology.org/2025.acl-long.1550/].
  - KatFishNet attributes model comma overuse in Korean partly to English-dominated training [opened, https://arxiv.org/html/2503.00032v2].
- **[inference]** An English sample is likely to transfer stance, structure and idea order, which work at the level of meaning. It is unlikely to transfer Korean endings, spacing or comma habits, and those are the features that identify Korean authorship (section D). That is the reason for a Korean sample. It is an untested hypothesis.

### B.5 Failure modes

- **Copying content from the sample.** STYLL's "copy the target" baseline [opened] and Jemama and Kumar's instruction to avoid repetition [opened] show that both groups saw copying as a risk. Neither paper measures it in the condition with samples. **[inference]** Label samples as "style reference, not content", and choose samples whose topic differs from typical tasks. Wang et al.'s result on same-topic samples points the same way.
- **Caricature and exaggeration.** CoMPosT (Cheng, Piccardi and Yang, EMNLP 2023) [opened, https://ar5iv.labs.arxiv.org/html/2310.11501]:
  - Caricature is defined by two measures. *Individuation* is how well a classifier tells the persona's output from a default persona; chance is 0.5. *Exaggeration* is the similarity to an axis running between the persona and the topic, scaled from 0 to 1.
  - All experiments used GPT-4.
  - General and uncontroversial topics were caricatured more than specific ones, and exaggeration fell as topic specificity rose.
  - Politicised and marginalised personas were caricatured most.
  - The authors recommend more specific topics and multifaceted personas.
  - **[inference]** A persona written as a list of adjectives ("witty, bold, warm") is the generic, low-specificity case, and it invites exaggeration. That matches the requester's complaint about over-expression. Write voice entries as concrete behaviours ("states the conclusion in the first sentence") rather than traits.
- **Drift.** Li et al. (2024) measured significant persona drift within eight rounds of conversation on LLaMA2-chat-70B; gpt-3.5-turbo held better but still lost about 10%. They link this to attention on system-prompt tokens dropping between turns. Re-sending the system prompt before each user turn worked as a mitigation but cost context [opened, https://arxiv.org/html/2402.10962v1]. **[inference]** A profile loaded once at the start of a session will fade. Injecting it at the point of use, for example when the user submits a prompt, is supported.
- **Generic averaging and informal genres.** Without samples, output converges to a generic tone, and informal genres such as blogs and forums are imitated worst [opened, Wang et al.].

---

## C. Contradiction and bloat control

### C.1 How models behave when instructions in the context conflict

- **PRIMEBench** (2026) [opened, https://arxiv.org/html/2606.22470]:
  - 216 prompts with incompatible pairs of instructions, tested on five small open models (1.1B–7B).
  - Models followed the first instruction about 48–50% of the time, the second about 21–22%, and *neither* about 29%.
  - With reasoning conflicts, they followed neither instruction about 70% of the time.
  - The type of conflict mattered more than model scale.
- **WhoWins** ("Position, Role or Label?", 2026) [opened, abstract: https://arxiv.org/abs/2610.33201]:
  - 14 open models and 1,887,356 scored replies.
  - Within one message, the first of two conflicting lines wins 72.42–94.66% of the time.
  - Across separate messages, the earlier line wins only 22.95–62.65% of the time.
  - A policy placed in the system message lost most conflicts to later lines in every Qwen model.
  - At most 2.92% of replies flagged or hedged the conflict, so the model almost never tells you that one happened.
- **Control Illusion** (2025) [opened, abstract: https://arxiv.org/abs/2502.15851]: separating system and user prompts does not give a reliable instruction hierarchy, even for simple formatting conflicts, and social framing such as authority or consensus can matter more than role.
- **Wallace et al. (2024)**, instruction hierarchy [opened, abstract: https://arxiv.org/abs/2404.13208]: the hierarchy has to be *trained* into the model. It is not inherent.
- **Knowledge-conflict survey** (Xu et al., 2024) [opened, https://arxiv.org/html/2403.08319v2]:
  - Models favour evidence that appears more often in the context.
  - They are sensitive to the order of the evidence.
  - Their accuracy at *detecting* contradictory documents is described as poor, especially for subjective contradictions.
- **Anthropic, Claude Code memory documentation** [opened, https://code.claude.com/docs/en/memory]:
  - When two instructions contradict each other, Claude may pick one arbitrarily.
  - When a user rule and a project rule conflict, Claude may follow either.
  - CLAUDE.md is delivered as a user message, and strict compliance is not guaranteed for vague or conflicting instructions.
  - The documentation recommends reviewing the files periodically and provides a prompt-audit command that looks for contradictions.
- **[inference]** Three conclusions follow:
  - A clause such as "lexicon overrides voice" will not be honoured reliably. Contradictions have to be prevented by construction.
  - Duplicating a rule raises its weight, because models favour frequent evidence. So a rule that appears in two documents silently becomes stronger than intended.
  - Contradictions about style are subjective, and models detect those poorly. An audit by the model alone is a weak safeguard, and a mechanical check is better where one is possible.

### C.2 Position effects and the effect of length

- **Lost in the Middle** (Liu et al., 2023) [opened, https://ar5iv.labs.arxiv.org/html/2307.03172]: GPT-3.5-Turbo answered multi-document questions with 75.8% accuracy when the answer document came first, and 53.8% when it was in the middle of 20 documents. That is below the 56.1% it scored with no documents at all. The effect also holds for models built for long contexts.
- **Context Rot** (Chroma, 2025) [opened, https://www.trychroma.com/research/context-rot]:
  - All 18 models tested lost performance as the input grew, even on simple tasks.
  - A single distractor already reduced performance.
  - On LongMemEval, focused prompts of about 300 tokens scored well above full prompts of about 113k tokens.
- **IFScale** (2025) [opened, https://arxiv.org/html/2507.11538v1]:
  - Accuracy at 10, 100 and 500 simultaneous instructions:
    - gemini-2.5-pro: 100%, 98.4%, 68.9%;
    - claude-sonnet-4: 100%, 94.4%, 42.9%;
    - gpt-4o: 94%, 49%, 15.4%.
  - The strongest models stay near perfect up to about 150 instructions.
  - Instructions placed earlier are favoured, and this primacy effect peaks at 150–200 instructions.
  - Under load, the typical error shifts toward silently omitting an instruction.
- **Vendor guidance:**
  - Claude Code: aim for under 200 lines per CLAUDE.md, because longer files reduce adherence. Auto memory loads only the first 200 lines or 25 KB of MEMORY.md, and when the file nears that limit Claude is reminded to keep one line per entry and move detail elsewhere [opened, https://code.claude.com/docs/en/memory].
  - GitHub Copilot: shorter instruction files are more likely to be processed fully. Use short imperative directives rather than narrative paragraphs, use distinct headings, give examples of correct and incorrect patterns, and avoid vague requests such as "be more accurate" [opened, https://docs.github.com/en/copilot/tutorials/customize-code-review].
- **[inference]** A 4 KB profile is roughly 40–60 short directives. That is well inside the range where frontier models stay near perfect on IFScale. The profile competes with the task's own instructions, though, so the budget is real. The most important entries should come first in each document.

### C.3 Size-capped, self-edited memory blocks

- **MemGPT** (Packer et al., 2023) [opened, https://arxiv.org/html/2310.08560]:
  - The main context has three parts: read-only system instructions, a fixed-size working context that can be written only through function calls, and a first-in-first-out message queue.
  - When the prompt reaches about 70% of the window, a memory-pressure warning is inserted.
  - At 100%, about half the window is evicted and the evicted part is folded into a recursive summary.
  - Errors, such as trying to add to a full context, are returned to the model.
- **What happens at the cap.** The original MemGPT rejected an over-limit edit with an error stating that the edit exceeded the 2,000-character limit and how many characters had been requested (7,194) [opened, https://github.com/cpacker/MemGPT/issues/7]. Another issue reports that an oversized persona loaded fine at start but failed on the first edit. The fix that followed validates only on first load [opened, https://github.com/letta-ai/letta/issues/612].
- **Letta:**
  - Each block has a label, a description of its purpose, a value and a character limit [opened, https://docs.letta.com/guides/agents/memory-blocks].
  - Setting the value through the API replaces the whole block rather than appending [opened, same page].
  - The documentation examples use 5,000 characters; I could not confirm the default in the source [opened for the examples; https://docs.letta.com/v1-sdk/memory/memory-blocks].
  - Issue #3241 reports that a newer write path skipped the limit check: writes succeeded silently, blocks grew past their limit, and the system prompt grew without bound. Maintainers called this intended and closed the issue [opened, https://github.com/letta-ai/letta/issues/3241].
- **[inference]** A cap works only when the code enforces it and rejects the write. A cap the model is merely asked to respect will be exceeded. Validating only at load time is also not enough: it must run on every write.

### C.4 Structured slots, replace versus append, consolidation

- **Mem0** (2025) [opened, https://arxiv.org/html/2504.19413]:
  - For each candidate fact, Mem0 retrieves the 10 most similar existing memories, and the model then chooses ADD, UPDATE, DELETE or NOOP.
  - DELETE removes memories that the new fact contradicts.
  - UPDATE replaces an entry only when the new fact carries more information.
  - The checks run in order: dissimilar leads to ADD, then contradiction to DELETE, then augmentation to UPDATE, otherwise NOOP.
  - The paper has no ablation that isolates the update step.
- **Generative Agents** (Park et al., 2023) [opened, https://ar5iv.labs.arxiv.org/html/2304.03442]:
  - Reflection is triggered when the summed importance of recent events passes 150, which happened about two or three times a simulated day.
  - Each reflection cites the memories it is based on.
  - Removing reflection lowered believability (TrueSkill 29.89 down to 26.88).
- **[inference]**
  - "Replace, not append" combined with "compare against existing entries before writing" is established practice for keeping memory free of duplicates and contradictions.
  - A periodic consolidation pass has evidence for improving quality, though that evidence comes from a different task.
  - Fixed, labelled slots with a stated purpose (as in Letta) make it possible to detect an entry that has been filed in the wrong place.

### C.5 Structural safeguards, each tied to its source

| # | Safeguard | What it prevents | Source |
|---|---|---|---|
| 1 | **One owner per dimension**: each dimension lives in exactly one document; tone, audience and genre live only in the per-task card | Duplicates (which silently gain weight) and contradictions between documents | Claude Code docs (contradiction leads to an arbitrary pick) [opened]; knowledge-conflict survey (frequent evidence wins) [opened]; style guides' voice/tone split [opened] |
| 2 | **Fixed, labelled slots with a one-line purpose and a written "must not hold" clause** | Misfiled entries, and documents drifting into each other's territory | Letta label and description fields [opened]; "must not hold" is my own extension [inference] |
| 3 | **Hard cap enforced by code that rejects the write** (no silent truncation, no instruction-only cap), checked on every write and not only at load | Unbounded growth | MemGPT error [opened]; Letta #612 and #3241 [opened] |
| 4 | **Count the cap in characters, or in bytes that account for Korean** | A cap that sets English and Korean entries unequal budgets | Letta counts characters [opened]; Korean takes 3 bytes per character in UTF-8, so 1 KB holds about 340 Korean characters [inference] |
| 5 | **Replace or merge, never append**: before a write, compare with similar entries and choose add, update, delete or no change | Duplicates, and contradictions between an old and a new entry | Mem0 [opened]; Letta's whole-block replacement [opened] |
| 6 | **Replacement pairs instead of open lists** ("avoid X, use Y"), with one key per term | Contradictory word rules; vague bans the model cannot act on | Word lists in Mailchimp and GOV.UK [opened]; Copilot (concrete correct and incorrect examples, no vague requests) [opened] |
| 7 | **Short imperative entries, one line each, most important first** | Adherence loss in long files; primacy bias working against key rules | Claude Code (one line per entry, under 200 lines) [opened]; Copilot [opened]; IFScale primacy [opened] |
| 8 | **No precedence clauses between documents**; prevent the conflict instead | False confidence that a hierarchy will be honoured | PRIMEBench, WhoWins, Control Illusion [opened] |
| 9 | **A periodic consolidation and audit pass**, with mechanical checks where possible (the same key in two documents, a term both preferred and banned) | Accumulated drift | Generative Agents reflection [opened]; Claude Code prompt audit [opened]; poor detection of subjective contradictions by models [opened, survey] |
| 10 | **Inject at the point of use** rather than once per session | Persona drift and decay of attention to the start of the context | Li et al. 2024 [opened]; Lost in the Middle [opened] |
| 11 | **Concrete behaviours, not adjectives**, in the voice document | Caricature and exaggeration | CoMPosT (less caricature with specific topics) [opened] |

---

## D. Korean

### D.1 What an English profile cannot express

- **Speech level and sentence endings.** Korean marks the speech level grammatically: 합쇼체 (-습니다), 해요체 (-어요) and the plain written style 해라체 (-다). English has no equivalent, so an English voice description cannot fix the level. **[inference]**
  - KITE (2025) tests switching between honorific and informal speech, but reports no separate score for it [opened, https://arxiv.org/html/2510.15558].
  - Search results also mention an ACL 2026 Industry Track study finding fine-grained honorific control unstable in current models, a benchmark of keeping and switching speech levels across multi-turn conversations ("Polite to Whom?"), and an LREC 2026 workshop paper finding that translation-tuned models prefer polite forms [snippet, https://www.dograh.com/hub/blogs/korean-text-to-speech-voice-agents; https://lrec.elra.info/lrec2026-ws-iaai-03].
- **Spacing and commas.** KatFishNet (Park et al., ACL 2025) [opened, https://arxiv.org/html/2503.00032v2; https://aclanthology.org/2025.acl-long.1030/]:
  - Models follow spacing rules strictly, while humans omit spaces for stylistic reasons.
  - Models use commas in more sentences, place them later in the sentence, and put them after connective endings and conjunctive adverbs where Korean orthography treats them as optional.
  - Comma features detected model text best: AUROC 94.88 on essays, 73.10 on poetry and 75.62 on abstracts.
  - Human text leans more on predicates and endings; model text leans more on nouns.
  - The paper does not analyse Sino-Korean versus native vocabulary.
- **Sino-Korean versus native vocabulary, and translationese:**
  - A study of 398,296 Korean journal abstracts [opened, https://arxiv.org/abs/2609.07447] found that 시사하다 ("suggest") appeared in 21.4% of 2026 abstracts against 5.3% expected, while plain verbs such as 알아보다 ("look into") fell to about a quarter of their expected frequency.
  - An expert-panel study [opened, https://arxiv.org/html/2601.19913v2] found that annotators identified model-written essays through translationese, optional commas, spacing, dense Sino-Korean nominalisation and an overly mature register. GPT-4o showed English-style modifier-heavy noun phrases and frequent pronouns; Solar showed connective-heavy sentences. Calibrated rubrics raised majority-vote accuracy from 0.60 to 0.90. This was a pilot with three annotators and one genre.

### D.2 Where a Korean-specific slot or sample cannot be avoided

**[inference]** Each of the following is grounded in the opened sources above.
- **Voice:** one line fixing the default speech level for each genre, for example the plain 해라체 for technical documents and 해요체 for letters. Without it the level is left to the model, and the sources show models lean toward neutral or polite forms.
- **Mechanics:** Korean comma and spacing rules, for example no comma after a connective ending unless it is needed to remove ambiguity. These are the most identifying signals of model-written Korean, and the English mechanics rules do not reach them.
- **Lexicon:** pairs replacing Sino-Korean words with native ones, for example 시사하다 → 보여 준다 and 진행하다 → a concrete verb. Also rules against modifier-heavy noun phrases and against overusing pronouns.
- **Samples:** at least one short Korean sample. Endings and comma habits are fine-grained, unconscious features of the kind that stylometry finds in samples rather than rules, and no evidence shows that an English sample transfers them.
- **Budget:** in UTF-8 a Korean sample costs about three times as many bytes as English, so a 1 KB sample holds only about 300–340 characters, roughly two or three sentences. A Korean sample does not fit in a "1 KB" slot measured in bytes unless the cap counts characters.

---

## E. Deliverables

### E.1 Recommended document set

These are five persistent documents plus one per-task card. The byte caps assume caps counted in characters, with a total of about 4,000 characters for the persistent set. Example entries are illustrative.

**1. `voice`: stance and speaker (cap 700 characters)**
- *Owns:* who is speaking, the stance toward the reader, how certain or hedged claims are, humour, and the default Korean speech level for each genre.
- *Evidence for keeping it separate:* every style guide separates a constant voice from a variable tone; Biber and Conrad describe style as author-specific [opened].
- *Must not hold:* tone or emotional adjustments for a particular occasion, audience, word lists, punctuation, or genre structure.
- *Example entries:*
  - "State the conclusion first, then the reason. Never open with background."
  - "Korean default: plain 해라체 (-다) in technical and spec documents; 해요체 only in letters."

**2. `lexicon`: word distinctions and replacement pairs (cap 900 characters)**
- *Owns:* preferred and banned terms, written as "avoid → use" pairs; definitions of terms that are easy to confuse; the abbreviation policy; Korean Sino-Korean → native pairs.
- *Evidence:* the word lists in Mailchimp and GOV.UK; Google's avoid list; Stamatatos on lexical features; the Korean findings on 시사하다 [opened].
- *Must not hold:* sentence-level patterns, tone, formatting, or any word that already appears in another document.
- *Example entries:*
  - "leverage → use; utilize → use"
  - "시사하다 → 보여 준다; 진행하다 → name the actual action"

**3. `flow`: how sentences and paragraphs unfold (cap 700 characters)**
- *Owns:* the sentence-length range; information order (known before new; definition before argument); connectives used and avoided; how a paragraph develops; one idea per sentence.
- *Evidence:* syntactic features in stylometry [opened]; the overlap of style and register features in Biber and Conrad [opened]; Google's warnings against choppy or long-winded sentences and repeated openings [opened].
- *Must not hold:* whole-document structure for a genre (that belongs to the per-task card), individual words, or punctuation.
- *Example entries:*
  - "Define a term in the sentence where it first appears, before using it in an argument."
  - "When describing a procedure, state the precondition, the action and the result together."

**4. `mechanics`: punctuation, spacing, formatting (cap 500 characters)**
- *Owns:* commas, dashes, list and heading habits, numerals, code formatting, and Korean comma and spacing rules.
- *Evidence:* the "Grammar and Mechanics" section in the guides; punctuation and character n-grams as authorship markers; KatFishNet comma and spacing findings [opened].
- *Must not hold:* rules about word choice or sentence order.
- *Example entries:*
  - "No em dashes; use a comma or a new sentence."
  - "Korean: no comma after a connective ending (-고, -며, -지만) unless it is needed to remove ambiguity."

**5. `samples`: calibration excerpts (cap 1,200 characters)**
- *Owns:* two short excerpts of the writer's own prose, each with a genre label, chosen from different topics. At least one should be Korean if Korean output matters.
- *Evidence:* Jemama and Kumar (description alone under 7%, two paragraphs 91–100%); Wang et al. (samples beat none; same-topic samples hurt) [opened].
- *Must not hold:* commentary, rules, or text the writer did not write, and no excerpts that share a topic with each other.
- *Example entries:*
  - "[EN · design note] <about 450 characters of the writer's own text>"
  - "[KO · PR description] <about 300 characters of the writer's own text>"

**Per-task occasion card (never persisted; chosen per request from fixed presets)**
- *Holds:* genre (technical document, PR or spec, argument, logical exposition, letter or essay) with its whole-text conventions; audience (tenor); purpose (field); tone position on the Nielsen Norman Group dimensions; whether facts may be added; and a target length, or an upper bound on length relative to the source.
- *Evidence:* Halliday; Biber and Conrad on genre; every guide's tone guidance; Nielsen Norman Group [opened].
- *Must not hold:* anything about the writer's identity.
- *Example entries:*
  - "genre=spec; audience=reviewing engineers; tone=matter-of-fact, formal; facts=no additions; length ≤ source"
  - "genre=letter; audience=colleague; tone=casual, warm; facts=allowed"

### E.2 Verdict on four versus six documents

- **Against the original four:** "persona" and "tone" overlap, and every source assigns tone to the occasion rather than the writer. Keeping both as persistent documents breaks the one-owner rule and is the likeliest source of the contradictions the requester wants to forbid. The original set also has no samples, which are the strongest lever measured, and no mechanics document, which is where most of the Korean signal lives [inference from opened sources].
- **Against the earlier six, as proposed:** that proposal had "stance and voice; discourse and evidence; syntax and cohesion; lexicon; formatting mechanics; samples". "Discourse and evidence" mixes the writer's habits with genre conventions such as how an argument or a spec is organised, and Biber and Conrad assign the latter to the genre perspective. The writer-stable part (for example "claim before evidence") fits in `flow`. The genre part belongs in the per-task card [inference].
- **Recommendation: five persistent documents plus one per-task card.** If the requester prefers a round six, the per-task presets can count as the sixth, as long as they are never merged into the persistent identity.
- **Confidence:**
  - high that tone, genre and audience must leave the persistent profile;
  - high that samples must be included;
  - moderate that mechanics is worth its own slot;
  - low on five versus six as such, because no study compares partition counts.

### E.3 Structural safeguards

See the table in section C.5. The four with the strongest evidence are:
- a hard cap rejected by code on every write (MemGPT, Letta);
- one owner per dimension with no precedence clauses (Claude Code docs, PRIMEBench, WhoWins, Control Illusion);
- replace or merge rather than append (Mem0);
- short, one-line imperative entries, most important first (Claude Code, Copilot, IFScale).

### E.4 What remains unproven and would need an experiment

1. **Whether descriptions add anything once samples are present.** Jemama and Kumar's descriptions were statistical, Wang et al. made no comparison, and I could not read STYLL's ablation. *Experiment:* on the writer's own corpus, compare samples only, rules only, and samples plus rules, scored by an authorship verifier and a blind human preference judgement.
2. **Whether about 1,200 characters of samples is enough.** The published studies used whole paragraphs or several hundred words for each sample. *Experiment:* measure verifier accuracy at sample budgets of 300, 600, 1,200 and 2,400 characters.
3. **Whether an English sample steers Korean output.** No direct study exists. *Experiment:* hold the rules fixed, vary the sample language (English only, Korean only, both), and measure Korean ending consistency, comma rate after connective endings, and Sino-Korean density, using KatFishNet-style features.
4. **Whether "must not hold" clauses and per-slot ownership actually reduce misfiling and contradiction over time.** *Experiment:* simulate about 50 incremental profile updates with and without these clauses and count duplicates and contradictions.
5. **Whether register-aware cards fix the verbosity on technical documents.** *Experiment:* measure the output-to-input length ratio and the rate of meaning changes on specs and PR descriptions, with and without the genre card and a length cap.
6. **Whether any of this holds for current frontier Claude models.** Most imitation results come from Llama, Qwen, Mixtral, GPT-4o and Gemini 2.0, and the conflict studies mostly use open models.
7. **Unverified details:**
   - the Letta default block limit (only 5,000 in examples);
   - GOV.UK sentence-length rules (the page returned a 404 error);
   - the numbers behind Wang et al.'s plateau (given only in figures);
   - exact CoMPosT exaggeration values (given only in figures);
   - the Korean honorific-control results, which I saw only in search snippets.

---

## Source list

- Halliday register (overview): https://en.wikipedia.org/wiki/Register_(sociolinguistics)
- Biber dimensions: https://www.uni-bamberg.de/fileadmin/eng-ling/fs/Chapter_21/23DimensionsofEnglish.html
- Biber and Conrad, Register, Genre, and Style: https://www.cambridge.org/core/books/register-genre-and-style/55217DB70BD87C93FA2BBA70DB4C2575 (preview: https://api.pageplace.de/preview/DT0400.9780511654442_A23679303/preview-9780511654442_A23679303.pdf)
- Stamatatos 2009: https://icsdweb.aegean.gr/stamatatos/papers/survey.pdf
- Huang et al. 2024, authorship attribution in the era of LLMs: https://arxiv.org/html/2408.08946
- Mailchimp: https://styleguide.mailchimp.com/voice-and-tone/
- Microsoft: https://learn.microsoft.com/en-us/style-guide/brand-voice-above-all-simple-human
- Google: https://developers.google.com/style/tone
- 18F: https://guides.18f.org/content-guide/our-style/voice-and-tone/
- Atlassian: https://atlassian.design/foundations/content/voice-tone
- GOV.UK: https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/
- Nielsen Norman Group: https://www.nngroup.com/articles/tone-of-voice-dimensions/
- Jemama and Kumar 2025: https://arxiv.org/abs/2509.24930
- Wang et al. 2025: https://arxiv.org/abs/2509.14543
- STYLL: https://arxiv.org/abs/2212.08986
- Bhandarkar et al. 2024: https://aclanthology.org/2024.personalize-1.6/
- OSST: https://arxiv.org/html/2510.13302v2
- Havaldar et al. 2025 (RASTA): https://aclanthology.org/2025.acl-long.1550/
- CoMPosT: https://arxiv.org/abs/2310.11501
- Persona drift: https://arxiv.org/abs/2402.10962
- PRIMEBench: https://arxiv.org/html/2606.22470
- WhoWins: https://arxiv.org/abs/2610.33201
- Control Illusion: https://arxiv.org/abs/2502.15851
- Instruction hierarchy: https://arxiv.org/abs/2404.13208
- Knowledge conflicts survey: https://arxiv.org/abs/2403.08319
- Lost in the Middle: https://arxiv.org/abs/2307.03172
- Context Rot: https://www.trychroma.com/research/context-rot
- IFScale: https://arxiv.org/abs/2507.11538
- MemGPT: https://arxiv.org/abs/2310.08560 ; issues https://github.com/cpacker/MemGPT/issues/7 , https://github.com/letta-ai/letta/issues/612 , https://github.com/letta-ai/letta/issues/3241
- Letta memory blocks: https://docs.letta.com/guides/agents/memory-blocks
- Mem0: https://arxiv.org/abs/2504.19413
- Generative Agents: https://arxiv.org/abs/2304.03442
- Claude Code memory: https://code.claude.com/docs/en/memory
- GitHub Copilot instructions: https://docs.github.com/en/copilot/tutorials/customize-code-review
- KatFishNet: https://aclanthology.org/2025.acl-long.1030/
- KITE: https://arxiv.org/abs/2510.15558
- Korean abstract register shift: https://arxiv.org/abs/2609.07447
- Expert detection of LLM Korean: https://arxiv.org/abs/2601.19913

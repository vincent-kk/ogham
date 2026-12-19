Verdict: change. The split into basics, taste and purpose holds up for the user. The drafts do not follow it yet: most taste axes are really purpose, and the documents contradict each other in four places.

**1. The three-way split: change.** The three words work for a user. The drafts still break their own rule that anything depending on the kind of text lives only in skills (`blueprint.md:35`). Arrangement, distance, altitude and ornament all depend on the purpose; `rule-bundles.md:143` admits this for arrangement. The style profile is a fourth layer (`blueprint.md:29`) that the user's three words never name, although for the user it is taste. The Revision line applies only when rewriting, so it is a mode of a purpose skill, not a basic.
- Change: keep the three words and treat the stored profile as part of taste. Move Revision into the skills that rewrite.

**2. The seven basic lines: change.**
- Revision (`rule-bundles.md:33`) is not always right. "Keep the source's form" breaks a specify request that turns prose into a list. "Do not grow it" contradicts the `lengthCeiling: free` setting (`blueprint.md:207`). An always-on rule can only be beaten by a precedence clause, and the research says models do not reliably obey those (`research/style-profile.md:15`).
- Fit (line 31) is the hook a purpose skill fills (line 47). On its own it says nothing a model does not already do.
- Good faith overlaps with Truth ("never mask a weak thought") and with ornament.
- Clarity says "plainly", which is ornament pole A disguised as a basic.
- Change, from seven lines to four:
  1. Truth, absorbing Good faith.
  2. Relevance.
  3. Grounding.
  4. Clarity, with "plainly" removed.
- Fit becomes one clause at most: "the active purpose skill sets form, tone and length."

**3. The named references.**
- Grice's maxim of Quality: keep. It is widely seen in training and points exactly at calibrated claims, but the clause already says everything, so the name adds little.
- Occam's razor: replace. It is about choosing between explanations, not about what text to include. A model may read it as "simplify the content", which makes the reported distortion problem worse. Use "omit needless words (Strunk)", which is very widely seen and is about wording, or Grice's maxim of Quantity.
- Curse of knowledge: keep. It is well known through Pinker and evokes the intended behaviour. It does pull toward over-explaining, which competes with explicitness pole B.
- Decorum: drop. In everyday English the word means propriety and politeness, so it risks evoking a formal tone. The clause is enough on its own.
- I did not measure whether any name changes behaviour; `blueprint.md:324` lists that as untested.

**4. The seven taste axes: change to three or fewer.**
- Stance pole B ("qualify only where the evidence is actually uncertain", `rule-bundles.md:61`) repeats the Truth line almost word for word. Drop the axis.
- Density pole B ("restatement and room", line 115) contradicts Relevance and Revision, and pole A repeats Relevance. Drop the axis.
- Ornament pole B ("elevation") contradicts Good faith and Clarity's "plainly".
- Arrangement and altitude are set by the purpose. Drop both.
- Explicitness is a real personal and cultural preference (`rule-bundles.md:119`), but pole A partly overlaps Grounding.
- Recommended final list: **explicitness, distance, ornament**, with ornament pole B reworded so it does not contradict a basic.

**5. Taste against purpose: change.** "The skill overrides the taste" is a precedence rule, and the research says those fail. The simplest arrangement uses no override at all:
- Taste is not deployed into `.claude/rules/`. It is stored in the profile.
- Each purpose skill lists which taste axes it reads ("reads: distance, ornament").
- An axis the purpose fixes is never loaded, so nothing can conflict.
- The cost is that taste does not apply when no skill runs. Basics only is the safe default there.
- I judged this from the design; it has not been tested.

**6. The stored profile documents: change to three.** Shrink to lexicon, mechanics and samples. The tone and flow content goes to the three taste axes or is dropped. The research says two samples carry voice far better than descriptions do (`research/style-profile.md:14`). The same file rates its own count of five as weakly supported (line 18). One new risk: the samples can contradict a chosen taste pole, for example samples written in the first person while distance is set to impersonal. The `voice` skill should check that the samples agree with the chosen poles before saving. Mechanics is specific to Korean (spacing, `blueprint.md:222`). That is acceptable because it is the user's own data, not a rule.

**7. An experiment first: accept.** The cheapest test that changes a decision:
- Material: five real Korean pull-request or specification texts that humanizer bloated.
- Three runs: humanizer alone; the four basic lines alone; the four basic lines plus a ten-line `change` skill stub.
- Measures: length ratio, and how many identifiers and numbers changed.
- What it decides: whether Revision must be a basic, whether purpose skills are needed at all, and how much the basics are worth.
- `.metadata/rule-bench/` exists and may be reusable; I did not check whether it fits.

**Contradictions between the stored documents**, which the owner has prohibited:
- `blueprint.md:119` says each taste fragment is switched on or off. `rule-bundles.md:10` and line 53 say each axis is A, B or unset.
- `blueprint.md:121` says each fragment is 150 to 500 characters. `rule-bundles.md` says the basics are 739 characters (line 22) and each pole at most 92 (line 51).
- `README.md:19` says "a required bundle and a few optional bundles". `rule-bundles.md` has seven axes.
- The Revision line contradicts the `lengthCeiling` and `factAddition` settings (`blueprint.md:206-207`).

**The three changes that matter most, in order:**
1. Take taste out of the always-on rules. Store it with the profile, and let each purpose skill list the axes it reads. This settles items 5, 6 and open questions 10 and 11 in `blueprint.md:316-317`.
2. Cut the basics to four lines. Move Revision into the skills that rewrite, replace Occam's razor, and drop decorum.
3. Cut taste to three axes, cut the profile to three documents, and fix the four contradictions above.

**What I could not determine:**
- Whether named references change model behaviour.
- Whether the remaining taste axes are independent of each other.
- Whether the research figures are accurate. I read the report summaries, not the original papers.

All the files I judged are in `/Users/Vincent/Workspace/ogham/.metadata/blas/`.

status: success
provider: codex
session_id: 9dee67c7-d8a6-4009-bd49-0356b8ebc188
calls: 1
---
## 1. The three-way split — Accept

The three labels make sense to someone handling text, but the drafts confuse when a choice is made with when it should apply. A preference chosen once need not apply to every document. Fit belongs to Purpose, stance partly belongs to Basics, and revision is an operation available across purposes.

Keep the three labels. Treat the profile as storage for personal choices and examples, with no independent authority over writing.

## 2. The seven basics — Change

Seven lines are inexpensive, but several impose unnecessary constraints. The strongest objection is that the revision rule contradicts the owner's permission to add facts and the blueprint's configurable length limit.

| Basic | Judgment |
|---|---|
| Truth | Keep for factual claims. Fiction and speculation need room. |
| Relevance | Keep. Recognize that rhythm and emotional effect can serve a purpose. |
| Grounding | Merge with Clarity. Familiar readers need no introductory explanation. |
| Clarity | Keep, allowing deliberate ambiguity and delayed revelation. |
| Fit | Move to Purpose. It contributes little until the purpose is known. |
| Good faith | Merge its honesty requirement into Truth. Personal writing need not inform. |
| Revision | Move to revision instructions. Preserve meaning and certainty by default. Let the request determine form and length. |

**Recommended basics:** factual integrity, relevance, and reader comprehension.

Sources: `.metadata/blas/rule-bundles.md:27–33`, `.metadata/blas/blueprint.md:205–207`.

## 3. Named references — Reject

The research establishes neither training frequency nor reliable behavioral recall for these names. The explicit clauses already carry the instructions, so adding names increases length unless they demonstrably improve compliance.

| Reference | Recommendation |
|---|---|
| Grice's maxim of Quality | Drop. Conceptually appropriate, but weaker than the explicit instruction about evidence and certainty. |
| Occam's razor | Replace with the relevance instruction alone. Simplicity of explanation and relevance to a reader are different criteria. |
| Curse of knowledge | Drop. A useful diagnosis that leaves the corrective action unspecified. |
| Decorum | Drop. Its association with propriety risks encouraging unnecessary formality. |

The blueprint recommends names alone, while the rule draft recommends accompanying instructions. Resolve that disagreement before implementation.

Sources: `.metadata/blas/blueprint.md:121–122`, `.metadata/blas/rule-bundles.md:18–19,27–31`, `.metadata/blas/research/raw/agy-meta-rules-and-taste.md:86–96`.

## 4. The seven taste axes — Change

Offer three optional axes, with neither pole selected by default. The others largely ask users to make permanent decisions about circumstances that change between documents.

| Axis | Recommendation |
|---|---|
| Stance | Remove. Evidence determines certainty. Purpose determines whether alternatives deserve discussion. |
| Arrangement | Move to Purpose. |
| Explicitness | Remove. Explaining everything violates relevance, while leaving necessary links implicit violates comprehension. |
| Distance | Keep as personal versus impersonal presence. Separate this from directly addressing the reader. |
| Ornament | Keep as restrained versus expressive language. Remove absolute prohibitions. |
| Altitude | Move to Purpose. Requiring concrete examples for every claim invites unsupported additions. |
| Density | Keep as compact versus spacious pacing. Remove compulsory repetition and its blanket prohibition. |

**Final list:** distance, ornament, density.

Source: `.metadata/blas/rule-bundles.md:55–120`.

## 5. Taste against purpose — Change

Store preferences at setup and load them only when a skill permits them. Each skill should declare which axes it accepts, with unspecified axes omitted. A specification might accept none, while an essay might accept all three.

Deploy only Basics globally. This prevents conflicting instructions from reaching the model together and eliminates the need for precedence rules.

Source: `.metadata/blas/blueprint.md:26–35,288–294,319`.

## 6. Stored profile — Change

Start with three optional documents: lexicon, mechanics, and samples. Remove voice and flow because their useful contents already belong to taste or purpose. Treat samples as evidence of style, since examples can themselves demonstrate choices that contradict stored preferences.

Keep replacement-only writes and enforced character caps. Load only relevant material, and exclude samples that conflict with the selected purpose or explicit preferences. No evidence establishes the optimal document count or total length.

Source: `.metadata/blas/blueprint.md:218–244`.

## 7. Experiment before further design — Accept

Run one small Korean-language comparison using four short originals spanning personal and technical writing. Rewrite each twice with identical English basics and purpose instructions, adding two compatible author samples to only one version. Blindly judge author resemblance, meaning preservation, and unwanted expansion.

If samples consistently improve resemblance without harming fidelity, retain them. Otherwise defer sample storage. Eight rewrites can guide a design decision, although they cannot establish general effectiveness.

## Three changes that matter most

1. **Load taste selectively by purpose.** Prevent conflicts before generation.
2. **Reduce Basics to three principles.** Separate revision constraints from universal guidance.
3. **Test Korean output before expanding the design.** The central assumption remains unverified.

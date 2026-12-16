/**
 * Standing-context budgets.
 *
 * Each of these bounds something the model carries whether or not it is
 * used, so they drift upward one reasonable-looking addition at a time.
 * `src/__tests__/size.test.ts` asserts them, which is what makes the next
 * addition a decision rather than an accident.
 */

/** Per-skill file size. A skill is a standing instruction, not a manual. */
export const SKILL_MAX_BYTES = 4096;

/**
 * Total bytes of persist-directives, its entry file and references together.
 * The total is bounded so that text cannot move from the capped entry file
 * into an uncapped reference.
 */
export const PERSIST_DIRECTIVES_MAX_BYTES = 10240;

/**
 * Per-rule line count. Past this length adherence measurably drops, so a
 * rule that will not fit is a signal to split it, never to raise the cap.
 */
export const RULE_MAX_LINES = 200;

/** Skills that ship. Shipping seventeen skills is a deliberate budget decision. */
export const SHIPPED_SKILLS = [
  'architect',
  'clarify-request',
  'execute',
  'explain',
  'finish',
  'implement',
  'persist-directives',
  'receive-review',
  'request-review',
  'review-plan',
  'scaffold-pr',
  'setup',
  'trace-cause',
  'trace-change',
  'trace-structure',
  'verify',
  'write-plan',
] as const;

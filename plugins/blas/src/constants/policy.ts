/** Identifier of the deployed writing-policy artifact. */
export const POLICY_ID = 'blas_writing-policy';

/** File name of the deployed writing-policy artifact. */
export const POLICY_FILENAME = 'blas_writing-policy.md';

/** Exclusive upper bound on the length of one rule line, in characters. */
export const RULE_LINE_MAX_CHARS = 1000;

/** Order in which scope groups appear in the composed policy. */
export const SCOPE_ORDER = ['both', 'write', 'revise'] as const;

/** Markdown title line that opens the composed policy. */
export const POLICY_TITLE = '# Writing Policy';

/** Markdown heading line that opens each scope group of the composed policy. */
export const SCOPE_HEADERS = {
  both: '## When writing or revising a document:',
  write: '## When writing a document:',
  revise: '## When revising a document:',
} as const;

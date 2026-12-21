/** Code of the diagnostic reporting substitutions that `resolution.aliases` omits. */
export const SUBSTITUTIONS_UNDECLARED_CODE = 'resolution-aliases-undeclared';

/** What the caller does next when substitutions are declared but `resolution.aliases` is empty. */
export const SUBSTITUTIONS_UNDECLARED_NEXT_ACTION =
  "With the user's agreement, copy each substitution that file declares into resolution.aliases of .filid/config.json as { from, to }, with to relative to the project root, then run the facts bootstrap again: the alias list is a resolution input, so the records are extracted again. Filid reads only that file itself, not what it inherits. Until then, dependency and boundary results do not cover imports written through those substitutions, and restructure plans stay indeterminate because their affectedImports cannot list them.";

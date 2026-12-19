/** Largest size, in bytes, of one shipped skill body. */
export const SKILL_MAX_BYTES = 4096;

/**
 * Length the composed rule file stays below, in characters, with every taste
 * the level allows. The host loads the file in every session.
 */
export const RULE_FILE_MAX_CHARS = 1000;

/**
 * Largest size, in bytes, of the serialized tool list. A host carries every
 * tool description and schema whether or not the tool is called.
 */
export const TOOL_SURFACE_MAX_BYTES = 3072;

/** Names of the skills the package ships, in alphabetical order. */
export const SHIPPED_SKILLS = [
  'changelog',
  'essay',
  'logic',
  'persuasion',
  'setup',
  'specification',
] as const;

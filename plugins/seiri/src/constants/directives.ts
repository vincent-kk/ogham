/** Connection record kept beside the directive files it governs. */
export const DIRECTIVE_BINDING_FILE = 'binding.json';

/** Directory lock serializing changes to a set's connection. */
export const DIRECTIVE_LOCK_DIR = 'binding.lock';

/**
 * Maximum SessionStart context, in Claude characters or Codex UTF-8 bytes.
 * The Codex value stays under the 10,000-byte threshold above which Codex
 * spills hook output to a temporary file.
 */
export const DIRECTIVES_CONTEXT_LIMIT = { claude: 8192, codex: 8192 } as const;

/** Entry document whose presence makes a directive set structured. */
export const DIRECTIVE_INDEX_FILE = 'index.md';

/** Maximum UTF-8 bytes of each size-limited document, identical on every host. */
export const DIRECTIVE_DOCUMENT_LIMITS = {
  'index.md': 2048,
  'principles.md': 4096,
  'dashboard.md': 2048,
  'orchestration.md': 2048,
  'notepad.jsonl': 4096,
  'history.jsonl': 16384,
} as const;

/** Maximum UTF-8 bytes of each extension document, a file that is not one of the standard documents. */
export const DIRECTIVE_EXTENSION_LIMIT = 8192;

/** Maximum UTF-8 bytes of all extension documents of a set together. */
export const DIRECTIVE_EXTENSION_TOTAL_LIMIT = 32768;

/** Maximum Unicode code points of a Markdown line outside fenced code blocks. */
export const DIRECTIVE_LINE_LIMIT = 400;

/** Name prefix of the snapshot directories a set keeps; they are not documents of the set. */
export const DIRECTIVE_SNAPSHOT_DIR = '.snapshot';

/** Notepad size in UTF-8 bytes from which a retrospective is due; below the notepad's limit, so the signal comes first. */
export const DIRECTIVE_NOTEPAD_DUE_BYTES = 3072;

/** Documents a structured set asks the agent to read right after compaction. */
export const DIRECTIVE_REQUIRED_READS = [
  'principles.md',
  'dashboard.md',
  'orchestration.md',
  'notepad.jsonl',
] as const;

/**
 * Markdown documents the entry template names whether or not the set has
 * them yet; a set creates each one when it first needs it, so their absence
 * is not a violation.
 */
export const DIRECTIVE_OPTIONAL_DOCUMENTS: readonly string[] = [
  'principles.md',
  'dashboard.md',
  'orchestration.md',
];

/** Append-only JSON Lines records kept in a structured set. */
export const DIRECTIVE_LOG_FILES = {
  notepad: 'notepad.jsonl',
  history: 'history.jsonl',
} as const;

/** Kinds a history line can carry; `event` is the first kind a truncation drops. */
export const DIRECTIVE_HISTORY_KINDS = [
  'event',
  'decision',
  'removal',
  'abandoned',
] as const;

/** Sources a notepad line can carry. */
export const DIRECTIVE_ORIGINS = ['user', 'agent'] as const;

/** Size in UTF-8 bytes above which a close truncates the history: the history's own limit. */
export const DIRECTIVE_HISTORY_TRIM_ABOVE =
  DIRECTIVE_DOCUMENT_LIMITS['history.jsonl'];

/** Size in UTF-8 bytes a truncated history fits within. */
export const DIRECTIVE_HISTORY_TRIM_TO = 8192;

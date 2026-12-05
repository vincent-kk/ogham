/** Which main actors in the registered checkout can receive a directive set. */
export type DirectiveScope = 'session' | 'all';

/** Explicit management operations supported by runtime directives. */
export type DirectiveOperation =
  'bind' | 'on' | 'off' | 'status' | 'remove' | 'append' | 'close';

/** Persisted connection between a directive set and its intended audience. */
export interface DirectiveBinding {
  /** Whether the connection targets one main actor or the whole checkout. */
  scope: DirectiveScope;
  /** Whether this connection currently participates in compact injection. */
  enabled: boolean;
  /** Hashed workflow actor for a session-scoped connection. */
  actor?: string;
  /** Real repository root of the checkout where the set was registered. */
  root: string;
  /** Connection time in epoch milliseconds. */
  boundAt: number;
  /** Most recent compact injection time in epoch milliseconds. */
  lastInjectedAt?: number;
}

/** Metadata for a validated directive set, without reading its contents. */
export interface DirectiveSetSummary {
  /** Path-safe set directory name. */
  set: string;
  /** Sorted relative paths to the set's regular files. */
  files: string[];
  /** Aggregate UTF-8 file size in bytes. */
  bytes: number;
}

/** Append-only record of a structured set that an operation can extend. */
export type DirectiveLog = 'notepad' | 'history';

/** What a history line records; a retrospective's truncation keeps decisions, removals and abandoned work longest. */
export type DirectiveHistoryKind =
  'event' | 'decision' | 'removal' | 'abandoned';

/** Who stated a notepad entry; an entry without it counts as the agent's. */
export type DirectiveOrigin = 'user' | 'agent';

/** Optional fields of an appended line; only the values given are written. */
export interface DirectiveLogFields {
  /** Kind of a history line. */
  kind?: DirectiveHistoryKind;
  /** Source of a notepad line. */
  origin?: DirectiveOrigin;
}

/** Arguments of one explicit directive operation, as the runtime hands them over. */
export interface DirectivesRequest extends DirectiveLogFields {
  /** Requested management operation. */
  op?: DirectiveOperation;
  /** Kebab-case directive set name. */
  set?: string;
  /** Binding audience, defaulting to the main actor's session. */
  scope?: DirectiveScope;
  /** Record that `append` extends. */
  log?: DirectiveLog;
  /** Entry content for `append`. */
  text?: string;
  /** Latest notepad time `close` clears, as an ISO 8601 UTC time with milliseconds. */
  through?: string;
  /** Whether the user approved dropping user rules; accepted by `close`. */
  userConfirmed?: boolean;
}

/** Outcome of closing a retrospective, before the set summary is attached. */
export type DirectiveClosing =
  | {
      /** The retrospective was closed and the records were trimmed. */
      closed: true;
      /** Notepad lines removed. */
      clearedNotepadLines: number;
      /** Nonblank notepad lines left. */
      notepadLines: number;
      /** Nonblank history lines dropped. */
      droppedHistoryLines: number;
    }
  | {
      /** The close changed nothing because the set blocks it. */
      closed: false;
      /** Violations outside the two records. */
      violations: DirectiveViolation[];
      /** Snapshot user rules missing from the current documents. */
      displacedUserRules: string[];
    };

/** One way a structured set departs from its contract. */
export interface DirectiveViolation {
  /** Path of the offending file, relative to the set, or `*` for all extension documents together. */
  file: string;
  /** Kind of departure: size over its limit, a file no code span of the entry document equals, a markdown file a code span names that is absent, a log line that is not a JSON object, a markdown line over the line limit, a principles list item without a source mark, or a file that could not be read because access was denied. */
  problem:
    | 'over_limit'
    | 'unlisted'
    | 'missing'
    | 'invalid_line'
    | 'long_line'
    | 'untagged'
    | 'unreadable';
  /** Measured size and limit, the location of the mention, the offending line number with its measure, or the error code of a refused read. */
  detail: string;
}

/** Structural findings about one directive set. */
export interface DirectiveInspection {
  /** Whether the set has an entry document. */
  structured: boolean;
  /** Departures from the set contract; always empty for an unstructured set. */
  violations: DirectiveViolation[];
  /** Number of nonblank lines left in the notepad, a signal that a retrospective is pending. */
  notepadLines: number;
}

/** Response to an explicit directive operation. */
export type DirectivesResult = DirectiveSetSummary &
  (
    | ({
        status: 'dial_low';
        op: 'bind' | 'status';
        dial: 'off' | 'advisory';
        binding?: DirectiveBinding;
        warning?: string;
      } & DirectiveInspection)
    | ({
        status: 'accepted';
        op: 'bind';
        scope: DirectiveScope;
        estimatedMode: 'inline' | 'pointer';
        warning?: string;
      } & DirectiveInspection)
    | ({
        status: 'ok';
        op: 'status';
        binding?: DirectiveBinding;
      } & DirectiveInspection)
    | {
        status: 'ok';
        op: 'on' | 'off' | 'remove';
        binding?: DirectiveBinding;
      }
    | {
        status: 'ok';
        op: 'append';
        log: DirectiveLog;
        notepadLines: number;
        /** UTF-8 size of the notepad after the write; 0 when it does not exist. */
        notepadBytes: number;
        /** Whether the notepad has reached its due size or a document is over its limit. */
        retrospectiveDue: boolean;
        /** Departures from the set contract; empty for an unstructured set. */
        violations: DirectiveViolation[];
      }
    | {
        status: 'ok';
        op: 'close';
        /** Notepad lines at or before `through` that were removed. */
        clearedNotepadLines: number;
        /** Nonblank notepad lines left. */
        notepadLines: number;
        /** Nonblank history lines dropped to fit the limit. */
        droppedHistoryLines: number;
      }
    | {
        status: 'rejected';
        op: 'close';
        /** Violations outside the two records that block the close. */
        violations: DirectiveViolation[];
        /** User rules of the last close missing now; empty when none were checked. */
        displacedUserRules: string[];
      }
  );

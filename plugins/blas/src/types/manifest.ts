import type { SCOPE_ORDER } from '../constants/policy.js';

import type { Level } from './config.js';

/** Layer a rule line belongs to. */
export type RuleLineKind = 'basic' | 'level' | 'taste';

/** Situation a rule line applies to. */
export type RuleLineScope = (typeof SCOPE_ORDER)[number];

/** One entry of the rule manifest. */
export interface RuleLine {
  /** Unique key; also the name of the line's template file without extension. */
  key: string;
  /** Layer the line belongs to. */
  kind: RuleLineKind;
  /** Situation the line applies to. */
  scope: RuleLineScope;
  /** Short name shown in the settings page. */
  title: string;
  /** One-sentence meaning shown in the settings page. */
  description: string;
  /** Source that backs the line, shown beside the description. */
  grounding: string;
  /** Lowest revision level at which a taste can be chosen; absent means every level. */
  minLevel?: Level;
}

/** Parsed contents of the rule manifest. */
export interface RuleManifest {
  /** Manifest format version. */
  version: string;
  /** Rule lines in deploy order. */
  lines: RuleLine[];
}

/** Manifest together with the text of each rule line. */
export interface PolicySource {
  /** Parsed manifest. */
  manifest: RuleManifest;
  /** Rule-line text by manifest key. */
  texts: ReadonlyMap<string, string>;
}

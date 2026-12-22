import { portableDirname, samePath } from '@ogham/cross-platform';

import {
  RESTRUCTURE_UNIT_KINDS,
  RESTRUCTURE_VALIDATION_CODES,
  RESTRUCTURE_NODE_TYPES,
} from '../../../constants/restructure.js';
import { RULE_SCOPES } from '../../../constants/ruleScopes.js';
import type { ProjectSnapshot } from '../../../types/fractal.js';
import type {
  CreatedFractalRuleEvaluation,
  MoveInstruction,
  PlanValidationFinding,
} from '../../../types/restructure.js';
import { evaluateRules } from '../../rules/index.js';

/** The directory that becomes a created fractal's root, or undefined when the move does not create one. */
function createdFractalDirectory(move: MoveInstruction): string | undefined {
  if (
    move.targetNodeType !== RESTRUCTURE_NODE_TYPES.FRACTAL ||
    move.unitKind === RESTRUCTURE_UNIT_KINDS.FRACTAL
  )
    return undefined;
  return move.unitKind === RESTRUCTURE_UNIT_KINDS.FILE
    ? portableDirname(move.targetPath)
    : move.targetPath;
}

/**
 * Evaluate the node-scope rules on the fractals a plan created.
 *
 * Every violation not exempted by config, on a directory that became a fractal
 * root, is a finding whatever severity the rule is configured with: a plan that
 * creates a fractal the rules reject has not produced the structure it
 * promised. A unit that was already a fractal is out of scope because no
 * baseline separates its earlier violations from new ones.
 *
 * @param snapshot - Post-execution snapshot.
 * @param moves - The plan's moves and already-placed instructions, with final target paths.
 * @param evaluation - Active rules and depth limit; the built-in roster when omitted.
 * @returns One finding per distinct (rule, directory, message), in rule order.
 */
export function validateCreatedFractalRules(
  snapshot: ProjectSnapshot,
  moves: readonly MoveInstruction[],
  evaluation: CreatedFractalRuleEvaluation = {},
): PlanValidationFinding[] {
  const directories = moves.flatMap((move) => createdFractalDirectory(move) ?? []);
  if (directories.length === 0) return [];
  const seen = new Set<string>();
  const findings: PlanValidationFinding[] = [];
  const { violations } = evaluateRules(snapshot, evaluation.rules, {
    scopes: [RULE_SCOPES.NODES],
    maxDepth: evaluation.maxDepth,
  });
  for (const violation of violations) {
    const key = `${violation.ruleId}\0${violation.path}\0${violation.message}`;
    if (
      violation.exemptedBy ||
      seen.has(key) ||
      !directories.some((directory) => samePath(directory, violation.path))
    )
      continue;
    seen.add(key);
    findings.push({
      code: RESTRUCTURE_VALIDATION_CODES.CREATED_FRACTAL_RULE_VIOLATION,
      message: `${violation.ruleId}: ${violation.message}`,
      nextAction: `${violation.suggestion} Then run postcondition again.`,
      path: violation.path,
    });
  }
  return findings;
}

import { portableBasename, portableJoin, samePath } from '@ogham/cross-platform';

import { BUILTIN_RULE_IDS } from '../../../constants/builtinRuleIds.js';
import { NODE_TYPES } from '../../../constants/nodeTypes.js';
import {
  FINAL_FILE_SUFFIX_PATTERN,
  REQUIRED_ARTIFACT_ROLES,
  RESTRUCTURE_UNIT_KINDS,
} from '../../../constants/restructure.js';
import type { FractalNode, ProjectSnapshot } from '../../../types/fractal.js';
import type {
  MoveInstruction,
  RequiredArtifact,
} from '../../../types/restructure.js';
import type { Rule } from '../../../types/rules.js';
import { isAtOrWithin } from '../imports/isAtOrWithin.js';
import { getActiveRules, loadBuiltinRules } from '../../rules/index.js';

import type { TargetCandidate } from './buildTargetCandidate.js';

/** The tree node at a directory, or undefined when the directory is not a node. */
function nodeAt(
  snapshot: ProjectSnapshot,
  path: string,
): FractalNode | undefined {
  return [...snapshot.tree.nodes.values()].find((node) =>
    samePath(node.path, path),
  );
}

/** Whether the rule reports a violation, not exempted by config, for a node holding only this peer file. */
function isRejected(
  rule: Rule,
  snapshot: ProjectSnapshot,
  node: FractalNode,
  name: string,
  eponymousFile: string | null,
): boolean {
  const peerNode = {
    ...node,
    peerFiles: [name],
    metadata: { ...node.metadata, eponymousFile },
  };
  return rule
    .check({ node: peerNode, tree: snapshot.tree, snapshot })
    .some(({ exemptedBy }) => !exemptedBy);
}

/**
 * Predicts the files the active `zero-peer-file` rule would reject at the root
 * of the fractal a request creates, before anything moves.
 *
 * The files at the root after the plan runs are the directory's existing files
 * that no request of the plan moves away, plus the unit itself (a file unit) or
 * the unit's own root files (a directory unit). Each is judged by the rule's
 * own `check` on a synthetic fractal node that carries the directory's
 * existing entry points and framework files, the plan's required entry point
 * and the file named after the directory, so documents, entry points,
 * `structure.allowedPeers` and `exempt` are honored exactly as the
 * postcondition honors them.
 *
 * @param snapshot - Pre-move snapshot supplying the directory's current files.
 * @param unit - The request's unit; only a unit that is not already a fractal belongs here.
 * @param target - The planned target; its container is the new fractal's root.
 * @param requiredArtifacts - The request's required artifacts, whose entry point the new fractal will own.
 * @param planSourcePaths - Absolute source paths of every request of the plan.
 * @param rules - Active rules; the built-in roster when omitted. Without
 * `zero-peer-file` among them nothing is rejected.
 * @returns Absolute post-move paths of the rejected files, sorted.
 */
export function predictFractalRootFiles(
  snapshot: ProjectSnapshot,
  unit: Pick<MoveInstruction, 'sourcePath' | 'unitKind'>,
  target: Pick<TargetCandidate, 'targetContainerPath'>,
  requiredArtifacts: readonly RequiredArtifact[],
  planSourcePaths: readonly string[],
  rules?: readonly Rule[],
): string[] {
  const rule = (rules ?? getActiveRules(loadBuiltinRules())).find(
    ({ id }) => id === BUILTIN_RULE_IDS.ZERO_PEER_FILE,
  );
  const directory = target.targetContainerPath;
  const existing = nodeAt(snapshot, directory);
  const template = existing ?? snapshot.tree.nodes.get(snapshot.tree.root);
  if (!rule || !template) return [];
  const staying = (existing?.peerFiles ?? []).filter(
    (name) =>
      !planSourcePaths.some((source) =>
        isAtOrWithin(source, portableJoin(directory, name)),
      ),
  );
  const incoming =
    unit.unitKind === RESTRUCTURE_UNIT_KINDS.FILE
      ? [portableBasename(unit.sourcePath)]
      : (nodeAt(snapshot, unit.sourcePath)?.peerFiles ?? []);
  const names = [...new Set([...staying, ...incoming])];
  const directoryName = portableBasename(directory);
  const eponymousFile =
    names.find(
      (name) => name.replace(FINAL_FILE_SUFFIX_PATTERN, '') === directoryName,
    ) ?? null;
  const entryPoints = requiredArtifacts
    .filter(({ role }) => role === REQUIRED_ARTIFACT_ROLES.ENTRY_POINT)
    .map(({ path, adapterId }) => ({
      path,
      kind: 'module' as const,
      adapterId: adapterId ?? '',
      surface: 'enumerated' as const,
    }));
  const node: FractalNode = {
    ...template,
    path: directory,
    name: directoryName,
    type: NODE_TYPES.FRACTAL,
    entryPoints: [...(existing?.entryPoints ?? []), ...entryPoints],
    metadata: { ...(existing?.metadata ?? {}) },
  };
  return names
    .filter((name) => isRejected(rule, snapshot, node, name, eponymousFile))
    .map((name) => portableJoin(directory, name))
    .sort();
}

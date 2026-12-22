import { portableBasename, portableJoin } from '@ogham/cross-platform';

import { BUILTIN_RULE_IDS } from '../../../constants/builtinRuleIds.js';
import { NODE_TYPES } from '../../../constants/nodeTypes.js';
import {
  FINAL_FILE_SUFFIX_PATTERN,
  REQUIRED_ARTIFACT_ROLES,
} from '../../../constants/restructure.js';
import type { FractalNode, ProjectSnapshot } from '../../../types/fractal.js';
import type { RequiredArtifact } from '../../../types/restructure.js';
import type { Rule } from '../../../types/rules.js';
import { isAtOrWithin } from '../imports/isAtOrWithin.js';
import { getActiveRules, loadBuiltinRules } from '../../rules/index.js';

import type { TargetCandidate } from './buildTargetCandidate.js';
import { collectCarriedRoles } from './collectCarriedRoles.js';
import { type PlannedUnit, collectRootArrivals } from './collectRootArrivals.js';
import { findNodeAt } from './findNodeAt.js';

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
 * that no request of the plan moves away, plus what the unit and the plan's
 * other units land there. Each is judged by the rule's own `check` on a
 * synthetic fractal node that carries the entry points and framework files of
 * the directory and of the arriving files, the plan's required entry point and
 * the one file named after the directory, so documents, entry points,
 * `structure.allowedPeers` and `exempt` are honored exactly as the
 * postcondition honors them.
 *
 * @param snapshot - Pre-move snapshot supplying the directory's current files.
 * @param unit - The request's unit and target; only a unit that is not already a fractal belongs here.
 * @param target - The planned target; its container is the new fractal's root.
 * @param requiredArtifacts - The request's required artifacts, whose entry point the new fractal will own.
 * @param planSourcePaths - Absolute source paths of every request of the plan.
 * @param rules - Active rules; the built-in roster when omitted. Without
 * `zero-peer-file` among them nothing is rejected.
 * @param planUnits - Units of the plan's requests that need no other decision,
 * with their targets; the request's own unit may be among them.
 * @returns Absolute post-move paths of the rejected files, sorted.
 */
export function predictFractalRootFiles(
  snapshot: ProjectSnapshot,
  unit: PlannedUnit,
  target: Pick<TargetCandidate, 'targetContainerPath'>,
  requiredArtifacts: readonly RequiredArtifact[],
  planSourcePaths: readonly string[],
  rules?: readonly Rule[],
  planUnits: readonly PlannedUnit[] = [],
): string[] {
  const rule = (rules ?? getActiveRules(loadBuiltinRules())).find(
    ({ id }) => id === BUILTIN_RULE_IDS.ZERO_PEER_FILE,
  );
  const directory = target.targetContainerPath;
  const existing = findNodeAt(snapshot, directory);
  const template = existing ?? snapshot.tree.nodes.get(snapshot.tree.root);
  if (!rule || !template) return [];
  const staying = (existing?.peerFiles ?? []).filter(
    (name) =>
      !planSourcePaths.some((source) =>
        isAtOrWithin(source, portableJoin(directory, name)),
      ),
  );
  const arrivals = [unit, ...planUnits].flatMap((planned) =>
    collectRootArrivals(snapshot, planned, directory, planSourcePaths),
  );
  const carried = collectCarriedRoles(snapshot, arrivals, directory);
  const names = [
    ...new Set([...staying, ...arrivals.map((path) => portableBasename(path))]),
  ].sort();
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
    entryPoints: [
      ...(existing?.entryPoints ?? []),
      ...carried.entryPoints,
      ...entryPoints,
    ],
    metadata: {
      ...(existing?.metadata ?? {}),
      frameworkReservedFiles: [
        ...((existing?.metadata['frameworkReservedFiles'] as
          string[] | undefined) ?? []),
        ...carried.frameworkReservedFiles,
      ],
    },
  };
  return names
    .filter((name) => isRejected(rule, snapshot, node, name, eponymousFile))
    .map((name) => portableJoin(directory, name))
    .sort();
}

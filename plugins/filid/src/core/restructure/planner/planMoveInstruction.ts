import { portableResolve } from '@ogham/cross-platform';

import {
  CONTRACT_INTENTS,
  REQUIRED_ARTIFACT_ROLES,
  RESTRUCTURE_DECISION_REASONS,
  RESTRUCTURE_NODE_TYPES,
  RESTRUCTURE_REASON_BY_BASIS,
  RESTRUCTURE_REASON_TEXT,
  RESTRUCTURE_UNIT_KINDS,
} from '../../../constants/restructure.js';
import type {
  FractalNode,
  ProjectSnapshot,
  UnknownFile,
} from '../../../types/fractal.js';
import type {
  MoveInstruction,
  PlacementRequest,
  PlannedMove,
  PlanningDecisionReason,
} from '../../../types/restructure.js';
import type { Rule } from '../../../types/rules.js';
import {
  type RelevanceTarget,
  classifyRelevanceTarget,
} from '../../analysis/dependencyGraph/index.js';
import {
  findLowestCommonFractal,
  resolveOwningFractal,
} from '../../analysis/lcaCalculator/index.js';
import { buildImportRewrites } from '../imports/buildImportRewrites.js';

import { buildRequiredArtifacts } from './buildRequiredArtifacts.js';
import { buildTargetCandidate } from './buildTargetCandidate.js';
import type { PlannedUnit } from './collectRootArrivals.js';
import { describeDecision } from './describeDecision.js';
import { predictFractalRootFiles } from './predictFractalRootFiles.js';
import { resolveConsumerPaths } from './resolveConsumerPaths.js';
import { resolveContractIntent } from './resolveContractIntent.js';
import { resolveUnitKind } from './resolveUnitKind.js';

/**
 * Plan one placement request against a pre-move snapshot.
 * @param snapshot - Pre-move snapshot supplying tree, consumers and evidence
 * @param request - Source path plus optional consumers, contract intent and organ name
 * @param unknownFilesFor - Unknown files related to a unit, judged by the plan's relevance filter
 * @param orderedMoves - Executable moves of the same plan in execution order;
 * used only for the final paths and ownership of rewrites, never to choose the
 * target
 * @param planSourcePaths - Absolute source paths of every request of the plan;
 * files they move away do not stay at a created fractal's root
 * @param rules - Active rules used to predict the root files of a created
 * fractal; the built-in roster when omitted
 * @param planUnits - Units of the plan's decision-free requests with their
 * targets; files they land at a created fractal's root count there
 * @returns The normalized instruction, with `requiresDecision` set when evidence
 * cannot fix a name, contract or owner, and one explained decision per reason
 */
export function planMoveInstruction(
  snapshot: ProjectSnapshot,
  request: PlacementRequest,
  unknownFilesFor: (target: RelevanceTarget) => UnknownFile[],
  orderedMoves: readonly PlannedMove[] = [],
  planSourcePaths: readonly string[] = [],
  rules?: readonly Rule[],
  planUnits: readonly PlannedUnit[] = [],
): MoveInstruction {
  const sourcePath = portableResolve(snapshot.projectRoot, request.sourcePath);
  const unitKind = resolveUnitKind(snapshot, sourcePath);
  const relatedUnknownFiles = unknownFilesFor({
    path: sourcePath,
    kind: classifyRelevanceTarget(
      snapshot.tree,
      sourcePath,
      unitKind !== RESTRUCTURE_UNIT_KINDS.FILE,
    ),
  });
  const decisionReasons = new Set<PlanningDecisionReason>();
  const sourceOwner = resolveOwningFractal(snapshot.tree, sourcePath);
  if (!sourceOwner)
    decisionReasons.add(
      RESTRUCTURE_DECISION_REASONS.SOURCE_PATH_OUTSIDE_PROJECT,
    );
  const consumers = resolveConsumerPaths(
    snapshot,
    sourcePath,
    relatedUnknownFiles,
    request.consumerPaths,
  );
  consumers.decisionReasons.forEach((reason) => decisionReasons.add(reason));
  const commonFractal = findLowestCommonFractal(snapshot.tree, consumers.paths);
  if (!commonFractal)
    decisionReasons.add(RESTRUCTURE_DECISION_REASONS.CONSUMER_OWNER_REQUIRED);
  const rootNode = snapshot.tree.nodes.get(snapshot.tree.root);
  const placementFractal =
    commonFractal ?? sourceOwner ?? (rootNode as FractalNode);
  const contractIntent = resolveContractIntent(
    snapshot,
    sourcePath,
    request.contractIntent,
  );
  const target = buildTargetCandidate(
    sourcePath,
    unitKind,
    contractIntent,
    placementFractal,
    consumers.paths.length,
    request.organNameHint,
  );
  target.decisionReasons.forEach((reason) => decisionReasons.add(reason));
  const required = buildRequiredArtifacts(
    snapshot,
    target.targetContainerPath,
    target.targetNodeType,
  );
  required.decisionReasons.forEach((reason) => decisionReasons.add(reason));
  const fractalRootFiles =
    target.targetNodeType === RESTRUCTURE_NODE_TYPES.FRACTAL &&
    unitKind !== RESTRUCTURE_UNIT_KINDS.FRACTAL
      ? predictFractalRootFiles(
          snapshot,
          { sourcePath, targetPath: target.targetPath, unitKind },
          target,
          required.artifacts,
          planSourcePaths,
          rules,
          planUnits,
        )
      : [];
  if (fractalRootFiles.length > 0)
    decisionReasons.add(RESTRUCTURE_DECISION_REASONS.FRACTAL_ROOT_FILES);
  const entryArtifact = required.artifacts.find(
    ({ role }) => role === REQUIRED_ARTIFACT_ROLES.ENTRY_POINT,
  );
  const rewriteTargetPath =
    contractIntent === CONTRACT_INTENTS.INDEPENDENT && entryArtifact
      ? entryArtifact.path
      : target.targetPath;
  const imports = buildImportRewrites(
    snapshot,
    { sourcePath, targetPath: target.targetPath, rewriteTargetPath },
    orderedMoves,
  );
  const reasons = [...decisionReasons].sort();
  const requiresDecision = reasons.length > 0;
  const decisionContext = {
    projectRoot: snapshot.projectRoot,
    sourcePath,
    placementPath: placementFractal.path,
    relatedUnknownFiles,
    organNameHint: request.organNameHint,
    outsideConsumerPaths: consumers.outsidePaths,
    verificationConsumerPaths: consumers.verificationPaths,
    entryForms: required.entryForms,
    fractalRootPath: target.targetContainerPath,
    fractalRootFiles,
  };

  return {
    sourcePath,
    targetPath: target.targetPath,
    unitKind,
    targetNodeType: target.targetNodeType,
    basis: target.basis,
    consumerPaths: consumers.paths,
    ...(commonFractal ? { lowestCommonFractalPath: commonFractal.path } : {}),
    reason: requiresDecision
      ? RESTRUCTURE_REASON_TEXT.DECISION_REQUIRED
      : RESTRUCTURE_REASON_BY_BASIS[target.basis],
    requiredArtifacts: required.artifacts,
    affectedImports: imports.required,
    preservedImports: imports.preserved,
    requiresDecision,
    decisionReasons: reasons,
    decisions: reasons.map((reason) =>
      describeDecision(reason, decisionContext),
    ),
  };
}

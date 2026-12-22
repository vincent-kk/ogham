import {
  portableDirname,
  portableJoin,
  samePath,
} from '@ogham/cross-platform';

import { RESTRUCTURE_UNIT_KINDS } from '../../../constants/restructure.js';
import type { ProjectSnapshot } from '../../../types/fractal.js';
import type { MoveInstruction } from '../../../types/restructure.js';
import { isAtOrWithin } from '../imports/isAtOrWithin.js';

import { findNodeAt } from './findNodeAt.js';

/** Where one request of a plan takes its unit. */
export type PlannedUnit = Pick<
  MoveInstruction,
  'sourcePath' | 'targetPath' | 'unitKind'
>;

/**
 * Lists the files one planned unit lands directly at a directory's root.
 *
 * @param snapshot - Pre-move snapshot supplying a directory unit's root files.
 * @param unit - The unit and its planned target.
 * @param directory - Absolute path of the directory whose root is asked about.
 * @param planSourcePaths - Absolute source paths of every request of the plan;
 * a file of a directory unit that one of them takes out does not arrive with it.
 * @returns Absolute pre-move paths of the arriving files; empty when the unit
 * lands elsewhere.
 */
export function collectRootArrivals(
  snapshot: ProjectSnapshot,
  unit: PlannedUnit,
  directory: string,
  planSourcePaths: readonly string[],
): string[] {
  if (unit.unitKind === RESTRUCTURE_UNIT_KINDS.FILE)
    return samePath(portableDirname(unit.targetPath), directory)
      ? [unit.sourcePath]
      : [];
  if (!samePath(unit.targetPath, directory)) return [];
  const leaving = planSourcePaths.filter(
    (source) =>
      !samePath(source, unit.sourcePath) &&
      isAtOrWithin(unit.sourcePath, source),
  );
  return (findNodeAt(snapshot, unit.sourcePath)?.peerFiles ?? [])
    .map((name) => portableJoin(unit.sourcePath, name))
    .filter((path) => !leaving.some((source) => isAtOrWithin(source, path)));
}

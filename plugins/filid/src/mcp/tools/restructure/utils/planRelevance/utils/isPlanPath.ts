import { isPathWithin } from '../../../../../../core/index.js';
import type { RestructurePlan } from '../../../../../../types/restructure.js';

/**
 * Whether a path belongs to what a restructure plan moves or rewrites.
 *
 * @param plan - Plan whose requests (`moves`, `alreadyPlaced`, `unresolved`) are searched.
 * @param path - Absolute path to test.
 * @returns True when the path is inside a request's source or target, or is a
 * consumer file named by its `consumerPaths`, `affectedImports` or
 * `preservedImports`.
 */
export function isPlanPath(
  plan: Pick<RestructurePlan, 'moves' | 'alreadyPlaced' | 'unresolved'>,
  path: string,
): boolean {
  return [...plan.moves, ...plan.alreadyPlaced, ...plan.unresolved]
    .flatMap((move) => [
      move.sourcePath,
      move.targetPath,
      ...move.consumerPaths,
      ...move.affectedImports.map(({ consumerPath }) => consumerPath),
      ...move.preservedImports.map(({ consumerPath }) => consumerPath),
    ])
    .some((planPath) => isPathWithin(planPath, path));
}

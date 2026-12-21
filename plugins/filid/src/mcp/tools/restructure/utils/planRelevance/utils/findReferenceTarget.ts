import { portableResolve } from '@ogham/cross-platform';

import { toProjectRelativePath } from '../../../../../../lib/toProjectRelativePath.js';
import type { ProjectSnapshot } from '../../../../../../types/fractal.js';

/**
 * Looks up where one reference of a file resolves, from the snapshot's facts.
 *
 * @param snapshot - Snapshot whose `normalizedFacts` are searched.
 * @param filePath - Absolute or project-relative path of the referencing file.
 * @param specifier - Reference as the record spells it (`sourceText ?? rawSpecifier`).
 * @returns The absolute resolved path, or undefined when the snapshot holds no
 * such reference.
 */
export function findReferenceTarget(
  snapshot: ProjectSnapshot,
  filePath: string,
  specifier: string,
): string | undefined {
  const relativePath = toProjectRelativePath(snapshot.projectRoot, filePath);
  const resolvedPath = snapshot.normalizedFacts
    .find((facts) => facts.path === relativePath)
    ?.references.find(({ reference }) => reference === specifier)?.resolvedPath;
  return resolvedPath === undefined
    ? undefined
    : portableResolve(snapshot.projectRoot, resolvedPath);
}

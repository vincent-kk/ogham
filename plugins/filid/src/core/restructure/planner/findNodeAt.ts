import { samePath } from '@ogham/cross-platform';

import type { FractalNode, ProjectSnapshot } from '../../../types/fractal.js';

/**
 * The tree node at a directory.
 * @param snapshot - Snapshot whose tree is searched.
 * @param path - Absolute directory path, compared portably.
 * @returns The node, or undefined when the directory is not a node.
 */
export function findNodeAt(
  snapshot: ProjectSnapshot,
  path: string,
): FractalNode | undefined {
  return [...snapshot.tree.nodes.values()].find((node) =>
    samePath(node.path, path),
  );
}

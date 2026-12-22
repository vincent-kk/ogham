import {
  portableBasename,
  portableDirname,
  portableJoin,
  samePath,
} from '@ogham/cross-platform';

import type { FractalNode, ProjectSnapshot } from '../../../types/fractal.js';

import { findNodeAt } from './findNodeAt.js';

/** Roles that let a file stay at a fractal's root, as the moved files hold them. */
export interface CarriedRoles {
  /** Entry points among the moved files, at their post-move paths. */
  entryPoints: FractalNode['entryPoints'];
  /** Names of the moved files a framework reserves. */
  frameworkReservedFiles: string[];
}

/** Whether the file's current directory records it as framework-reserved. */
function isReserved(node: FractalNode | undefined, path: string): boolean {
  const reserved = node?.metadata['frameworkReservedFiles'];
  return Array.isArray(reserved) && reserved.includes(portableBasename(path));
}

/**
 * Collects the entry-point and framework roles files keep when they move.
 *
 * @param snapshot - Pre-move snapshot whose nodes record the roles.
 * @param sourcePaths - Absolute pre-move paths of the arriving files.
 * @param directory - Absolute path of the directory they arrive at.
 * @returns The roles, expressed at the directory.
 */
export function collectCarriedRoles(
  snapshot: ProjectSnapshot,
  sourcePaths: readonly string[],
  directory: string,
): CarriedRoles {
  const files = sourcePaths.map((path) => ({
    path,
    node: findNodeAt(snapshot, portableDirname(path)),
  }));
  return {
    entryPoints: files.flatMap(({ path, node }) =>
      (node?.entryPoints ?? [])
        .filter((entryPoint) => samePath(entryPoint.path, path))
        .map((entryPoint) => ({
          ...entryPoint,
          path: portableJoin(directory, portableBasename(path)),
        })),
    ),
    frameworkReservedFiles: files
      .filter(({ path, node }) => isReserved(node, path))
      .map(({ path }) => portableBasename(path)),
  };
}

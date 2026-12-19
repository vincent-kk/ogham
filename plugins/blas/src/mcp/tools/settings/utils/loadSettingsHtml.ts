import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  pluginRoot,
  portableDirname,
  portableJoin,
  readUtf8FileIfExistsSync,
} from '@ogham/cross-platform';

import { PUBLIC_DIR, SETTINGS_HTML } from '../../../../constants/files.js';
import { LOG_PREFIX } from '../../../../constants/plugin.js';

let cached: string | null = null;

/**
 * Read the built settings UI (`public/settings.html`).
 *
 * The file ships beside the plugin and is read from disk at runtime rather
 * than inlined, which keeps the MCP bundle small. Resolution tries the
 * host-supplied plugin root first, then walks up from this module, so the
 * same code works from the esbuild bundle and from the TypeScript sources
 * under vitest.
 *
 * @returns The page text, cached after the first read.
 * @throws Error when no `public/settings.html` is found on any searched path.
 */
export function loadSettingsHtml(): string {
  if (cached === null) {
    const path = resolveSettingsHtml();
    cached = readUtf8FileIfExistsSync(path);
    if (cached === null)
      throw new Error(`${LOG_PREFIX} settings asset not found: ${path}`);
  }
  return cached;
}

function resolveSettingsHtml(): string {
  const searched: string[] = [];

  const root = pluginRoot();
  if (root) {
    const candidate = portableJoin(root, PUBLIC_DIR, SETTINGS_HTML);
    searched.push(candidate);
    if (existsSync(candidate)) return candidate;
  }

  let dir = portableDirname(fileURLToPath(import.meta.url));
  for (let depth = 0; depth < 8; depth += 1) {
    const candidate = portableJoin(dir, PUBLIC_DIR, SETTINGS_HTML);
    searched.push(candidate);
    if (existsSync(candidate)) return candidate;
    const parent = portableDirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  throw new Error(
    `${LOG_PREFIX} settings asset not found: ${PUBLIC_DIR}/${SETTINGS_HTML}. Searched: ${searched.join(', ')}`,
  );
}

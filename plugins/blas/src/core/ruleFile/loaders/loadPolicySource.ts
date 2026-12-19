import type { PolicySource } from '../../../types/manifest.js';

import { loadManifest } from './loadManifest.js';
import { loadRuleTexts } from './loadRuleTexts.js';

/**
 * Load the manifest and every rule-line text of the plugin.
 *
 * @param pluginRoot - Absolute path of the plugin root that holds `templates/`.
 * @returns The manifest with its texts; read afresh on every call.
 * @throws Error when the manifest or any rule text is defective.
 */
export function loadPolicySource(pluginRoot: string): PolicySource {
  const manifest = loadManifest(pluginRoot);
  return { manifest, texts: loadRuleTexts(pluginRoot, manifest) };
}

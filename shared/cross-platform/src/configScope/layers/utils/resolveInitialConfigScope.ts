import type { ConfigScope } from "../../types/types.js";

/**
 * Select the layer a settings page opens on.
 *
 * @param layers - Raw content of each layer; `null` means the layer file is absent, and an empty object counts as present.
 * @param fresh - Scope returned when neither layer exists. Defaults to `project`; a plugin whose first setup belongs to the user passes `user`.
 * @returns `project` when the project layer exists, otherwise `user` when the user layer exists, otherwise `fresh`.
 */
export function resolveInitialConfigScope(
  layers: {
    readonly user: object | null;
    readonly project: object | null;
  },
  fresh: ConfigScope = "project",
): ConfigScope {
  if (layers.project !== null) return "project";
  return layers.user !== null ? "user" : fresh;
}

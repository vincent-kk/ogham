import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { KgContextScope, SubLayerSchema } from "@ogham/maencof";
import { z } from "zod";

import { loadConfig } from "../../config/configLoader/index.js";
import { McpToolName } from "../../constants/mcpToolNames.js";
import { handleLensContext } from "../../tools/lensContext/index.js";
import { handleLensNavigate } from "../../tools/lensNavigate/index.js";
import { handleLensRead } from "../../tools/lensRead/index.js";
import { handleLensSearch } from "../../tools/lensSearch/index.js";
import { handleLensStatus } from "../../tools/lensStatus/index.js";
import { GraphCache } from "../../vault/graphCache/index.js";
import { VaultRouter } from "../../vault/vaultRouter/index.js";
import { VERSION } from "../../version.js";

import { toolError, toolResult } from "../shared/index.js";

/**
 * `search`·`context` 가 공유하는 `sub_layer` 필드.
 *
 * 허용값은 maencof 의 `SubLayerSchema` 가 소유한다. 여기에 값을 열거하면 레이어
 * 모델이 바뀌어도 이 스키마만 남아 폐기된 값을 계속 광고하게 된다.
 */
const subLayerField = z.optional(
  SubLayerSchema.describe(
    "Sub-layer filter for Layer 3 (relational/structural/topical).",
  ),
);

/** `search`·`context` 가 공유하는 `include_dormant` 필드. 잠듦의 판단은 maencof 가 소유한다. */
const includeDormantField = z.optional(
  z
    .boolean()
    .describe(
      "Include sleeping insights the vault withholds from results (default false). Set true when dormantMatches is reported and the results miss what you need.",
    ),
);

export function createLensServer(configRoot: string | null) {
  const config = configRoot === null ? null : loadConfig(configRoot);
  const server = new McpServer({ name: "maencof-lens", version: VERSION });

  let router: VaultRouter | null = null;
  const graphCache = new GraphCache();

  if (config) router = new VaultRouter(config);

  const resolveVault = (vaultName?: string) => {
    if (!router)
      throw new Error(
        configRoot === null
          ? "Could not resolve the project root, so .maencof-lens/config.json was never looked up — this host does not expose the workspace directory to the MCP server. Set MAENCOF_LENS_CONFIG_ROOT to the absolute path of the directory that holds .maencof-lens/."
          : `No .maencof-lens/config.json found under ${configRoot}. Run /maencof-lens:setup to configure, or set MAENCOF_LENS_CONFIG_ROOT to the absolute path of the directory that holds .maencof-lens/.`,
      );
    return router.resolve(vaultName);
  };

  // --- search ---
  server.registerTool(
    McpToolName.SEARCH,
    {
      description:
        "Search vault knowledge via Spreading Activation from seed keywords. Returns ranked references (path/title/tags/gist); include_content=true adds full bodies without needing file access. Documents sharing a cluster_key collapse to one representative carrying clusterKey and collapsedCount — open the full thread via the cluster parameter. For assembled multi-document content, prefer the context tool.",
      inputSchema: z.object({
        vault: z.optional(z.string()),
        seed: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            "Seed keywords; array items are unioned. Exactly one of seed or cluster is required. For cross-language recall, pass each concept as two separate items — the working-language term and its English equivalent — not combined in one item (multi-word within a single item is AND-matched).",
          ),
        cluster: z
          .string()
          .optional()
          .describe(
            "Open a collapsed cluster: enumerate documents whose cluster_key equals this value, newest updated first, without SA (score/hops are 0). The vault's layer ceiling still applies. Mutually exclusive with seed.",
          ),
        max_results: z.optional(z.number()),
        decay: z.optional(z.number()),
        threshold: z.optional(z.number()),
        max_hops: z.optional(z.number()),
        layer_filter: z.optional(
          z
            .array(z.number())
            .describe(
              "Layer numbers to include; intersected with the vault's layer ceiling. An empty intersection silently falls back to the full ceiling range instead of erroring.",
            ),
        ),
        sub_layer: subLayerField,
        include_trace: z.optional(
          z
            .boolean()
            .describe(
              "Include the seed→node hop path per result (default false)",
            ),
        ),
        include_content: z.optional(
          z
            .boolean()
            .describe(
              "Include full document bodies (default false — references only). Layer-ceiling filtering still applies.",
            ),
        ),
        include_dormant: includeDormantField,
      }),
    },
    async (args) => {
      try {
        const vault = resolveVault(args.vault);
        const graph = await graphCache.getGraph(vault.path);
        const result = await handleLensSearch(
          graph,
          args,
          vault.path,
          vault.layers,
        );
        return toolResult(result);
      } catch (e) {
        return toolError(String(e instanceof Error ? e.message : e));
      }
    },
  );

  // --- context ---
  server.registerTool(
    McpToolName.CONTEXT,
    {
      description:
        "Assemble a token-budgeted context block from vault documents matching a query. Prefer this over search + read chains for multi-document content; layer/sub-layer/scope selection applies before the budget is spent. include_content=false returns only the selected document list (path/title/score).",
      inputSchema: z.object({
        vault: z.optional(z.string()),
        query: z
          .string()
          .describe(
            "Search query (split into keywords internally). Include each concept in both the working language and English for cross-language recall.",
          ),
        token_budget: z.optional(z.number()),
        include_full: z.optional(z.boolean()),
        layer_filter: z.optional(
          z
            .array(z.number())
            .describe(
              "Layer numbers to include; intersected with the vault's layer ceiling. An empty intersection silently falls back to the full ceiling range instead of erroring.",
            ),
        ),
        sub_layer: subLayerField,
        scope: z.optional(
          z
            .nativeEnum(KgContextScope)
            .describe(
              "Exploration breadth: 'focused' = close, high-confidence documents; 'balanced' = default; 'broad' = distant associative connections (ideation)",
            ),
        ),
        include_content: z.optional(
          z
            .boolean()
            .describe(
              "Set false to skip markdown assembly and return only the selected document list as documents (default true)",
            ),
        ),
        include_dormant: includeDormantField,
      }),
    },
    async (args) => {
      try {
        const vault = resolveVault(args.vault);
        const graph = await graphCache.getGraph(vault.path);
        const result = await handleLensContext(
          graph,
          args,
          vault.path,
          vault.layers,
        );
        return toolResult(result);
      } catch (e) {
        return toolError(String(e instanceof Error ? e.message : e));
      }
    },
  );

  // --- navigate ---
  server.registerTool(
    McpToolName.NAVIGATE,
    {
      description:
        "Explore graph neighbors (inbound/outbound links, parent/child) of a specific node.",
      inputSchema: z.object({
        vault: z.optional(z.string()),
        path: z.string(),
        include_inbound: z.optional(z.boolean()),
        include_outbound: z.optional(z.boolean()),
        include_hierarchy: z.optional(z.boolean()),
      }),
    },
    async (args) => {
      try {
        const vault = resolveVault(args.vault);
        const graph = await graphCache.getGraph(vault.path);
        const result = await handleLensNavigate(graph, args, vault.layers);
        return toolResult(result);
      } catch (e) {
        return toolError(String(e instanceof Error ? e.message : e));
      }
    },
  );

  // --- read ---
  server.registerTool(
    McpToolName.READ,
    {
      description: "Read a single vault document by path.",
      inputSchema: z.object({
        vault: z.optional(z.string()),
        path: z.string(),
      }),
    },
    async (args) => {
      try {
        const vault = resolveVault(args.vault);
        const result = await handleLensRead(args, vault.path, vault.layers);
        if ("error" in result) return toolError(result.error as string);
        return toolResult(result);
      } catch (e) {
        return toolError(String(e instanceof Error ? e.message : e));
      }
    },
  );

  // --- status ---
  server.registerTool(
    McpToolName.STATUS,
    {
      description:
        "Check vault index status including node count, staleness, and health.",
      inputSchema: z.object({
        vault: z.optional(z.string()),
      }),
    },
    async (args) => {
      try {
        const vault = resolveVault(args.vault);
        const graph = await graphCache.getGraph(vault.path);
        const result = await handleLensStatus(vault.path, graph);
        return toolResult(result);
      } catch (e) {
        return toolError(String(e instanceof Error ? e.message : e));
      }
    },
  );

  return server;
}

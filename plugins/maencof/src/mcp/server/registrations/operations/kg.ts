/**
 * @file kg.ts
 * @description Registers graph queries and disk inventory through the read wrapper.
 * Inventory stays independent of graph freshness and rebuilding.
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { KgContextScope } from '../../../../constants/kgContext.js';
import { McpToolName } from '../../../../constants/mcpToolNames.js';
import { SubLayerSchema } from '../../../../types/frontmatter.js';
import { handleKgInventory } from '../../../tools/index.js';
import { handleKgContext } from '../../../tools/kgContext/index.js';
import { handleKgNavigate } from '../../../tools/kgNavigate/index.js';
import { handleKgSearch } from '../../../tools/kgSearch/index.js';
import { handleKgStatus } from '../../../tools/kgStatus/index.js';
import { handleKgSuggestLinks } from '../../../tools/kgSuggestLinks/index.js';
import { handleKgTimeline } from '../../../tools/kgTimeline/index.js';
import { loadGraphIfNeeded } from '../../graphCache/index.js';
import {
  rebuildAndInvalidate,
  registerReadTool,
} from '../../middlewares/index.js';

/** updated 시간창(since/until, inclusive) 공유 Zod 프래그먼트 — kg_search/context/recent 재사용 */
const timeWindowFields = {
  since: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe(
      'Inclusive lower bound on the updated field (YYYY-MM-DD). Given alone (no until) means updated-after. since greater than until yields no matches.',
    ),
  until: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Inclusive upper bound on the updated field (YYYY-MM-DD).'),
};

/** 잠든 인사이트 포함 여부 공유 Zod 프래그먼트 — kg_search/context 재사용 */
const dormancyFields = {
  include_dormant: z
    .boolean()
    .optional()
    .describe(
      'Include sleeping insights (default false). They are auto-captured L2 insights withheld because no recent decision used them, or because they lost a conflict; only vaults with the insight lifecycle in active mode withhold any. Set true when dormantMatches is reported and the results miss what you need, and when checking for duplicates before a capture.',
    ),
};

/** 두 도구 설명이 공유하는 dormantMatches 안내 */
const DORMANT_MATCHES_NOTE =
  ' dormantMatches (present only when positive) counts activated sleeping insights withheld before collapsing and truncation; repeat with include_dormant=true to see them.';

export function registerKgTools(server: McpServer): void {
  registerReadTool(
    server,
    McpToolName.KG_INVENTORY,
    {
      description:
        'Enumerate active L1-L5 Markdown files from disk independently of graph freshness, tags and relevance. Page until next_cursor is absent. Includes malformed files with parse_error; inventory_changed requires restarting. Archive and non-layer files are excluded.',
      inputSchema: z.object({
        path_prefix: z.string().optional(),
        layer_filter: z.array(z.number().int().min(1).max(5)).optional(),
        cursor: z.string().optional(),
        limit: z.number().int().min(1).max(200).optional(),
      }),
    },
    async (vaultPath, args) =>
      handleKgInventory(vaultPath, {
        ...args,
        layer_filter: args.layer_filter as (1 | 2 | 3 | 4 | 5)[] | undefined,
      }),
    { needsFreshness: false },
  );
  // ─── kg_search (fresh read) ──────────────────────────────────────
  registerReadTool(
    server,
    McpToolName.KG_SEARCH,
    {
      description:
        'Explores related documents via Spreading Activation (SA) from seed nodes (paths or keywords). Returns ranked references (path/title/tags/gist); include_content=true adds full bodies for consumers that cannot read vault files. When the goal is assembled multi-document context, prefer kg_context. Documents sharing a cluster_key collapse to one representative (a member uniquely designated by a seed, else the newest updated member) carrying clusterKey and collapsedCount — open the full thread via the cluster parameter. Collapsed items list up to 5 folded member paths as collapsedMembers; when the query lexically touches a cluster, the item instead carries expansion — up to 10 members (query-matched first, then newest) plus expansionOmitted — so the thread interior is visible without a second call. Response metadata: exploredNodes is the count of nodes visited by SA — 0 means no seed item resolved, so expansion never started. seedResolution is always present: resolved maps each seed item to its lexical match count, and unresolved (present only when some items matched nothing) lists them verbatim — results reflect only resolved items.' +
        DORMANT_MATCHES_NOTE,
      inputSchema: z.object({
        seed: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Seed nodes (paths or keywords); array items are unioned. Exactly one of seed or cluster is required. Use distilled concept keywords, not sentence fragments — drop grammar words (particles, articles, prepositions). Pair ambiguous/generic nouns with a qualifier in one item ("docker image", not bare "image"); multi-word within a single item is AND-matched. For cross-language recall, pass each concept as two separate items — the working-language term and its English equivalent — not combined in one item. A hyphen/underscore-joined item (e.g. "weekly-report") is first matched verbatim against tags/titles; when absent it is split and AND-matched as usual, and only if that also matches nothing are the split tokens OR-matched at reduced weight — so tags seen in responses can be reused as seed items as-is.',
          ),
        cluster: z
          .string()
          .optional()
          .describe(
            'Open a collapsed cluster: enumerate documents whose cluster_key equals this value — graph nodes and archived documents (99_Archive) alike; archive entries carry archived:true. Newest updated first, without SA (score/hops are 0). max_results sets the page size (default 50, max 100); truncated flags a cut page and clusterSize reports the filtered total. Each item carries updated (the sort key). Page with offset: repeat the call adding results.length to offset until offset + results.length reaches clusterSize. since/until narrow by updated and match narrows by title/tags substring; include_dormant applies, other filters do not. Mutually exclusive with seed. Use the clusterKey reported on a collapsed result.',
          ),
        match: z
          .string()
          .min(1)
          .optional()
          .describe(
            'Cluster mode only: case-insensitive substring filter on member title and tags, applied before sorting and truncation — clusterSize reports the filtered total, and truncated still flags a cut page within the match. Combinable with since/until. Not applied in seed mode (narrow topically there via seed items).',
          ),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe(
            'Cluster mode only: number of filtered, sorted members to skip before the page starts (default 0). The enumeration order (updated desc, then path asc) is deterministic, so offset paging visits every member exactly once. Not applied in seed mode.',
          ),
        max_results: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe(
            'Maximum results to return (seed mode default 10; cluster mode default 50)',
          ),
        decay: z
          .number()
          .min(0)
          .max(1)
          .optional()
          .describe('Decay factor (default 0.7)'),
        threshold: z
          .number()
          .min(0)
          .max(1)
          .optional()
          .describe('Activation threshold (default 0.1)'),
        max_hops: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe('Maximum hop count (default 5)'),
        ...timeWindowFields,
        layer_filter: z
          .array(z.number().int().min(1).max(5))
          .optional()
          .describe('Layer filter (1-5)'),
        sub_layer: SubLayerSchema.optional().describe(
          'Sub-layer filter for Layer 3 (relational/structural/topical/clusterseed).',
        ),
        include_trace: z
          .boolean()
          .optional()
          .describe(
            'Include the seed→node hop path per result (default false)',
          ),
        include_content: z
          .boolean()
          .optional()
          .describe(
            'Include full document bodies (default false — references only). For sandboxed consumers that cannot Read vault files.',
          ),
        ...dormancyFields,
      }),
    },
    async (vaultPath, args, graph) =>
      handleKgSearch(
        graph,
        {
          ...args,
          layer_filter: args.layer_filter as (1 | 2 | 3 | 4 | 5)[] | undefined,
        },
        vaultPath,
      ),
    { needsFreshness: true },
  );

  // ─── kg_navigate (fresh read) ────────────────────────────────────
  registerReadTool(
    server,
    McpToolName.KG_NAVIGATE,
    {
      description:
        'Retrieves neighbors of a node: inbound/outbound links, parent/children, and same-folder siblings (capped at 50 by default; full count in siblingTotalCount).',
      inputSchema: z.object({
        path: z.string().describe('Target node path'),
        include_inbound: z
          .boolean()
          .optional()
          .describe('Include inbound links (default true)'),
        include_outbound: z
          .boolean()
          .optional()
          .describe('Include outbound links (default true)'),
        include_hierarchy: z
          .boolean()
          .optional()
          .describe('Include parent/child/siblings (default true)'),
        include_all_siblings: z
          .boolean()
          .optional()
          .describe(
            'Lift the 50-item sibling cap and return every same-folder member (default false)',
          ),
      }),
    },
    async (_vaultPath, args, graph) => handleKgNavigate(graph, args),
    { needsFreshness: true },
  );

  // ─── kg_context (fresh read) ─────────────────────────────────────
  registerReadTool(
    server,
    McpToolName.KG_CONTEXT,
    {
      description:
        'Returns a context block assembled from documents relevant to the query within a token budget. Prefer this over kg_search + read chains for multi-document context assembly; layer/sub-layer/scope selection applies before the budget is spent. include_content=false returns only the selected document list (path/title/score) for callers that will read selectively. Response metadata: seedResolution reports derived query words — resolved maps each word to its match count; unresolved lists words that matched no node. An empty result with unresolved words means vocabulary mismatch, not absence from the vault.' +
        DORMANT_MATCHES_NOTE,
      inputSchema: z.object({
        query: z
          .string()
          .describe(
            'Search query — distilled concept keywords / short phrases, not a full sentence. Drop grammar words (particles, articles, prepositions); keep content terms only. Disambiguate polysemous words by placing a qualifier right next to them ("docker image", not bare "image") — adjacent word pairs are phrase-matched. Include each concept in both the working language and English for cross-language recall.',
          ),
        token_budget: z
          .number()
          .int()
          .min(100)
          .max(10000)
          .optional()
          .describe('Token budget (default 2000)'),
        include_full: z
          .boolean()
          .optional()
          .describe(
            'Include best-matching snippets of the top 3 documents, sized to the remaining token budget (default false)',
          ),
        ...timeWindowFields,
        layer_filter: z
          .array(z.number().int().min(1).max(5))
          .optional()
          .describe('Layer filter (1-5)'),
        sub_layer: SubLayerSchema.optional().describe(
          'Sub-layer filter for Layer 3 (relational/structural/topical/clusterseed).',
        ),
        scope: z
          .nativeEnum(KgContextScope)
          .optional()
          .describe(
            "Exploration breadth: 'focused' = close, high-confidence documents (answering a specific question); 'balanced' = default; 'broad' = distant, weakly-linked documents (ideation/brainstorming)",
          ),
        include_content: z
          .boolean()
          .optional()
          .describe(
            'Set false to skip markdown assembly and return only the selected document list as documents (default true)',
          ),
        ...dormancyFields,
      }),
    },
    async (vaultPath, args, graph) =>
      handleKgContext(
        graph,
        {
          ...args,
          layer_filter: args.layer_filter as (1 | 2 | 3 | 4 | 5)[] | undefined,
        },
        vaultPath,
      ),
    { needsFreshness: true },
  );

  // ─── kg_status (plain read; uses cached graph without freshness gate) ─
  registerReadTool(
    server,
    McpToolName.KG_STATUS,
    {
      description:
        'Retrieves index status (node count, edge count, stale ratio, freshness, wikilink-orphan breakdown by layer/archived). Diagnostic only — not recommended for autonomous LLM use.',
      inputSchema: z.object({
        include_orphan_paths: z
          .boolean()
          .optional()
          .describe(
            'Include sorted wikilink-orphan node paths (capped at 200; default false)',
          ),
      }),
    },
    async (vaultPath, args) => {
      const graph = await loadGraphIfNeeded(vaultPath);
      return handleKgStatus(vaultPath, graph, args);
    },
    { needsFreshness: false },
  );

  // ─── kg_build (plain read — invokes the rebuild itself) ───────────
  registerReadTool(
    server,
    McpToolName.KG_BUILD,
    {
      description:
        'Builds the knowledge graph index. Default is incremental; the MCP server also auto-triggers a background rebuild after stale-node accumulation, so explicit invocation is rarely needed. force=true triggers an explicit full rebuild.',
      inputSchema: z.object({
        force: z.boolean().optional().describe('Full rebuild (default false)'),
      }),
    },
    async (vaultPath, args) => rebuildAndInvalidate(vaultPath, args),
    { needsFreshness: false },
  );

  // ─── kg_suggest_links (fresh read) ───────────────────────────────
  registerReadTool(
    server,
    McpToolName.KG_SUGGEST_LINKS,
    {
      description:
        'Suggests link candidates from the existing knowledge base for a target document. Two-stage algorithm: tag Jaccard similarity + SA reinforcement. Response metadata: candidates_explored of 0 means no seed tag overlapped any document, so exploration never started. When tags are provided, seedResolution maps each input tag to the count of documents carrying it; unresolved lists tags absent from the vault tag vocabulary.',
      inputSchema: z.object({
        path: z
          .string()
          .optional()
          .describe('Target document path (existing document)'),
        tags: z
          .array(z.string())
          .optional()
          .describe('Tag list for a new document'),
        content_hint: z
          .string()
          .optional()
          .describe(
            'Partial content of a new document (for keyword extraction)',
          ),
        max_suggestions: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe('Maximum suggestions (default 5)'),
        min_score: z
          .number()
          .min(0)
          .max(1)
          .optional()
          .describe('Minimum similarity threshold (default 0.2)'),
      }),
    },
    async (_vaultPath, args, graph) =>
      Promise.resolve(handleKgSuggestLinks(graph, args)),
    { needsFreshness: true },
  );

  // ─── kg_timeline (fresh read) ────────────────────────────────────
  registerReadTool(
    server,
    McpToolName.KG_TIMELINE,
    {
      description:
        'Lists documents by updated recency (newest first) with no seed and no Spreading Activation. Omit the window for the most recently updated docs; pass since/until (inclusive, YYYY-MM-DD) for a modification window. For recent-plus-topic use kg_search or kg_context with since/until.',
      inputSchema: z.object({
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe('Maximum results to return (default 20)'),
        ...timeWindowFields,
        layer_filter: z
          .array(z.number().int().min(1).max(5))
          .optional()
          .describe('Layer filter (1-5)'),
        sub_layer: SubLayerSchema.optional().describe('Sub-layer filter'),
      }),
    },
    async (_vaultPath, args, graph) =>
      Promise.resolve(
        handleKgTimeline(graph, {
          ...args,
          layer_filter: args.layer_filter as (1 | 2 | 3 | 4 | 5)[] | undefined,
        }),
      ),
    { needsFreshness: true },
  );
}

/**
 * @file lensDormantPassthrough.test.ts
 * @description 잠든 인사이트의 뺀 건수와 include_dormant 가 lens 를 그대로 지난다.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { buildAdjacencyList, Layer, toNodeId } from "@ogham/maencof";
import type { KnowledgeGraph, KnowledgeNode } from "@ogham/maencof";
import { afterEach, beforeEach, expect, it } from "vitest";

import { handleLensContext } from "../tools/lensContext/index.js";
import { handleLensSearch } from "../tools/lensSearch/index.js";

const VAULT_LAYERS = [2, 3, 4, 5];
const ASLEEP = "02_Derived/asleep.md";

const node: KnowledgeNode = {
  id: toNodeId(ASLEEP),
  path: ASLEEP,
  title: "Asleep",
  layer: Layer.L2_DERIVED,
  tags: ["auto-insight", "topic"],
  created: "2026-01-01",
  updated: "2026-01-01",
  mtime: 0,
  accessed_count: 0,
};
const nodes = new Map([[node.id, node]]);
const graph: KnowledgeGraph = {
  nodes,
  edges: [],
  adjacencyList: buildAdjacencyList(nodes, []),
  edgeWeightMap: new Map(),
  builtAt: "2026-12-28T00:00:00Z",
  nodeCount: 1,
  edgeCount: 0,
};

let vault: string;

beforeEach(() => {
  vault = mkdtempSync(join(tmpdir(), "lens-dormant-"));
  const meta = join(vault, ".maencof-meta");
  mkdirSync(meta);
  writeFileSync(
    join(meta, "insight-config.json"),
    JSON.stringify({ lifecycle: { mode: "active", ttl: 200 } }),
  );
  writeFileSync(
    join(meta, "insight-events.ndjson"),
    `${JSON.stringify({ at: "2026-12-28T00:00:00Z", type: "rejected", path: ASLEEP })}\n`,
  );
});

afterEach(() => {
  rmSync(vault, { recursive: true, force: true });
});

it("search 는 뺀 건수를 알리고 include_dormant 로 되찾는다", async () => {
  const input = { seed: ["topic"] };
  const hidden = await handleLensSearch(graph, input, vault, VAULT_LAYERS);
  expect(hidden).toMatchObject({ results: [], dormantMatches: 1 });
  const shown = await handleLensSearch(
    graph,
    { ...input, include_dormant: true },
    vault,
    VAULT_LAYERS,
  );
  expect(shown).toMatchObject({ results: [{ path: ASLEEP }] });
});

it("context 는 뺀 건수를 알리고 include_dormant 로 되찾는다", async () => {
  const input = { query: "topic", include_content: false };
  const hidden = await handleLensContext(graph, input, vault, VAULT_LAYERS);
  expect(hidden).toMatchObject({ documents: [], dormantMatches: 1 });
  const shown = await handleLensContext(
    graph,
    { ...input, include_dormant: true },
    vault,
    VAULT_LAYERS,
  );
  expect(shown).toMatchObject({ documents: [{ path: ASLEEP }] });
});

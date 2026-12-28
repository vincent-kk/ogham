/**
 * @file collectDormantIds.test.ts
 * @description 모드와 대상 판정 — active 에서만, L2 자동 인사이트만 모은다.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Layer, toNodeId } from '../../../types/common.js';
import type { KnowledgeGraph, KnowledgeNode } from '../../../types/graph.js';
import { DEFAULT_INSIGHT_CONFIG } from '../../../types/insight.js';
import type { InsightLifecycleConfig } from '../../../types/insight.js';
import { writeInsightConfig } from '../../insightStats/index.js';
import { appendInsightEvent } from '../operations/appendInsightEvent.js';
import { collectDormantIds } from '../operations/collectDormantIds.js';

function node(path: string, layer: Layer, tags: string[]): KnowledgeNode {
  return {
    id: toNodeId(path),
    path,
    title: path,
    layer,
    tags,
    created: '2026-01-01',
    updated: '2026-01-01',
    mtime: 0,
    accessed_count: 0,
  };
}

const NFD_PATH = `02_Derived/${'가'.normalize('NFD')}.md`;
const nodes = [
  node('02_Derived/asleep.md', Layer.L2_DERIVED, ['auto-insight']),
  node('02_Derived/cited.md', Layer.L2_DERIVED, ['auto-insight']),
  node(NFD_PATH, Layer.L2_DERIVED, ['auto-insight']),
  node('02_Derived/handmade.md', Layer.L2_DERIVED, ['topic']),
  node('05_Context/buffer.md', Layer.L5_CONTEXT, ['auto-insight']),
];
const graph: KnowledgeGraph = {
  nodes: new Map(nodes.map((n) => [n.id, n])),
  edges: [],
  builtAt: '2026-12-28T00:00:00Z',
  nodeCount: nodes.length,
  edgeCount: 0,
};

let vault: string;

const configure = (lifecycle: InsightLifecycleConfig): void =>
  writeInsightConfig(vault, { ...DEFAULT_INSIGHT_CONFIG, lifecycle });

beforeEach(() => {
  vault = mkdtempSync(join(tmpdir(), 'insight-dormant-'));
  for (const path of ['02_Derived/가.md', '02_Derived/cited.md'])
    appendInsightEvent(vault, {
      type: 'cite',
      path,
      decision: 'd',
      discarded: ['x'],
    });
});

afterEach(() => {
  rmSync(vault, { recursive: true, force: true });
});

describe('collectDormantIds', () => {
  it('active 에서 수명이 다한 L2 자동 인사이트만 모은다', () => {
    configure({ mode: 'active', ttl: 2 });
    expect(collectDormantIds(vault, graph)).toEqual(
      new Set(['02_Derived/asleep.md']),
    );
  });

  it('물려진 인사이트도 모은다', () => {
    configure({ mode: 'active', ttl: 100 });
    appendInsightEvent(vault, {
      type: 'rejected',
      path: '02_Derived/cited.md',
    });
    expect(collectDormantIds(vault, graph)).toEqual(
      new Set(['02_Derived/cited.md']),
    );
  });

  it.each(['off', 'shadow'] as const)('%s 에서는 undefined 다', (mode) => {
    configure({ mode, ttl: 1 });
    expect(collectDormantIds(vault, graph)).toBeUndefined();
  });
});

// filid:contract AC-insight-lifecycle-fold
/**
 * @file foldInsightEvents.spec.ts
 * @description 수명 규칙 — 기여, 시계, 잠듦, 깨어남, 물림, 보호, 이동.
 */
import { describe, expect, it } from 'vitest';

import type {
  InsightEvent,
  InsightEventBody,
} from '../../../types/insightLifecycle.js';
import { foldInsightEvents } from '../operations/foldInsightEvents.js';
import { standingOf } from '../operations/standingOf.js';

const AT = '2026-12-28T06:00:00Z';
const A = '02_Derived/a.md';
const B = '02_Derived/b.md';
const TTL = 3;

const log = (...events: InsightEventBody[]): InsightEvent[] =>
  events.map((event) => ({ at: AT, ...event }));

const cite = (path: string, discarded = ['버린 안']): InsightEventBody => ({
  type: 'cite',
  path,
  decision: '결정',
  discarded,
});

const times = (count: number, event: InsightEventBody): InsightEventBody[] =>
  Array.from({ length: count }, () => event);

const standing = (path: string, ...events: InsightEventBody[]) =>
  standingOf(foldInsightEvents(log(...events), TTL), path);

describe('기여와 시계', () => {
  it.each([[[]], [['', '  ']]])(
    '버린 선택지가 %j 인 인용은 시계와 수명을 바꾸지 않는다',
    (discarded) => {
      const snapshot = foldInsightEvents(
        log({ type: 'captured', path: A }, cite(B), cite(A, discarded)),
        TTL,
      );
      expect(snapshot.clock).toBe(1);
      expect(snapshot.citations).toBe(2);
      expect(standingOf(snapshot, A).remaining).toBe(TTL - 1);
    },
  );

  it('기여한 인용은 시계를 1 보내고 인용한 인사이트의 수명만 되돌린다', () => {
    const events = [cite(A), cite(B)];
    expect(standing(A, ...events)).toEqual({ status: 'active', remaining: 2 });
    expect(standing(B, ...events)).toEqual({ status: 'active', remaining: 3 });
  });

  it('기록이 없는 인사이트는 시계 0에서 태어나고 남은 수명이 0이 되면 잠든다', () => {
    expect(standing(A, ...times(TTL - 1, cite(B))).status).toBe('active');
    expect(standing(A, ...times(TTL, cite(B)))).toEqual({
      status: 'dormant',
      remaining: 0,
    });
  });

  it('나중에 캡처한 인사이트는 캡처한 시계부터 센다', () => {
    const events = [
      ...times(TTL, cite(B)),
      { type: 'captured', path: A } as const,
    ];
    expect(standing(A, ...events)).toEqual({ status: 'active', remaining: 3 });
  });

  it('같은 기록은 같은 상태를 낸다', () => {
    const events = log(cite(A), ...times(4, cite(B)), {
      type: 'keep',
      path: A,
    });
    expect(foldInsightEvents(events, TTL)).toEqual(
      foldInsightEvents(structuredClone(events), TTL),
    );
  });
});

describe('잠듦을 뒤집거나 고정하는 사건', () => {
  it('잠든 인사이트가 결정에 기여하면 깨어나고 횟수를 센다', () => {
    const snapshot = foldInsightEvents(
      log(...times(TTL, cite(B)), cite(A)),
      TTL,
    );
    expect(standingOf(snapshot, A)).toEqual({ status: 'active', remaining: 3 });
    expect(snapshot.reawakened).toBe(1);
  });

  it('물려진 인사이트는 바로 잠들고 인용해도 깨어나지 않는다', () => {
    const rejected = { type: 'rejected', path: A } as const;
    expect(standing(A, rejected).status).toBe('rejected');
    const snapshot = foldInsightEvents(log(rejected, cite(A)), TTL);
    expect(standingOf(snapshot, A).status).toBe('rejected');
    expect(snapshot.clock).toBe(1);
    expect(snapshot.reawakened).toBe(0);
  });

  it('restore 는 물려진 인사이트를 되돌리고 수명을 처음부터 준다', () => {
    expect(
      standing(A, { type: 'rejected', path: A }, ...times(TTL, cite(B)), {
        type: 'restore',
        path: A,
      }),
    ).toEqual({ status: 'active', remaining: 3 });
  });

  it.each([
    ['물리기 전', ['keep', 'rejected']],
    ['물린 뒤', ['rejected', 'keep']],
  ] as const)('%s에 지키라고 한 인사이트는 잠들지 않는다', (_when, order) => {
    const events = order.map((type) => ({ type, path: A }));
    expect(standing(A, ...events, ...times(TTL + 1, cite(B))).status).toBe(
      'kept',
    );
  });

  it('restore 는 보호도 풀어 보통의 수명으로 돌려보낸다', () => {
    const events = [
      { type: 'keep', path: A },
      { type: 'restore', path: A },
    ] as const;
    expect(standing(A, ...events).status).toBe('active');
    expect(standing(A, ...events, ...times(TTL, cite(B))).status).toBe(
      'dormant',
    );
  });

  it('새로 대상이 된 문서는 수명을 처음부터 받고 보호는 잇는다', () => {
    const born = { type: 'moved', path: A, from: B, born: true } as const;
    const age = times(TTL, cite('02_Derived/c.md'));
    expect(standing(A, { type: 'captured', path: B }, ...age, born)).toEqual({
      status: 'active',
      remaining: 3,
    });
    expect(standing(A, { type: 'keep', path: B }, ...age, born).status).toBe(
      'kept',
    );
  });

  it('이동은 상태를 새 경로로 잇고 옛 경로에 남기지 않는다', () => {
    const snapshot = foldInsightEvents(
      log({ type: 'keep', path: A }, { type: 'moved', path: B, from: A }),
      TTL,
    );
    expect(standingOf(snapshot, B).status).toBe('kept');
    expect(standingOf(snapshot, A).status).toBe('active');
  });
});

/**
 * @file insightLifecycle.ts
 * @description 인사이트 수명의 사건 기록과 계산 결과 타입.
 */
import { z } from 'zod';

const eventBase = {
  /** 기록 시각(ISO 8601). 사람이 읽는 값이며 순서는 줄 순서가 정한다. */
  at: z.string(),
  /** vault 상대 경로 */
  path: z.string().min(1),
};

/** 기록 파일의 한 줄. 이 형태가 아닌 줄은 읽을 때 건너뛴다. */
export const InsightEventSchema = z.discriminatedUnion('type', [
  /** 인사이트가 태어났다 */
  z.object({ ...eventBase, type: z.literal('captured') }),
  /** 결정에 인용했다. `discarded` 가 비면 기여로 세지 않는다. */
  z.object({
    ...eventBase,
    type: z.literal('cite'),
    decision: z.string(),
    discarded: z.array(z.string()),
  }),
  /** 충돌에서 물려졌다 */
  z.object({ ...eventBase, type: z.literal('rejected') }),
  /** 사용자가 지키라고 했다 */
  z.object({ ...eventBase, type: z.literal('keep') }),
  /** 사용자가 보통의 수명으로 되돌렸다 */
  z.object({ ...eventBase, type: z.literal('restore') }),
  /** 문서의 경로나 레이어가 바뀌었다. 레이어만 바뀌면 `from` 과 `path` 가 같다. */
  z.object({
    ...eventBase,
    type: z.literal('moved'),
    from: z.string().min(1),
    /** 이 변경으로 수명 관리 대상이 되었다. 수명은 새로 시작하고 보호나 물림은 잇는다. */
    born: z.literal(true).optional(),
  }),
]);

export type InsightEvent = z.infer<typeof InsightEventSchema>;

type WithoutTimestamp<T> = T extends unknown ? Omit<T, 'at'> : never;

/** 추가할 사건. 시각은 기록하는 쪽이 붙인다. */
export type InsightEventBody = WithoutTimestamp<InsightEvent>;

/** 한 인사이트에 대해 기록에서 접어 낸 값 */
export interface InsightRecord {
  /** 수명이 마지막으로 초기화된 시계 */
  resetAt: number;
  /** 남은 수명과 무관하게 상태를 고정하는 사건 */
  hold: 'kept' | 'rejected' | null;
}

/** 기록 전체를 한 `ttl` 로 접은 결과 */
export interface InsightSnapshot {
  /** 접을 때 쓴 수명 */
  ttl: number;
  /** vault 전체에서 기여한 인용의 수 */
  clock: number;
  /** 기여하지 않은 것까지 포함한 인용의 수 */
  citations: number;
  /** 수명이 다해 잠들었다가 깨어난 횟수 */
  reawakened: number;
  /** 경로별 기록. 사건이 없는 인사이트는 담기지 않는다. */
  records: ReadonlyMap<string, InsightRecord>;
}

/** `dormant` 와 `rejected` 가 잠든 상태다 */
export type InsightStatus = 'active' | 'kept' | 'dormant' | 'rejected';

/** 지금 시계에서 본 한 인사이트의 상태 */
export interface InsightStanding {
  status: InsightStatus;
  /** 남은 수명. 0 이하면 수명이 다했다. */
  remaining: number;
}

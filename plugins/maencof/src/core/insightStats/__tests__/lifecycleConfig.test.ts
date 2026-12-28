/**
 * @file lifecycleConfig.test.ts
 * @description lifecycle 설정의 스키마와 수동 가드가 같은 값을 낸다.
 */
import { describe, expect, it } from 'vitest';

import {
  DEFAULT_INSIGHT_CONFIG,
  InsightConfigSchema,
} from '../../../types/insight.js';
import { normalizeInsightConfig } from '../../../types/insightGuard.js';

describe('lifecycle 설정', () => {
  it.each([
    [{}],
    [{ lifecycle: {} }],
    [{ lifecycle: { mode: 'shadow' } }],
    [{ lifecycle: { ttl: 50 } }],
    [{ lifecycle: { mode: 'active', ttl: 1 } }],
  ])('%j 을 스키마와 가드가 같게 읽는다', (raw) => {
    expect(normalizeInsightConfig(raw)).toEqual(InsightConfigSchema.parse(raw));
  });

  it('기본값은 꺼짐이고 수명은 200이다', () => {
    expect(InsightConfigSchema.parse({})).toEqual(DEFAULT_INSIGHT_CONFIG);
    expect(DEFAULT_INSIGHT_CONFIG.lifecycle).toEqual({ mode: 'off', ttl: 200 });
  });

  it.each([[null], ['text'], [[]], [7]])(
    '설정 전체가 객체가 아닌 %j 이면 기본 설정이다',
    (raw) => {
      expect(normalizeInsightConfig(raw)).toEqual(DEFAULT_INSIGHT_CONFIG);
    },
  );

  it.each([
    [{ mode: 'on', ttl: 0 }],
    [{ mode: 1, ttl: 1.5 }],
    [{ mode: null, ttl: '200' }],
    ['active'],
    [null],
    [['active']],
  ])('잘못된 값 %j 은 기본값으로 바꾼다', (lifecycle) => {
    expect(normalizeInsightConfig({ lifecycle }).lifecycle).toEqual({
      mode: 'off',
      ttl: 200,
    });
  });
});

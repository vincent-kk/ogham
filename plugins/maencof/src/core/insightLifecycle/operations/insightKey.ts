/**
 * @file insightKey.ts
 * @description 사건 기록과 그래프가 같은 문서를 같은 키로 부르게 한다.
 */
import { posix } from 'node:path';

/**
 * @param path - vault 상대 경로. 구분자와 유니코드 정규화 형태는 가리지 않는다.
 * @returns `/` 구분자와 NFC 로 통일한 경로. macOS 는 한글 파일명을 NFD 로 돌려줄 수 있다.
 */
export function insightKey(path: string): string {
  return posix.normalize(path.replaceAll('\\', '/')).normalize('NFC');
}

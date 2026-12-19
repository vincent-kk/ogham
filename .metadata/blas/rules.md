# blas — 규칙 (초안)

> 이 문서는 blas가 배포하는 규칙의 문구를 적는다. 규칙이 플러그인에서 차지하는 자리는 [blueprint.md](./blueprint.md)에 있고, 문구의 근거는 [research/](./research/)에 있다.

## 쓰는 원칙

- 본문은 영어로 쓰고, 특정 언어의 문법이나 낱말에 기대지 않는다. 다른 언어에 적용하는 일은 모델에 맡긴다.
- 규칙 줄 하나는 1,000자 미만이다.
- 레퍼런스가 있는 규칙은 레퍼런스만 적고 설명을 붙이지 않는다. 모델이 학습에서 충분히 본 레퍼런스만 쓴다.
- 레퍼런스는 그 자체가 지시문인 것을 고른다. 규칙이 이미 레퍼런스만큼 짧으면 규칙을 그대로 적는다.
- 하지 말 것보다 할 것을 적는다.

## 배포하는 꼴

규칙 줄은 플러그인 안에서는 줄마다 파일 하나로 두고, 배포할 때 고른 것만 `blas_writing-policy.md` 파일 하나로 합친다. 줄은 적용 범위별로 묶는다.

모든 줄을 켠 파일은 587자다.

```text
When writing or revising a document:
- Follow Grice's maxims.
- Omit needless words.
- Write terms in full.
- Put statements in positive form.
- Use definite, specific, concrete language.
When writing a document:
- Explain an operation as precondition, action, result.
- Argue from stated definitions and premises.
- Write for a reader who lacks your context.
When revising a document:
- Revise as a copyedit.
- Keep every claim as strong as the source states it: the same certainty, scope and frequency.
- Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

취향을 하나도 고르지 않은 파일은 312자다.

```text
When writing or revising a document:
- Follow Grice's maxims.
- Omit needless words.
When revising a document:
- Revise as a copyedit.
- Keep every claim as strong as the source states it: the same certainty, scope and frequency.
- Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

- 줄에 표시나 열쇠말을 붙이지 않는다. 무엇을 골랐는지는 설정 파일에 적어 둔다.
- 고른 내용을 바꾸면 파일을 통째로 다시 쓴다. 배포된 파일을 손으로 고친 것은 무시하고 덮어쓴다.
- 적용 범위 줄이 없으면 규칙이 output style처럼 모든 응답을 바꾼다.

## 규칙 줄

| 이름 | 갈래 | 적용 범위 | 문구 | 뜻 |
|---|---|---|---|---|
| `maxims` | 기본 | 쓸 때와 고칠 때 | `Follow Grice's maxims.` | 그라이스의 네 격률을 따른다. |
| `concision` | 기본 | 쓸 때와 고칠 때 | `Omit needless words.` | 불필요한 낱말을 뺀다. |
| `full-terms` | 취향 | 쓸 때와 고칠 때 | `Write terms in full.` | 줄임말을 쓰지 않는다. |
| `positive-form` | 취향 | 쓸 때와 고칠 때 | `Put statements in positive form.` | 부정문 대신 긍정문으로 쓴다. |
| `concrete-language` | 취향 | 쓸 때와 고칠 때 | `Use definite, specific, concrete language.` | 강조어 대신 구체적인 말과 수치를 쓴다. |
| `operation-contract` | 취향 | 쓸 때만 | `Explain an operation as precondition, action, result.` | 동작을 설명할 때 사전조건, 행위, 결과를 함께 밝힌다. |
| `stated-premises` | 취향 | 쓸 때만 | `Argue from stated definitions and premises.` | 논증은 정의와 전제를 밝힌 데서 시작한다. |
| `outside-reader` | 취향 | 쓸 때만 | `Write for a reader who lacks your context.` | 맥락을 모르는 독자를 향해 쓴다. |
| `level` | 퇴고 수준 | 고칠 때만 | `Revise as a copyedit.` | 퇴고 수준이다. 네 문구 가운데 하나가 들어간다. |
| `keep-claims` | 기본 | 고칠 때만 | `Keep every claim as strong as the source states it: the same certainty, scope and frequency.` | 주장의 세기를 원문 그대로 둔다. |
| `keep-facts` | 기본 | 고칠 때만 | `Keep numbers, names, dates, quotations, code and identifiers exactly as written.` | 숫자, 이름, 날짜, 인용, 코드, 식별자를 그대로 둔다. |

- 기본 네 줄은 고르지 않고 항상 들어간다.
- `maxims`는 대화의 협력 원칙으로 알려진 네 격률이다. 근거 있는 말만 하고, 필요한 만큼만 말하고, 관련 있는 것만 말하고, 모호하지 않게 순서 있게 말한다.
- `concision`, `positive-form`, `concrete-language`는 스트렁크의 글쓰기 책에 나오는 문장 그대로다.
- `keep-claims`와 `keep-facts`는 레퍼런스가 없어서 그대로 적었다. 조사에서 모델은 고쳐 쓸 때 확신의 정도를 자주 높였고, 지킬 항목을 짚은 짧은 목록으로 줄었다.
- 거리, 꾸밈, 밀도 같은 문체는 규칙으로 적지 않는다.

## 퇴고 수준

퇴고 수준 줄에는 네 문구 가운데 하나가 들어간다. 기본값은 교열이다. 사실을 더해도 되는지와 글이 길어져도 되는지는 이 수준이 정한다.

| 수준 | 우리말 | 문구 | 바꿔도 되는 것 |
|---|---|---|---|
| `proofread` | 교정 | `Revise as a proofread.` | 오탈자와 표기만 바꾼다. |
| `copyedit` | 교열 | `Revise as a copyedit.` | 낱말과 문장을 다듬고, 뜻과 사실과 구조와 길이는 그대로 둔다. |
| `line-edit` | 윤문 | `Revise as a line edit.` | 문장을 합치고 나누고 순서를 바꾸며, 뜻과 사실은 그대로 둔다. |
| `rewrite` | 고쳐 쓰기 | `Revise as a rewrite.` | 구조를 바꾸고 사실을 더할 수 있다. |

## 함께 고를 수 없는 것

부딪히는 두 줄은 함께 배포하지 않는다.

- 낱말을 바꾸는 취향 셋(`full-terms`, `positive-form`, `concrete-language`)은 고쳐 쓸 때에도 적용된다. 오탈자와 표기만 바꾸는 교정 수준과 부딪히므로, 교정을 고르면 이 셋을 고를 수 없다.
- 내용을 더하는 취향 셋(`operation-contract`, `stated-premises`, `outside-reader`)은 문서를 새로 쓸 때에만 적용된다. 퇴고 수준과 겹치는 상황이 없으므로 어느 수준에서나 고를 수 있다.

## 목적 스킬로 옮긴 것

아래는 글의 목적에 따라 옳고 그름이 갈리므로 규칙에 두지 않고, 목적 스킬을 만들 때 재료로 쓴다. 번호는 [research/rule-fragments.md](./research/rule-fragments.md)의 번호다.

| 재료 | 맞는 스킬 |
|---|---|
| F01 결론을 먼저 말한다 | `changelog`, `persuasion`, `specification` |
| F15 한 문장에 한 단계, 조건을 먼저 | `specification` |
| F19 요구 수준을 나타내는 말을 고정 | `specification` |
| F24 나란한 내용은 목록이나 표로 | `specification` |
| F26 문서 하나에 목적 하나 | `specification` |
| F11 주장, 근거, 근거가 받치는 이유, 한계 | `persuasion`, `logic` |
| F18 조건의 세기와 범위 | `persuasion`, `logic` |
| F12 추상적인 말 뒤에 예시 하나 | `persuasion`, `logic` |
| F21 문단 하나에 요점 하나 | `changelog`, `persuasion` |
| F23 문장 하나에 주장 하나 | `changelog`, `specification` |

## 실험에서 본 것

[research/experiment-1.md](./research/experiment-1.md)의 결과다. 조건마다 다섯 편을 한 번씩만 돌렸다.

- 레퍼런스만 적은 규칙은 풀어 쓴 규칙보다 못하지 않았다. 인공지능이 쓴 초안에서 줄의 93%를 그대로 뒀고, 길이 비율이 0.995에서 0.999 사이였다.
- 퇴고 수준의 이름은 두 번 가운데 한 번만 차이를 냈다.
- humanizer도 이 실험에서는 글을 늘리지 않았다. humanizer와의 비교는 더 하지 않는다.

## 남은 위험

- 모델이 "쓸 때"와 "고칠 때"를 가려 적용하는지 잰 적이 없다. 적용 범위 한 줄에 기대는 구분이다.
- 교정을 고르면 낱말을 바꾸는 취향 셋이 빠지며, 이때는 글을 새로 쓸 때에도 그 셋이 적용되지 않는다.
- 규칙 줄은 약한 수단이다. 조사에서 모델은 명시된 길이 제한도 37%에서 49%는 어겼다. blas는 길이와 고정 단위를 코드로 재지 않으므로, 지켜졌는지는 호스트가 보여 주는 차이로 사용자가 확인한다.
- 실험은 한 가지 모델로만 돌렸고, Codex에서는 돌리지 않았다.

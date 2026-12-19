# blas — 규칙 (초안)

> 이 문서는 blas가 배포하는 규칙의 문구를 적는다. 규칙이 플러그인에서 차지하는 자리는 [blueprint.md](./blueprint.md)에 있고, 문구의 근거는 [research/](./research/)에 있다.

## 쓰는 원칙

- 본문은 영어로 쓰고, 특정 언어의 문법이나 낱말에 기대지 않는다. 다른 언어에 적용하는 일은 모델에 맡긴다.
- 규칙 하나는 1,000자 미만이다.
- 레퍼런스가 있는 규칙은 레퍼런스만 적고 설명을 붙이지 않는다. 모델이 학습에서 충분히 본 레퍼런스만 쓴다.
- 레퍼런스는 그 자체가 지시문인 것을 고른다. 규칙이 이미 레퍼런스만큼 짧으면 규칙을 그대로 적는다.
- 하지 말 것보다 할 것을 적는다.
- 규칙마다 적용 범위 한 줄을 둔다. 범위가 없으면 output style처럼 모든 응답을 바꾼다.

## 기본 (89자)

고르지 않고 항상 배포한다.

```text
Applies when writing or revising a document.

Follow Grice's maxims.
Omit needless words.
```

| 줄 | 맡는 것 |
|---|---|
| `Follow Grice's maxims.` | 대화의 협력 원칙으로 알려진 네 격률이다. 근거 있는 말만 하고(질), 필요한 만큼만 말하고(양), 관련 있는 것만 말하고(관련성), 모호하지 않게 순서 있게 말한다(방식). |
| `Omit needless words.` | 스트렁크의 글쓰기 책에 나오는 문장이다. 첫 줄의 양과 방식에 겹치지만, 장황함을 직접 겨냥하는 지시문이라 따로 둔다. |

## 퇴고 수준 (수준마다 230자 안팎)

네 수준 가운데 하나를 고른다. 기본값은 교열이다. 사실을 더해도 되는지와 글이 길어져도 되는지는 이 수준이 정한다.

| 수준 | 우리말 | 첫 줄 | 바꿔도 되는 것 |
|---|---|---|---|
| `proofread` | 교정 | `Revise as a proofread.` | 오탈자와 표기만 바꾼다. |
| `copyedit` | 교열 | `Revise as a copyedit.` | 낱말과 문장을 다듬고, 뜻과 사실과 구조와 길이는 그대로 둔다. |
| `line-edit` | 윤문 | `Revise as a line edit.` | 문장을 합치고 나누고 순서를 바꾸며, 뜻과 사실은 그대로 둔다. |
| `rewrite` | 고쳐 쓰기 | `Revise as a rewrite.` | 구조를 바꾸고 사실을 더할 수 있다. |

교열 수준의 본문은 다음과 같다. 다른 수준은 첫 줄만 다르다.

```text
Applies when revising a document.

Revise as a copyedit.
Keep every claim as strong as the source states it: the same certainty, scope and frequency.
Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

- 첫 줄은 편집 실무의 용어다. 수준의 뜻을 풀어 쓰지 않는다.
- 나머지 두 줄은 레퍼런스가 없어서 그대로 적는다. 조사에서 모델은 고쳐 쓸 때 확신의 정도를 자주 높였고, 일반적인 정확성 지시로는 줄지 않았으며, 지킬 항목을 짚은 짧은 목록으로 줄었다.
- 둘째와 셋째 줄이 짚는 항목은 비교 도구가 검사하는 항목과 같다.

## 취향

setup에서 고른 것만 배포한다. 양쪽에서 고르는 축이 아니라, 적용 조건을 스스로 가진 짧은 습관이다.

| 식별자 | 문구 | 뜻 | 적용 범위 |
|---|---|---|---|
| `blas_full-terms` | `Write terms in full.` | 줄임말을 쓰지 않는다. | 쓸 때와 고칠 때 |
| `blas_operation-contract` | `Explain an operation as precondition, action, result.` | 동작을 설명할 때 사전조건, 행위, 결과를 함께 밝힌다. | 쓸 때만 |
| `blas_stated-premises` | `Argue from stated definitions and premises.` | 논증은 정의와 전제를 밝힌 데서 시작한다. | 쓸 때만 |
| `blas_positive-form` | `Put statements in positive form.` | 부정문 대신 긍정문으로 쓴다. | 쓸 때와 고칠 때 |
| `blas_concrete-language` | `Use definite, specific, concrete language.` | 강조어 대신 구체적인 말과 수치를 쓴다. | 쓸 때와 고칠 때 |
| `blas_outside-reader` | `Write for a reader who lacks your context.` | 맥락을 모르는 독자를 향해 쓴다. | 쓸 때만 |

적용 범위는 파일의 첫 줄로 적는다.

```text
Applies when writing or revising a document.
Applies when writing a document.
```

- `Put statements in positive form.`와 `Use definite, specific, concrete language.`는 스트렁크의 문장 그대로다.
- 나머지 넷은 규칙이 이미 짧아서 레퍼런스를 쓰지 않았다.
- 쓸 때만 적용하는 셋은 원문에 없는 내용을 요구할 수 있는 습관이다. 고쳐 쓸 때에는 적용하지 않으므로 퇴고 수준과 겹치지 않는다.
- 쓸 때와 고칠 때 적용하는 셋은 낱말을 바꾸는 습관이다. 오탈자와 표기만 바꾸는 교정 수준과 부딪히므로, 교정을 고르면 고를 수 없다.
- 거리, 꾸밈, 밀도 같은 문체는 규칙으로 적지 않는다. 목적 스킬이 정하는 범위 안에서 원문을 따른다.

## 목적 스킬로 옮긴 것

아래는 글의 목적에 따라 옳고 그름이 갈리므로 규칙에 두지 않고, 목적 스킬을 만들 때 재료로 쓴다. 번호는 [research/rule-fragments.md](./research/rule-fragments.md)의 번호다.

| 재료 | 맞는 목적 |
|---|---|
| F01 결론을 먼저 말한다 | 변경 설명, 설득, 명세 |
| F15 한 문장에 한 단계, 조건을 먼저 | 명세와 절차 |
| F19 요구 수준을 나타내는 말을 고정 | 명세와 절차 |
| F24 나란한 내용은 목록이나 표로 | 명세와 절차 |
| F26 문서 하나에 목적 하나 | 명세와 절차 |
| F11 주장, 근거, 근거가 받치는 이유, 한계 | 설득, 논리 전개 |
| F18 조건의 세기와 범위 | 설득, 논리 전개 |
| F12 추상적인 말 뒤에 예시 하나 | 설득, 논리 전개 |
| F21 문단 하나에 요점 하나 | 변경 설명, 설득 |
| F23 문장 하나에 주장 하나 | 변경 설명, 명세와 절차 |

## 남은 위험

- **이름만 적은 레퍼런스가 듣는지 잰 적이 없다.** 풀어 쓴 문구와 비교한 연구를 찾지 못했다.
- **모델이 퇴고 수준의 이름에 따라 개입 정도를 달리하는지 잰 적이 없다.**
- **교정을 고르면 낱말을 바꾸는 취향 셋이 꺼진다.** 이때는 글을 새로 쓸 때에도 그 셋이 적용되지 않는다.
- **모델이 "쓸 때"와 "고칠 때"를 가려 적용하는지 잰 적이 없다.** 적용 범위 한 줄에 기대는 구분이다.
- **이 문구가 한국어 글에 그대로 통하는지 실험하지 않았다.**
- **규칙 줄은 약한 수단이다.** 조사에서 모델은 명시된 길이 제한도 37%에서 49%는 어겼다. 길이와 고정 단위는 비교 도구로 재야 한다.

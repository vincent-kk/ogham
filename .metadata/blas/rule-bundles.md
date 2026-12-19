# blas — 조각 규칙 (초안)

> 이 문서는 조각 규칙의 초안이며, 확정된 설계가 아니다. 근거는 [research/raw/agy-meta-rules-and-taste.md](./research/raw/agy-meta-rules-and-taste.md)와 [research/rule-fragments.md](./research/rule-fragments.md)에 있다. 조각 규칙이 플러그인에서 차지하는 자리는 [blueprint.md](./blueprint.md)에 있다.

## 조각 규칙이 맡는 것

조각 규칙은 한 번 정해 두면 모든 글쓰기에 적용된다. 그래서 글의 종류와 무관한 것만 담는다.

- **필수**는 글쓰기라는 행위가 성립하는 조건이다. 어떤 글에서도 옳으며, 고르지 않고 항상 켠다.
- **취향**은 좋은 글쓴이들 사이에서도 갈리는 선택이다. 축마다 두 쪽이 있고, 글쓴이가 한쪽을 고르거나 고르지 않고 둔다.

글의 종류(편지와 수필, 변경 설명, 설득, 논리 전개, 명세 설명)에 따라 달라지는 것은 스킬이 맡는다.

## 쓰는 원칙

- 본문은 영어로 쓰고, 특정 언어의 문법이나 낱말에 기대지 않는다. 다른 언어에 적용하는 일은 모델에 맡긴다.
- 조각 하나는 1,000자 미만이다.
- 모델이 이미 아는 원리는 이름으로 부르되, 이름 뒤에 명시적인 지시 한 마디를 붙인다. 이름만 부르는 것이 풀어 쓴 지시만큼 듣는지 직접 잰 연구는 없고, 가까운 연구는 암시보다 명시가 잘 듣는다고 보고한다.
- 하지 말 것보다 할 것을 적는다.

## 필수 (739자)

앞의 여섯 줄은 소통의 보편 규범을 다룬 이론들이 겹치는 자리다. 일곱째 줄은 고쳐 쓰기에만 걸리는 조건이다.

```text
Truth (Grice's maxim of Quality): state only what is true or warranted, exactly as strongly as the evidence supports; mark inference and unknowns.
Relevance (Occam's razor): include what serves the reader's task and nothing that adds effort without meaning.
Grounding (curse of knowledge): start from what this reader already knows; tie each new idea to shared ground.
Clarity: phrase it plainly and unambiguously, in an order the reader can follow on first pass.
Fit (decorum): match form, tone and length to what the text is for and how it will be used.
Good faith: write to inform, not to perform; never mask a weak thought with fluent wording.
Revision: form carries meaning; keep the source's form and exact facts, and do not grow it.
```

| 줄 | 맡는 조건 | 받치는 이론 |
|---|---|---|
| Truth | 참이거나 근거가 있는 것만, 근거가 받치는 세기로 말한다. | 그라이스의 질의 격률, 하버마스의 진리 주장 |
| Relevance | 독자의 일에 쓰이는 것만 넣는다. | 그라이스의 양과 관련성의 격률, 관련성 이론 |
| Grounding | 독자가 이미 아는 데서 출발해, 새 생각을 공유된 바탕에 잇는다. | 지식의 저주, 공통 기반 이론, 독자 중심 산문 |
| Clarity | 처음 읽을 때 따라올 수 있는 순서로, 모호하지 않게 쓴다. | 고전 수사학의 명료함, 그라이스의 방식의 격률 |
| Fit | 글의 쓰임에 형식, 어조, 길이를 맞춘다. | 고전 수사학의 적절함, 쉬운 말 국제 표준 |
| Good faith | 꾸며 보이려 쓰지 않고 알리려 쓴다. | 윌리엄스의 산문 윤리, 하버마스의 진실성 주장 |
| Revision | 고쳐 쓸 때 원문의 형식과 사실을 지키고 늘리지 않는다. | 고쳐 쓰기의 왜곡과 길이 증가를 잰 연구 |

- "용어의 정의와 공유된 이해를 맞추는 데서 시작한다"는 처음의 예시는 Grounding 줄에 들어 있다. 이론에서는 취향이 아니라 보편 조건이다.
- Fit 줄은 스킬이 붙는 자리다. 글의 쓰임이 무엇인지는 스킬이 알려 준다.
- Revision 줄은 원문의 형식을 지키라는 뜻이므로, 한국어 개조식 문서도 언어별 규칙 없이 보존된다.
- 문법의 올바름은 언어마다 다르므로 넣지 않았다.

## 취향 (축 일곱 개, 쪽마다 최대 92자)

축마다 A와 B 가운데 하나를 고르거나, 고르지 않고 둔다. 고르지 않은 축은 스킬과 모델에 맡긴다.

### stance — 확신을 드러내는 방식

근거는 Hyland (2005)이다.

```text
A: Mark the limits of each claim and the alternatives you considered.
B: State what you conclude plainly; qualify only where the evidence is actually uncertain.
```

### arrangement — 전개 순서

근거는 Minto; Thomas and Turner이다.

```text
A: Lead with the conclusion, then give the support.
B: Build through the evidence so the conclusion arrives last.
```

### explicitness — 명시성

근거는 Hinds (1987); Hall (1976)이다.

```text
A: Spell out every link, term and step so the text stands alone; no abbreviations or shorthand.
B: Leave shared context implicit and let the reader infer it.
```

### distance — 글쓴이의 거리

근거는 Hyland (2005); Thomas and Turner이다.

```text
A: Write in a visible first person and address the reader directly.
B: Keep yourself out of the text so the argument reads impersonally.
```

### ornament — 꾸밈

근거는 Cicero; Thomas and Turner이다.

```text
A: Keep phrasing spare, with no figure of speech or cadence used for effect.
B: Use rhythm, metaphor and elevation where they move the reader.
```

### altitude — 추상 수준

근거는 Hayakawa (1949)이다.

```text
A: Ground each claim in a concrete instance or observable detail.
B: Argue through principles, categories and models.
```

### density — 밀도

근거는 Ure (1971); Halliday (1985)이다.

```text
A: Pack ideas tightly, without restatement.
B: Unfold ideas gradually, with restatement and room.
```

- "줄임말을 쓰지 않는다"와 "사전조건, 행위, 사후조건을 함께 밝힌다"는 처음의 예시는 explicitness 축의 A에 들어 있다.
- 한국어와 일본어의 글은 읽는 사람이 뜻을 채우는 쪽이라는 연구가 있다. 그래서 명시성은 보편 조건이 아니라 취향으로 둔다.
- 문장을 끝에서 닫는 구조를 고르는 축은 뺐다. 언어의 어순에 묶인다.

## 스킬로 옮긴 것

아래 조각은 글의 종류에 따라 옳고 그름이 갈리므로, 조각 규칙에서 빼고 스킬을 만들 때 재료로 쓴다. 번호는 [research/rule-fragments.md](./research/rule-fragments.md)의 번호다.

| 조각 | 맞는 스킬 |
|---|---|
| F14 사전조건, 행위, 사후조건 | 명세와 절차 |
| F15 한 문장에 한 단계, 조건을 먼저 | 명세와 절차 |
| F19 요구 수준을 나타내는 말을 고정 | 명세와 절차 |
| F24 나란한 내용은 목록이나 표로 | 명세와 절차 |
| F25 요구사항 고정 문형 | 명세와 절차 |
| F26 문서 하나에 목적 하나 | 명세와 절차 |
| F08 정의와 전제를 먼저 | 설득, 논리 전개 |
| F11 주장, 근거, 근거가 받치는 이유, 한계 | 설득, 논리 전개 |
| F18 조건의 세기와 범위 | 설득, 논리 전개 |
| F21 문단 하나에 요점 하나 | 변경 설명, 설득 |
| F23 문장 하나에 주장 하나 | 변경 설명, 명세와 절차 |

## 남은 위험

- **취향과 말투 문서가 같은 것을 맡는다.** 블루프린트의 말투 문서 가운데 목소리는 확신을 드러내는 정도와 독자를 대하는 태도를 맡고, 문장 흐름은 정보의 순서를 맡는다. 취향 축의 stance, distance, arrangement, density와 겹친다. 한 항목을 한 곳만 맡는다는 원칙에 어긋나므로, 어느 쪽이 맡을지 정해야 한다.
- **취향이 스킬의 형식과 부딪힐 수 있다.** 예를 들어 arrangement의 A는 편지에서 해롭다. 조사에서 모델은 우선순위 규칙을 믿을 만하게 따르지 않았다.
- **축 일곱 개가 서로 독립인지는 확인되지 않았다.** 조사 보고서의 추론이다.
- **이 문구가 한국어 글에 그대로 통하는지는 실험하지 않았다.** 다만 그라이스의 격률을 한국어를 포함한 네 언어로 시험한 연구가 있어, 필수 여섯 줄의 바탕 개념은 언어를 가리지 않는다.

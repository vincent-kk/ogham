# blas

> 아일랜드어 `blas`는 "맛"이고, 사는 곳이 말씨에 남긴 억양이기도 하다. "블라스"로 읽는다.

Claude Code와 Codex에서 문서를 목적에 맞게 쓰고 퇴고하는 플러그인이다. 글쓰기의 기본과 사용자가 고른 취향을 짧은 규칙 파일 하나로 배포하고, 글의 종류마다 스킬을 하나씩 둔다.

English documentation: [README.md](./README.md)

## 하는 일

blas는 퇴고 프롬프트 하나가 섞어 놓던 세 가지를 나눈다.

| 층 | 정하는 때 | 담는 것 | 두는 곳 |
| --- | --- | --- | --- |
| 기본 | 정하지 않는다. 항상 켜져 있다. | 어떤 글에도 통하는 것 | 규칙 파일 |
| 취향 | setup에서 한 번 정한다. | 사용자가 고른 습관 | 규칙 파일 |
| 목적 | 요청마다 고른다. | 한 종류의 글이 지키는 형식 | 스킬 |

규칙 파일은 에이전트가 문서를 쓰거나 고칠 때 적용된다. 모든 응답의 모양을 바꾸지 않는다. 그것은 output style이 하는 일이다.

blas는 사용자의 말투를 저장하거나 흉내 내지 않고, 정규식으로 문체 징후를 찾지 않으며, 인공지능이 쓴 글을 가려내는 탐지기를 피하는 것을 목표로 삼지 않는다.

## 설치

```
/plugin install blas
/blas:setup
```

`/blas:setup`은 로컬 설정 화면을 연다. 규칙 파일을 둘 곳, 퇴고할 때 바꿔도 되는 정도, 넣을 취향을 고른다. 화면이 만들어질 파일을 먼저 보여 주며, 저장하기 전에는 아무것도 쓰지 않는다.

## 규칙 파일

파일은 `blas_writing-policy.md` 하나이며, 고른 줄로 짠다. 취향을 모두 고르면 다음과 같다.

```markdown
# Writing Policy

## When writing or revising a document:

- Follow Grice's maxims.
- Omit needless words.
- Write terms in full.
- Put statements in positive form.
- Use definite, specific, concrete language.

## When writing a document:

- Explain an operation as precondition, action, result.
- Argue from stated definitions and premises.
- Write for a reader who lacks your context.

## When revising a document:

- Revise as a copyedit.
- Keep every claim as strong as the source states it: the same certainty, scope and frequency.
- Keep numbers, names, dates, quotations, code and identifiers exactly as written.
```

- **기본**은 항상 들어간다. 쓸 때와 고칠 때에는 그라이스의 격률과 간결함이, 고칠 때에는 주장과 사실을 지키는 두 줄이 적용된다.
- **퇴고 수준**은 교정, 교열, 윤문, 고쳐 쓰기 가운데 하나다. 기본값은 교열이다. 사실을 더해도 되는지와 글이 길어져도 되는지를 이 수준이 정한다.
- **취향**은 고를 수 있는 여섯 줄이다. 낱말을 바꾸는 세 줄은 교열 이상에서만 고를 수 있다. 교정은 오탈자와 표기만 바꾸기 때문이다.

파일은 기본으로 사용자 규칙에 놓여 모든 저장소에 적용된다. 한 저장소에만 둘 수도 있다. 다른 위치를 고르면 파일을 옮긴다. 플러그인이 지우지 못한 사본은 알려 주며, 직접 지워야 한다. 저장하면 파일 전체를 다시 쓰므로, 배포된 파일을 손으로 고친 내용은 덮어쓴다.

Claude Code에서는 `~/.claude/rules/blas_writing-policy.md`나 `<저장소>/.claude/rules/blas_writing-policy.md`이고, Codex에서는 `AGENTS.md`의 표시된 구역이다.

## 설계

- 레퍼런스는 규칙을 압축한다. 잘 알려진 출처가 말한 것이면 그 출처만 적고 설명을 붙이지 않는다.
- 한 항목은 한 층만 맡는다. 글의 종류에 따라 달라지는 것은 스킬에만 쓰고 규칙 파일에는 쓰지 않는다.
- 규칙과 스킬은 영어로 쓰며, 특정 언어의 문법이나 낱말을 가리키지 않는다. 다른 언어에 적용하는 일은 모델에 맡긴다.
- 파일 쓰기, 경로 찾기, 브라우저 열기는 ogham 공용 패키지로 한다. 그래서 Claude Code와 Codex, macOS와 Windows에서 같게 동작한다.

## 스킬

글의 종류로 스킬을 부른다. 에이전트가 스킬 설명을 보고 스스로 고를 수도 있다.

| 스킬 | 맡는 글 | 지키는 것 |
| --- | --- | --- |
| `/blas:essay` | 편지, 수필, 연설문 | 글쓴이의 목소리, 일화, 리듬 |
| `/blas:changelog` | 풀 리퀘스트 본문, 커밋 메시지, 릴리스 노트 | 요약 줄, 식별자, 수치를 지키고 원문보다 길게 쓰지 않는다. |
| `/blas:persuasion` | 제안서, 설계 근거, 의견문 | 주장, 근거, 근거가 주장을 받치는 이유, 한정, 반론 |
| `/blas:logic` | 증명, 유도, 원인 분석 | 단계의 순서, 정의, 이어 주는 말 |
| `/blas:specification` | 명세, 절차, 참조 문서 | 목록, 표, 번호 붙은 단계, 요구 수준을 나타내는 말 |
| `/blas:setup` | 퇴고 수준과 취향 고르기 | 해당 없다. |

## 라이선스

MIT. `skills/essay/patterns.md`의 패턴 목록은 [blader/humanizer](https://github.com/blader/humanizer)를 바탕으로 고쳐 썼으며, 그 라이선스는 [skills/essay/NOTICE.md](./skills/essay/NOTICE.md)에 실었다.

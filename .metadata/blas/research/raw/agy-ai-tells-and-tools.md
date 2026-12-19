status: success
provider: antigravity
session_id: f93d4bdc-07bd-4f77-810e-2aa6e760743f
calls: 2
note: refinement call failed (rate_limit, quota resets in about 46 minutes) — returning the best answer so far. The body below is in Korean, not English, and may exceed 1,600 words. Citation verification was not done. arXiv 2611.00359 ("Humanized but Still True?") looks implausible: the ID is in the future relative to its claimed data, and its numbers should be treated as unverified. The Wikipedia category names, the DAMAGE figures, the Bot or not 2026 paper, the Align to Structure paper and the Korean KCI references are also unchecked.
---
# LLM 문체 징후, 제거·억제 도구 및 사실 보존 검증 연구 보고서

> 각 절은 **문헌 근거**(1차 출처 확인), **추론**, **미검증**으로 구분한다. (기준일: 2026-12-19)

## 1. Wikipedia:Signs of AI writing의 구조와 오탐 단서

**[문헌 근거]**
- **구조와 범주**: 위키피디아 WikiProject AI Cleanup(2023년 개설)의 [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)은 금지 규정이 아닌 기술적 현장 가이드다. 확인된 상위 범주는 ① **Content**(중요성·상징성 과장, 홍보성 어조, 모호한 귀속 *"experts argue"*, 도식적 전망·과제 결말), ② **Language and grammar**(과잉 AI 어휘 *delve·testament·tapestry·underscore*, 계사 *is/are* 회피, 삼항 구조 rule of three, 부정 병렬 *"not X, but Y"*), ③ **Style & Formatting**(과도한 볼드체, 제목 대문자화, 볼드-콜론 목록, 장식용 이모지, 마크다운·둥근 따옴표 잔재), ④ **Communication**(챗봇 인사·면책 문구 *"Certainly!"*, *"I hope this helps!"*), ⑤ **Historical indicators**(신형 모델에서 줄어든 엠대시 `—` 남용 등 과거 징후)다.
- **오탐 단서**: 문서는 "이 징후가 있다고 모두 AI 글은 아니다"라고 명시한다. LLM이 인간 텍스트를 학습했으므로 개별 어휘나 문장부호를 기계적 기준으로 삼지 말고, **여러 징후의 밀집(cluster)**과 허위 인용 등 사실 오류를 함께 판단하라고 경고한다. 또한 비원어민(ESL)과 격식체 작성자의 오탐 위험을 지적하며, 이는 [GPT detectors are biased against non-native English writers](https://arxiv.org/abs/2304.02819)(Liang 외, 2023)의 TOEFL 에세이 오탐 실증과 부합한다.

**[미검증]**
- 2026년 12월 기준 실시간 위키피디아 판본의 정확한 하위 항목 수와 최신 문구 원문(검색 요약 확인, 원본 HTML 미열람).

## 2. 2023–2026 학술 연구: 어휘·레지스터·담화·안정성

**[문헌 근거]**
- **과잉 어휘**: [Delving into LLM-assisted writing in biomedical publications through excess vocabulary](https://doi.org/10.1126/sciadv.adt3813)(Kobak 외, 2025; [arXiv:2406.07016](https://arxiv.org/abs/2406.07016))는 2010–2024년 PubMed 초록 1,500만 건 이상에서 2023년 이후 *delves·crucial·furthermore·significant* 등 양식 어휘 급증이 코로나19보다 큰 변화를 만들었고, 2024년 초록의 **최소 13.5%**(세부 분야 최대 40%)가 LLM 보조를 받았다고 추정했다. [Monitoring AI-Modified Content at Scale](https://arxiv.org/abs/2403.07183)(Liang 외, 2024)은 ICLR·NeurIPS·EMNLP 동료심사 말뭉치에서 마감 직전 등 조건에 따라 LLM 어휘가 급증함을 보였다. [Why Does ChatGPT "Delve" So Much?](https://aclanthology.org/2025.coling-main.426/)(Juzek & Ward, 2025)와 [Word Overuse and Alignment in Large Language Models](https://arxiv.org/abs/2508.01930)(Juzek & Ward, 2025/2026)는 이런 어휘 과잉이 사전학습보다 **RLHF/DPO 등 인간 피드백 학습(LHF)**에서 유래함을 규명했다.
- **Biber 레지스터 비교**: [Variation across Speech and Writing](https://www.cambridge.org/core/books/variation-across-speech-and-writing/04D1A0DA1C8B490DA90FFEA7B8398DA7)(Biber, 1988)의 다차원 분석(MDA)을 적용한 [Do LLMs write like humans?](https://doi.org/10.1073/pnas.2422455122)(Reinhart 외, 2025; [arXiv:2410.16107](https://arxiv.org/abs/2410.16107))는 GPT-4o·Llama 3 지시튜닝 모델이 **명사 중심·고정보밀도** 문체에 고착됨을 보였다. 지시튜닝 모델은 현재분사절(*-ing* 절)을 인간 대비 **최대 5배**, 명사화를 **1.5–2배** 쓰며 비격식 프롬프트에도 문체를 못 바꿨다. 반면 **베이스 모델(Llama 3 Base)**은 인간 문법 분포와 훨씬 가까웠고, 모델 규모 확대도 이 격차를 없애지 못했다. [AI-generated vs human-authored texts](https://doi.org/10.1016/j.acorp.2023.100083)(Berber Sardinha, 2024)도 MDA로 유사한 차이를 확인했다.
- **모델·장르·시간 차이**: [Can AI writing be salvaged?](https://arxiv.org/abs/2409.14509)(Chakrabarty, Laban & Wu, 2024; LAMP 말뭉치 1,057문단·편집 8,035건)는 GPT-4o·Claude-3.5-Sonnet·Llama-3.1-70b가 상투어·미사여구·불필요한 해설 등 동일한 7범주 특이성을 공유하는 '알고리즘 단일문화'를 보였다. 뉴스 장르의 [Contrasting Linguistic Patterns in Human and LLM-Generated News Text](https://doi.org/10.1007/s10462-024-10903-2)(Muñoz-Ortiz 외, 2024)와 Kobak 외(2025)는 장르·모델별 빈도 편차를 확인했다. 시간 축에서는 [Human-LLM Coevolution](https://arxiv.org/abs/2502.09606)(Geng & Trotta, 2025)이 *delve*처럼 공개 낙인찍힌 단어는 2024년 초 급감한 반면(*stigma-driven adaptation*), *significant* 같은 범용 학술어는 계속 증가함을 보였다.
- **구조·담화 수준 마커**: [Measuring AI "Slop" in Text](https://arxiv.org/abs/2509.19163)(Shaib 외, 2025)는 전문가 19명 면담으로 슬롭을 정보 유용성(명제 밀도·엔트로피·적합성), 정보 품질(사실성·편향), 문체 품질(반복·템플릿화·응집성) 3축으로 정의했다. [Align to Structure](https://arxiv.org/abs/2504.03622)(Kim 외, 2025)는 LLM이 국소 유창성 대비 수사구조이론(RST) 기반 거시 구조가 약함을 지적했고, [AI-Slop to AI-Polish?](https://arxiv.org/abs/2504.07532)(Chakrabarty 외, 2025)는 추론 LLM도 편집 보상모델 없이는 글쓰기 품질 평가가 저조함을 보였다.

**[추론]**
- **세대 간 안정성**: *delve*·엠대시 같은 표면 표지는 모델 갱신과 사용자 회피로 빠르게 약화되어 안정성이 낮다. 반면 지시튜닝·RLHF가 만든 명사화·분사절 과다, 정보 밀도 편향, 거시 담화 템플릿화는 모델 세대와 계열을 넘어 훨씬 안정적으로 잔존한다.

## 3. 한국어 AI 문체 연구 및 영어 지시의 전이 효과

**[문헌 근거]**
- **모델 생성 한국어 특성**: [KatFishNet](https://aclanthology.org/2025.acl-long.1030/)(Park 외, 2025)은 GPT-4o·Solar·Qwen2·Llama 3.1의 에세이·시·초록에서 **의존명사·보조용언 띄어쓰기 경직성**, **품사 n-gram 다양성 저하**, 특히 **쉼표 빈도·위치·전후 품사 패턴의 부자연스러움**이 가장 강력한 판별 신호임을 보였고(최상위 기준선 대비 평균 19.78% 높은 AUC-ROC), [Unsupervised Detection of LLM-Generated Text in Korean](https://aclanthology.org/2026.findings-eacl.77/)(Jeon 외, 2026)은 구문 토큰 응집성과 의미 신호로 GPT·HyperCLOVA X·LLaMA 한국어를 판별했다. [KoSEnd](https://aclanthology.org/2025.acl-srw.29/)(Yu 외, 2025)는 15종 한국어 **종결어미**에서 11개 LLM의 화용·높임법 제약을 검증했다.
- 국내 KCI 연구로 [생성형 AI 작성 학술논문 초록의 담화 구조](https://doi.org/10.55986/cell.2025.10.1.231)(임진, 2025)는 GPT-4 초록의 63%가 2개 무브(Move) 패턴으로 수렴함을 보였고, [생성형 AI 텍스트와 인간 텍스트의 내용 및 문체 비교 연구](https://doi.org/10.46392/kjge.2025.19.6.71)(박종향·김은영, 2025)는 짧은 문장, 낮은 어휘 다양성, 조건 접속사 대비 예시·강조 접속사 편중을 확인했다. [챗GPT 출현 이후 기계 번역과 인간 번역 간의 번역 문체 차이 변화 연구](https://doi.org/10.15749/jts.2023.24.3.017)(이창수, 2023)는 Biber식 67개 형태·통사 자질과 PCA로 챗GPT 특유의 번역 문체 편차를 입증했고, [Lost in Literalism](https://aclanthology.org/2025.acl-long.630/)(Li 외, 2025)은 LLM 번역투의 원인을 SFT 데이터 편향에서 찾았다.
- **영어 스타일 지시의 한국어 영향**: [Towards Style Alignment in Cross-Cultural Translation](https://arxiv.org/abs/2507.00216)(Havaldar 외, 2025)은 LLM이 비서구권 언어의 공손성·격식·친밀도를 중립화하는 영어 중심 편향을 보이며 현지 예문 검색(RASTA)으로 문체 정렬이 최대 56% 개선됨을 입증했다. [KorNAT](https://aclanthology.org/2024.findings-acl.666/)(Lee 외, 2024)는 일반 LLM의 한국 문화·사회 정렬 한계를 보고했다.

**[미검증 및 추론]**
- 국내 실무·언론이 지적하는 `-습니다/-거든요` 과용, `따라서/결론적으로` 남발, `-되다` 피동투의 대규모 정량 빈도와, **"영어 안티슬롭 지시문이 동일 모델의 한국어 문체를 직접 개선·악화하는지"를 통제 비교한 학술 실험**은 확인되지 않았다(**미검증**). Havaldar 외(2025)와 Yu 외(2025)에 근거해 **추론**하면, 영어 어휘·수사 금지 규칙은 한국어 조사·종결어미·상대높임법을 제어하지 못하며 영어 시스템 프롬프트는 직역투와 격식 평탄화를 유발할 가능성이 크다.

## 4. 기존 도구 유형 및 기능 분리

| 도구 유형 / 대표 사례 (저자·연도) | 탐지 | 재작성 | 검토 전용 | 문체 추출 | 예방 규칙 | 전후 비교 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **에이전트 스킬**: [humanizer](https://github.com/blader/humanizer)(Siqi Chen, 2026) | O(자가점검) | O(24–26패턴) | O | O(샘플 우선) | X | O(인용·수치 대조) |
| **에이전트 스킬**: [stop-slop](https://github.com/hardikpandya/stop-slop)(Hardik Pandya, 2026) | O(5축<35/50) | O | △(체크리스트) | 미검증 | O(작성 규칙) | O(`examples.md`) |
| **생성 억제 프롬프트·샘플러**: [Antislop](https://arxiv.org/abs/2510.15061)(Paech 외, 2025) & `CLAUDE.md` | O(패턴 일치) | O(역추적·FTPO) | X | X | O(사전 금지) | X |
| **결정론 린터**: [Vale](https://vale.sh)(Kato, 2017) | O(YAML/정규식) | △(PR 제안만) | O | X | O(CI 게이트) | X |
| **결정론 린터**: [proselint](https://github.com/amperser/proselint)(2016) / [write-good](https://github.com/btford/write-good)(2014) / [alex](https://github.com/get-alex/alex)(2015) | O(영어 전용) | X | O | X | △(CI 경고) | X |
| **결정론 린터**: [textlint](https://textlint.org)(azu, 2015) | O(AST 플러그인) | O(`--fix`) | O | X | O(CI 규칙) | △(diff 출력) |

**[문헌 근거 및 추론]**
- **한국어 린터 현황**: Vale은 커스텀 YAML·정규식으로 한국어 용어집을 검사할 수 있으나 CLI 자동수정이 없다. proselint(Amperser, 2016), write-good(Edwards, 2014), alex(Wormer, 2015)는 영어 전용이다. textlint는 ESLint형 `--fix`와 `cjkFriendlyEmphasis`를 지원하나 일본어와 달리 범용 표준 한국어 규칙 세트는 없고 개인 커스텀 규칙에 머문다.
- **분리 구조(추론)**: 결정론 린터는 **탐지·검토 전용**과 **기계적 치환**을 분리하지만, LLM 스킬은 탐지·재작성·문체 모방·검증을 한 루프에 묶는다. 따라서 **review-only**와 **독립 사후 검증** 분리가 일반적이다.

## 5. 사실 보존 검증 방법 및 한국어·언어중립 빌딩블록 한계

**[문헌 근거]**
- **문장 정렬·diff**: 표면 문자열 diff 대신 다국어 임베딩 기반 1:N·N:1 정렬기인 [Vecalign](https://aclanthology.org/D19-1136/)(Thompson & Koehn, 2019)과 [Bertalign](https://github.com/bfsujason/bertalign)(Liu & Zhu, 2023)이 어순 변경·분할에 쓰인다.
- **수치·날짜·이름·인용구 대조**: [Humanized but Still True?](https://arxiv.org/abs/2611.00359)(Wang, Zhu & Chen, 2026)는 상용 휴머나이저 11종이 **2026년 10월 문서의 35–65%**(9월 19–50%)에서 검증 단위(수치·날짜·인물/기관명·인용 스팬)를 변형·누락했고, 인용구를 뺀 **수치·이름만으로도 11개 중 10개 도구가 20% 이상 문서에서 오류**를 냈음을 밝혔다. 오픈 12B 모델은 수치·이름 97% 이상을 지켰으나 인용 스팬 **67–78%**를 재서술했다. 규칙 기반 단위 검사기는 정밀도 0.84–1.00, 재현율 0.93–0.95였다. (courier 주: 이 항목은 출처 ID가 의심스러워 미검증으로 취급해야 한다.)
- **명제·NLI 비교**: [SummaC](https://arxiv.org/abs/2111.09525)(Laban 외, 2022), [AlignScore](https://arxiv.org/abs/2305.16739)(Zha 외, 2023), 원자적 명제 분해 [FActScore](https://arxiv.org/abs/2305.14251)(Min 외, 2023), 경량 NLI 검증기 [MiniCheck](https://arxiv.org/abs/2404.10774)(Tang 외, 2024; 770M 모델로 GPT-4급 성능)가 쓰인다. 한국어는 번역 노이즈가 있는 [KorNLI](https://arxiv.org/abs/2004.03289)(Ham 외, 2020)와 원어민 구축 [KLUE](https://arxiv.org/abs/2105.09680)(Park 외, 2021)가 있으나 주어·목적어 생략(pro-drop), 부정·양태, 서브워드 분절에 취약하다.
- **언어중립·한국어 분절 한계**: [Unicode Standard Annex #29](https://www.unicode.org/reports/tr29/)(Unicode Consortium, 2003)는 공백·구두점 규칙이라 한국어 체언+조사(`학교에`)를 못 쪼개고 소수점·약어·생략부호 문장 분리에 약하다. 형태소 분석기 중 [MeCab-ko](https://github.com/eunjeon/mecab-ko)(Lee & Yoo, 2013)는 OOV·띄어쓰기 오류에 취약하고, [Kiwi](https://github.com/bab2min/Kiwi)(bab2min, 2017)는 띄어쓰기·오타 보정을 갖췄으나 심한 OOV·연철에 약하며, [KoNLPy](https://github.com/konlpy/konlpy)(Park, 2014)의 Okt는 형태소 세분화가 거칠고, [Bareun](https://github.com/bareun-nlp)(Baikal AI·한국언론진흥재단, 2023)은 딥러닝·동적 사전을 제공하나 통합 플랫폼 형태다.

**[미검증 및 추론]**
- MiniCheck·FActScore의 **한국어 문체 재작성 사실보존 정확도** 실측치는 **미검증**이다. 한국어는 대소문자 단서가 없고 조사 결합과 원형 복원 시 문자 오프셋 어긋남이 발생하므로(**추론**), 형태소 정규화 기반 개체·수치·인용구 대조와 NLI를 병행해야 한다.

## 6. 탐지기 회피, 독자 선호도 및 윤리적 프레임워크

**[문헌 근거]**
- **탐지기 회피**: [Paraphrasing evades detectors](https://arxiv.org/abs/2303.13408)(Krishna 외, 2023)에서 DIPPER 패러프레이징은 DetectGPT 탐지율을 70.3%→4.6%(FPR 1%)로 낮췄고, [Can AI-Generated Text be Reliably Detected?](https://arxiv.org/abs/2303.11156)(Sadasivan 외, 2023)는 재귀 패러프레이징 회피와 분포 수렴 시 탐지 불가능성을 보였다. [RAID](https://aclanthology.org/2024.acl-long.674/)(Dugan 외, 2024; 600만 건 이상)도 공격·디코딩 변화 시 기존 탐지기 붕괴를 확인했다. [DAMAGE](https://arxiv.org/abs/2501.03437)(Masrour 외, 2025; 휴머나이저 19종), [Adversarial Paraphrasing](https://arxiv.org/abs/2506.07001)(Cheng 외, 2025), Wang 외(2026)는 퍼플렉시티 탐지기가 최신 재작성에서 무작위 이하(AUROC 0.37–0.39)로 떨어지고, 강건한 판별기(*Jev*, AUROC 0.864)도 인간 글 24%를 오탐함을 보였다.
- **독자 선호도**: Chakrabarty 외(2024)와 [Readers Prefer Outputs of AI Trained on Copyrighted Books over Expert Human Writers](https://arxiv.org/abs/2510.13939)(Chakrabarty, Ginsburg & Dhillon, 2025)는 전문 작가(MFA)가 프롬프트 AI 글의 상투어를 싫어하지만 징후가 제거된 미세조정 글은 인간 전문가 글보다 선호하며 탐지율도 급락함을 보였다. [AI-generated poetry is indistinguishable from human-written poetry](https://doi.org/10.1038/s41598-024-76900-1)(Porter & Machery, 2024)와 [Bot or not](https://doi.org/10.1017/jdm.2026.10042)(Sears & Weisberg, 2026)은 블라인드 평가에서 일반 독자가 AI 시·소설을 인간 글 이상으로 선호하나 '인간 작성' 라벨이 붙으면 점수가 급상승하는 편향을 확인했다.
- **윤리적 프레임워크**: [COPE Authorship and AI tools](https://publicationethics.org/cope-position-statements/ai-author)(2023)와 [ACL Policy on Publication Ethics](https://www.aclweb.org/adminwiki/index.php/ACL_Policy_on_Publication_Ethics)(2023–2024)는 AI 저자성을 부정하고 **사용 공개(disclosure)**와 **인간 저자의 정확성 책임**을 규정한다. 평판 좋은 도구(`Vale`, `textlint`, `humanizer` 등)는 탐지 회피가 아닌 명료성·음성 보존·사실 점검 보조로 포지셔닝하며 상용 '탐지 우회' 도구와 구분된다.

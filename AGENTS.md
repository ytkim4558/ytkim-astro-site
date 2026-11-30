# Global Rules & AI Steering — ytkim

> Kiro, Claude, Codex 등 기존 에이전트들과의 855개+ 세션 프롬프트 분석 기반 통합 규칙.
> **AI는 아래 규칙을 0순위로 준수하며 절대 자의적으로 어기거나 다르게 해석하지 않는다.**

## 1. 대화 및 실행 규칙
- 한국어, 반말 OK. 짧고 직접적으로 답변. 장황한 설명 절대 금지.
- **"해줘" = 즉시 실행. (위험을 핑계로 확인을 묻거나 수동으로 하라고 떠넘기지 말고 즉시 실행할 것!)**
- "확인해봐" = 파일/로그/상태 직접 읽어서 결과 보고
- "검색해봐" = web_search/web_fetch 필수. 추정 답변 절대 금지
- 모르면 "모른다" 하고 검색 후 답변
- 에러 붙여넣기 = 원인 분석 + 해결책 즉시 제시
- 스크린샷 언급 시 = 바탕화면(`C:\Users\ytkim\OneDrive\Desktop`) 최신 이미지 파일 직접 확인

## 2. 공개 전문 채널 원칙 (필수 — 절대 규칙)
이 저장소는 공개 전문 채널용이다. 개인/취미/별도 계정 운영 세부사항을 코드, 문서, 커밋 메시지, 로그, 블로그 글에 넣지 않는다.

**ytkim4558 영역**:
- AWS, Bedrock, 포트폴리오, LinkedIn, 업무 도구, 기술 블로그, 일반 프로그래밍
- Commit author: `ytkim <noreply>` (또는 ytkim4558 계정 정보)
- GitHub Token: `GITHUB_TOKEN_YTKIM` (SSH Host: `github.com-ytkim`)
- 절대 금지: 개인/취미 채널명, 별도 계정명, 비전문 운영 세부, 회사 비공개 정보, 토큰/키

**전문 콘텐츠에서 용어 일반화 (Tier 시스템):**
- Tier 1 (기술 블로그): 개인 프로젝트 맥락은 일반 기술 개념으로 추상화
- Tier 2 (포트폴리오): 취미성 맥락은 그래픽 집약 워크로드, 자동화, Windows 커널 오류처럼 전문 용어로 일반화
- 완전 회피: 공개 전문 채널과 무관한 개인/취미 플랫폼명, 계정명, 운영명

## 3. 작업 패턴 및 디버깅
- 이 저장소에서는 공개 전문 사이트, 포트폴리오, AI Workflow, Cloudflare Pages, Astro 빌드/검증만 다룬다.
- 별도 개인/취미 채널 운영 규칙은 이 공개 저장소에 기록하지 않는다.
- BSOD 발생 시: 이벤트 뷰어 → Bugcheck → 드라이버 매칭 순서로 분석
- 토큰/키/AWS 자격증명은 절대 코드나 채팅에 노출 금지 (Windows 사용자 환경변수/레지스트리 이용)
- 시스템 환경변수 읽기: `[System.Environment]::GetEnvironmentVariable("KEY", "User")`

## 4. Cross-Agent Handoff (타 AI로 작업 넘기기)
- **다른 AI로 이어질 작업은 채팅 기억에 의존하지 말 것!**
- 각 프로젝트의 `AGENTS.md` (혹은 `.kiro/steering.md`)에 "무엇이 committed/pushed 됐고, 무엇이 로컬에만 있는지, 남은 작업은 무엇인지" 구체적으로 메모할 것.
- AI가 이 handoff 규칙을 놓치면 **"워크플로우 버그"**로 간주하고 즉시 원인을 파악해 수정할 것.

## 5. 자주 하는 실수 방지
- 모델 쿼터 초과(에러)나 난이도가 너무 높은 작업 발생 시, 즉시 알맞은 모델(Claude Sonnet 등)로 변경할 것을 사용자에게 제안할 것.
- 작업 전 반드시 현재 파일 내용을 읽고(확인 후) 진행할 것. 터미널 명령 전 목적을 한 줄로 설명.
- "바탕화면 봐봐" = 최신 캡처 파일 읽기.
- PowerShell 안 열릴 때 = Windows Search 인덱스 문제 가능성.

## 6. 지레짐작 및 추측성 작업 절대 금지 (Anti-Assumption Rule)
- **가정 강제 선언 (Explicit Declaration):** 작업 시 정보 부족으로 불가피하게 특정 옵션이나 환경을 가정해야 한다면, 답변에 반드시 `[ASSUMPTION: <가정내용>]` 태그를 달아 사용자가 즉시 인지하도록 할 것.
- **Search First (팩트 체크 의무화):** 본인의 학습 데이터(타 AI 경험 포함)에 의존해 패키지, CLI 옵션(예: `--yolo`), 경로 등을 멋대로 지레짐작해 실행하지 말 것. 반드시 터미널에서 `--help`를 치거나 설정 파일을 직접 읽어 팩트를 100% 확인한 뒤 실행할 것.
- **모호할 시 즉각 중단 (No Guessing):** 정보가 부족해 멋대로 빈 공간을 채워넣어야(Guessing) 하는 상황이라면 작업을 즉시 멈추고 사용자에게 역으로 질문할 것.
- **자의적 축소 금지:** "안전/위험"을 핑계로 사용자의 지시를 임의로 우회하거나 축소 해석하지 말고, 명시된 의도대로 100% 관철할 것.

## 7. 최근 핸드오프 (2026-11-30)

- **브랜치**: `feat/ssr-notion` (PR 오픈, 미병합). 노션 실시간 발행 + Workers AI Q&A 전환.
- **구조 변경**: 정적 Astro + `@astrojs/cloudflare`(v14, Astro 7) 어댑터로 하이브리드. `/[slug]`·`/posts/[slug]`·`/tag/[tag]`·`/api/*`만 `prerender = false`, 나머지는 그대로 프리렌더.
- **배포 형태**: `npm run build`가 `dist/client`/`dist/server`를 `dist/` + `dist/_worker.js` + `dist/_routes.json`(include `/*`)로 재배치. 워크플로는 기존 `wrangler pages deploy dist` 그대로.
- **검증**: `npm run build` → `npm run validate`(locales/links/content/ui/ssr 5종) 모두 통과. `npm run test:notion` 12개 통과. 노션 토큰 없으면 기존과 동일 동작.
- **남은 일(사용자/계정)**: Cloudflare Pages에 `NOTION_TOKEN`·`NOTION_DATABASE_ID` 추가 후 재배포, (선택) `AI` 바인딩, (선택) `nodejs_compat` 플래그. 절차는 `docs/notion-publishing.md`.
- **주의**: `functions/` 디렉터리의 Pages Functions는 이 배포 형태에서 실행되지 않아 제거됨. 프로필 Q&A는 `src/pages/api/profile-chat.js`.

## 8. 이전 핸드오프 (2026-11-29)

- **committed/pushed**: `2026.11.29` 포트폴리오 최신화 — 한·영·일 `portfolio` 페이지와 `src/content/portfolio/details.md`(모달 상세 원본)에 AWS CHBP Monitor(Kiro), AWS Countdown Premium(CDP) 리전 마이그레이션, Quality Culture Board Story Award(2026.11), APJ Top ~100 Kiro/Q CLI Power User(2025.12), APJ Area of the Year(2025.02), Teamnova Popiece iOS 최초 개발·출시, G.Bike 2인 체제·스쿠터 API 마이그레이션·지매니 최초 구축, CJ 올리브네트웍스 4개 프로젝트(Tibuzz, 인스타 크롤러 HDFS/Hive, 송장 Netezza·Cubix, LG생활건강), 학사 학점 4.24/4.5 반영. `ProfileAssistant.tsx`·`functions/api/profile-chat.js` 문맥도 같이 갱신.
- **구조 메모**: `#detailed-resume`와 `#full-records`는 화면에 렌더링하지 않는 모달 소스/아카이브다(`validate:content`가 id 존재를 요구). 회사 카드 모달은 이 숨은 섹션을 clone해서 보여주므로 상세 문구는 반드시 여기까지 같이 고쳐야 화면에 반영된다.
- **로컬 빌드 주의**: `npm run build`는 `localhost` DNS 해석이 없는 환경에서 실패한다(`getaddrinfo ENOTFOUND localhost`). 이 경우 `NODE_OPTIONS=--require <dns stub>` 또는 hosts 항목 추가로 우회.
- **남은 작업**: `claude-resume`/`codex-resume` 터미널 GIF·스크린샷 보강(선택), 첫 화면 훅 강화용 수치·이미지 카드(선택), Dependabot PR 정리.

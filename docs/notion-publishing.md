# Notion 실시간 발행

노션 데이터베이스에 글을 쓰고 **Status만 `발행 대기`로 바꾸면**, git 커밋이나 재빌드 없이 다음 요청부터 사이트에 나타납니다.
환경변수(`NOTION_TOKEN`, `NOTION_DATABASE_ID`)가 없으면 사이트는 지금과 똑같이 마크다운 글만 보여줍니다.

- 글 상세: `/{slug}/`, `/posts/{slug}/` → 요청 시점에 노션 조회
- 태그 목록: `/tag/{tag}/` → 마크다운 글 + 노션 글 합쳐서 표시
- 홈·태그 페이지: 정적으로 미리 만들어 두고, `/api/notes`로 노션 글만 덧붙임(JS)
- `/en/...`, `/ja/...`: 마크다운 글만 (노션 글은 한국어 전용)

## 1. 노션 데이터베이스 스키마

데이터베이스(인라인/전체 페이지 무관)에 아래 속성을 만듭니다. **속성 이름은 기본값이며, 다르게 쓰려면 환경변수로 바꿀 수 있습니다** (아래 표).

| 속성 | 타입 | 필수 | 사이트에서의 의미 |
| --- | --- | --- | --- |
| `Name` | Title | ✅ | 글 제목 |
| `Status` | Select 또는 Status | ✅ | `초안` / `발행 대기` / `발행됨`. **`발행 대기`와 `발행됨`만 발행** |
| `Tags` | Multi-select | | 사이트 태그. `AI Workflow` → `/tag/ai-workflow/` 처럼 소문자·공백→하이픈으로 변환 |
| `Date` | Date | | 발행일(없으면 마지막 수정 시각) |
| `Description` | Text (rich text) | | 목록·헤더에 보이는 요약 |
| `Slug` | Text (rich text) | | URL. 없으면 제목에서 생성(한글 제목도 그대로 URL이 됨) |

Select(또는 Status) 옵션 이름은 정확히 `초안`, `발행 대기`, `발행됨`으로 만드세요. 상태 비교는 앞뒤 공백과 대소문자를 무시합니다.

속성 타입이 Select가 아니거나 `Date` 속성이 없어 노션이 쿼리를 400으로 거절하면, 정렬→필터 순서로 자동으로 단순한 쿼리로 재시도합니다. 발행 여부는 어차피 서버에서 다시 판정하므로 결과는 같습니다.

### Slug 규칙

- `Slug`가 있으면 소문자·공백→하이픈·문자/숫자만 남깁니다. (`/about/`, `api`, `tag`, `posts` 같은 예약어는 무시)
- 없으면 제목을 같은 규칙으로 변환합니다. 예: `노션에서 바로 발행한 글` → `/노션에서-바로-발행한-글/`
- 제목에 쓸 글자가 없으면 `note-<페이지id 앞 8자>`가 됩니다.
- 한 번 발행한 글의 Slug는 바꾸지 마세요. URL이 바뀝니다.

## 2. 노션 토큰 만들고 DB 공유하기

1. https://www.notion.so/my-integrations → **New integration** → 이름(예: `ytkim-site`) → 워크스페이스 선택 → **Internal** → 생성.
2. **Capabilities**: `Read content`만 있으면 됩니다. (`Update content`/`Insert content` 불필요)
3. 생성된 **Internal Integration Secret**을 복사합니다. (`ntn_...` 또는 `secret_...`)
4. 노션에서 글 데이터베이스 페이지를 열고 우측 상단 `···` → **Connections** → 방금 만든 integration 추가.
5. 데이터베이스 URL에서 ID를 복사합니다: `https://www.notion.so/<workspace>/<DATABASE_ID>?v=...` — `?v=` 앞의 32자리(하이픈 포함/미포함 모두 허용).

## 3. Cloudflare Pages 환경변수

Cloudflare Dashboard → **Workers & Pages → ytkim4558 → Settings → Variables and Secrets**(또는 `Environment variables`)에서 **Production**(필요하면 Preview도)에 추가:

| 변수 | 종류 | 필수 | 설명 |
| --- | --- | --- | --- |
| `NOTION_TOKEN` | Secret(Encrypt) | ✅ | 위에서 복사한 integration secret |
| `NOTION_DATABASE_ID` | Plaintext | ✅ | 32자리 DB ID |
| `NOTION_CACHE_TTL_SECONDS` | Plaintext | | 엣지 캐시 유지 시간(기본 60초) |
| `NOTION_PUBLISHED_STATUSES` | Plaintext | | 발행 상태 목록, 쉼표 구분(기본 `발행 대기,발행됨`) |
| `NOTION_PROPERTY_TITLE` | Plaintext | | 기본 `Name` |
| `NOTION_PROPERTY_STATUS` | Plaintext | | 기본 `Status` |
| `NOTION_PROPERTY_TAGS` | Plaintext | | 기본 `Tags` |
| `NOTION_PROPERTY_DATE` | Plaintext | | 기본 `Date` |
| `NOTION_PROPERTY_DESCRIPTION` | Plaintext | | 기본 `Description` |
| `NOTION_PROPERTY_SLUG` | Plaintext | | 기본 `Slug` |
| `NOTION_API_VERSION` | Plaintext | | 기본 `2022-06-28` |
| `NOTION_API_BASE_URL` | Plaintext | | 로컬 픽스처 테스트 전용(운영에서는 비워 둠) |

환경변수를 추가한 뒤에는 **Redeploy**(또는 아무 커밋 push)가 한 번 필요합니다. 그 다음부터는 노션만 고치면 됩니다.

> 배포 산출물은 `dist/_worker.js`(단일 번들) + `dist/_routes.json` 구조의 **Pages advanced mode**입니다. 서버 코드가 `/_worker.js/...` 경로로 공개되지 않도록 워커를 한 파일로 번들합니다. 워크플로(`.github/workflows/cloudflare-pages.yml`)는 그대로 `wrangler pages deploy dist`를 씁니다.

## 4. 동작 방식

```
요청 /{slug}/ 또는 /tag/{tag}/
  → 마크다운 컬렉션에 같은 slug가 있으면 그대로 렌더 (항상 우선)
  → 없으면 Notion DB 조회 (Status ∈ 발행 대기/발행됨)
  → 본문 블록을 HTML로 렌더 (하위 블록 최대 3단계)
  → 노션 오류/타임아웃이면 마크다운 결과만으로 응답
```

- **캐시**: DB 목록(60초)와 글 본문 HTML(60초)을 Cache API(`caches.default`)에 저장합니다. 노션 API 호출이 매 요청마다 나가지 않습니다.
- **실패 시**: 401/429/5xx, 네트워크 오류 모두 마크다운 결과로 폴백합니다(사이트가 비지 않음). `/api/notes`는 `degraded: true`로 알려줍니다.
- **중복 slug**: 마크다운 글이 이깁니다. 노션 글이 기존 글을 덮어쓰지 않습니다.

### 지원 블록

문단, 제목 1~3, 글머리/번호 목록(중첩 포함), to-do, 토글, 인용, 콜아웃, 코드, 구분선, 이미지(캡션 포함), 표(헤더 행), 컬럼, 북마크/임베드/비디오/파일/PDF(링크로 표시), 동기화 블록.

지원하지 않는 새 블록 타입은 건너뛰고, rich text가 있으면 문단으로 렌더합니다.

### 알려진 제한

- 노션 이미지는 서명 URL(1시간 만료)을 그대로 씁니다. 엣지 캐시가 60초라 만료된 URL이 나갈 일은 없지만, 노션에 다시 들어가 이미지를 새로 올리면 URL이 바뀝니다.
- 코드 블록은 문법 강조 없이 `<pre><code>`로만 렌더합니다.
- `/en/`, `/ja/`, `/search/`, `/tags/`(정적 부분)는 노션 글을 모릅니다. 홈과 `/tags/`는 JS로 노션 글/태그를 덧붙입니다.
- 노션 글은 `sitemap.xml`에 자동으로 들어가지 않습니다(`public/sitemap.xml` 정적 파일).

## 5. Workers AI 프로필 Q&A (선택)

`/profile/`의 Q&A는 기본적으로 브라우저 안의 20개 항목 인덱스로 즉시 답합니다.
Workers AI 바인딩을 추가하면 **먼저 `/api/profile-chat`(Workers AI)로 물어보고**, 실패하면 지금처럼 로컬 인덱스로 답합니다.

1. Cloudflare Dashboard → **Workers & Pages → ytkim4558 → Settings → Functions → Workers AI binding**(Bindings → Add → Workers AI) → 변수 이름 `AI` → 저장.
2. 모델은 기본 `@cf/google/gemma-4-26b-a4b-it`. 바꾸려면 `PROFILE_CHAT_MODEL` 환경변수(예: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
   이전 기본값 `@cf/meta/llama-3.1-8b-instruct`는 2026-05-30 카탈로그에서 폐기되어 502가 나므로 쓰지 마세요.

바인딩이 없으면 `/api/profile-chat`는 503을 돌려주고, 화면은 로컬 인덱스로 답합니다(동작 변화 없음).

기존 Gemini 키를 쓰던 방식도 남아 있습니다: `AI` 바인딩이 없고 `GEMINI_PROFILE_API_KEY`가 있으면 Gemini로 답합니다.

## 6. 로컬에서 확인하기

```bash
# 1) 노션 없이: 마크다운만 (지금과 동일)
npm run build
npx wrangler pages dev dist --ip 127.0.0.1

# 2) 가짜 노션 API로 전체 흐름 확인 (토큰 불필요)
node scripts/notion-fixture-server.mjs --port=8899 &
NOTION_TOKEN=fixture NOTION_DATABASE_ID=fixture \
NOTION_API_BASE_URL=http://127.0.0.1:8899/v1 \
npx wrangler pages dev dist --ip 127.0.0.1 --port 8788
#   → /notion-live-test/ , /tag/ai-workflow/ , /api/notes 확인
```

- 매핑·캐시·폴백 단위 테스트: `npm run test:notion`
- 배포 형태 그대로 전 라우트 검증: `npm run validate:ssr`

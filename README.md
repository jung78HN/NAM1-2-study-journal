# 한 줄씩 | 웹 개발 학습 일지

NAM1-2 ‘버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기’ 과제입니다. 공부한 내용을 하루 한 건씩 기록하며 React의 **사용자 이벤트 → 상태 변경 → 화면 렌더링** 흐름을 확인합니다.

- [GitHub 소스 코드](https://github.com/jung78HN/NAM1-2-study-journal)
- [공개 실행 사이트](https://jung78hn.github.io/NAM1-2-study-journal/)

## 공개 사이트 CRUD 검수 기록

**2026년 12월 30일 09시 56분 KST 검수 종료** · [GitHub Pages 학습 일지](https://jung78hn.github.io/NAM1-2-study-journal/#/entries)에서 게스트 세션으로 직접 확인했다. 아래는 브라우저에 표시된 문구와 주소를 기록한 로그다. 모의 응답을 사용하는 자동 테스트와 별도로 진행했다.

| 순서 | 화면에서 한 일 | 확인한 결과 |
| --- | --- | --- |
| 1. 입력 검사 | 빈 목록에서 ‘첫 기록 쓰기’ → 빈 폼 저장 | ‘제목을 입력해 주세요.’와 ‘학습 내용을 입력해 주세요.’가 함께 표시됐다. |
| 2. 등록 C | React 선택 상태에서 제목 ‘1230 배포 검수’, 본문 ‘입력과 미리보기 확인’을 입력하고 미리보기와 대조한 뒤 저장 | 상세 화면에 ‘새 기록을 저장했습니다.’가 표시됐다. |
| 3. 조회 R | 상세에서 새로고침 → 목록으로 → 같은 제목 선택 | 제목과 본문이 유지됐고 같은 기록을 다시 열 수 있었다. |
| 4. 수정 U | 제목을 ‘1230 배포 검수 완료’로 바꾸고 저장 | ‘기록을 수정했습니다.’가 표시됐다. 같은 상세 주소를 새로고침해 변경된 제목과 기존 본문을 확인했다. |
| 5. 삭제 D | 이 임시 기록만 ‘삭제’ → ‘삭제 확인’ | ‘기록을 삭제했습니다.’와 ‘아직 학습 기록이 없습니다’가 표시됐다. |
| 6. 삭제 재확인 | 저장해 둔 상세 주소로 다시 이동 | ‘기록을 찾을 수 없습니다’가 표시됐다. |

검수에 사용한 상세 경로는 `#/entries/1230ecf0-7057-4b05-be3c-20193975cdd4`다. 재현할 때는 새 기록을 만들어 발급된 주소를 사용한다. 삭제한 기록이나 다른 세션의 기록은 볼 수 없으므로 삭제 전후를 **같은 게스트 세션**에서 비교한다.

### 한 건의 기록으로 설명하는 React 동작

1. **주소가 화면을 고른다 (#1·#15).** 목록에서 제목을 누르면 `#/entries/:id`에 맞는 `EntryDetail`이 열린다. `useEntries(id)`의 응답이 오기 전에는 로딩 안내가 보인다. 조회가 성공하면 제목과 본문이 나오고, 위 6단계처럼 결과가 없으면 같은 주소에서도 빈 상태가 나온다.
2. **입력값을 누가 기억하는가 (#11·#14).** [EntryEditor](src/pages/EntryEditor.jsx)가 기존 기록을 읽어 `initial`로 전달한다. 이것이 자식이 읽는 **props**다. [EntryForm](src/components/EntryForm.jsx)이 편집 중인 제목을 `values`에 기억한다. 이것이 폼의 **state**다. ‘ 완료’를 입력하면 `setValues`가 새 값을 만들고, 입력칸과 미리보기는 각각 새 `value`와 `entry`를 받는다. 저장하기 전에는 DB 제목이 그대로다.
3. **어떤 변경이 조회를 일으키는가 (#6·#10·#12).** 수정 화면이 처음 마운트되면 기존 기록을 요청한다. 제목을 타이핑해도 `[id, enabled, attempt]`가 그대로여서 재조회하지 않는다. ‘다시 시도’로 `attempt`가 바뀌면 이전 요청을 정리하고 다시 요청한다. 화면을 떠나는 언마운트 때도 요청을 취소해 늦은 응답이 다음 화면을 덮지 않게 한다. 목록과 상세 모두 이 규칙을 쓰므로 [조회 훅](src/hooks/useEntries.js)에 모았다.
4. **왜 Supabase인가 (#16).** 정적 사이트에서 가입 양식 없이 평가자가 자신의 기록만 다루도록 Auth와 PostgreSQL의 행별 접근 정책(RLS)을 함께 사용했다. 익명 로그인 허용 설정과 테이블 접근 정책은 별개다. 로그인 자체가 막히면 먼저 Auth 설정을 확인한다. 로그인 후 기존 기록이 보이지 않으면 같은 세션인지, 행의 소유자와 로그인 사용자가 일치하는지 확인한다. 게스트는 로그아웃 후 원래 세션을 복구하기 어렵다는 한계가 있다.

## 평가 보완 및 제출 자료

| 재평가 항목 | 확인 위치 |
| --- | --- |
| #5 배포 사이트 실동작 | [12월 30일 브라우저 로그](#공개-사이트-crud-검수-기록) · [2026년 12월 20일 공개 사이트 CRUD 기록과 Supabase HTTP 응답](docs/deployment-verification.md). 등록 → 상세 새로고침 → 수정 → 삭제 후 재조회 결과를 확인할 수 있습니다. |
| #11 props와 state | [props 전달과 상태 위치](#props와-state). 등록·수정 폼, 기술 필터, 조회 훅을 예로 설명합니다. |
| #12 useEffect | [실행 시점과 정리](#useeffect-실행-시점과-정리). 기록 조회, 테마 적용, 세션 구독을 비교합니다. |
| #16 Supabase 선택 및 연동 | [선택 근거와 설정 사례](#supabase-선택-근거와-연동-사례). 사용 기술, 익명 로그인 설정, 확인 방법을 설명합니다. |

- [초보자용 미션 보충설명 (PDF)](docs/NAM1-2-beginner-guide.pdf)
- [초등학생도 이해하는 그림 발표자료 (한글)](docs/NAM1-2-picture-presentation.hwpx)
- [미션 종합 검수표 (그림)](docs/NAM1-2-final-review.png)

### 최종 검수 도표와 발표자료

- [최종 검수 도표](docs/NAM1-2-final-audit-chart.svg)에서 최초 AI 점수, 동료평가 결과, 보완한 4개 항목과 검증 기록을 확인할 수 있습니다.
- [3분 발표 대본과 예상 질문 (한글 HWPX)](docs/NAM1-2-final-presentation.hwpx)에는 클릭 순서, 그림 2개, 용어별 예시가 있습니다.

### 16개 평가 항목별 확인 위치

12월 20일 사전평가에서 통과한 12개 항목과 보완한 4개 항목을 함께 정리했습니다. 각 링크는 평가자가 구현 코드나 확인 기록을 바로 열 수 있도록 연결합니다.

| 번호 | 확인 항목 | 코드 또는 증빙 |
| --- | --- | --- |
| #1 | 화면 경로 5개 이상과 404 | [라우트 7개와 404의 컴포넌트 목록](#3-화면-경로와-보호-라우트) |
| #2 | 등록·조회·수정·삭제 | [CRUD 화면·함수 연결](#crud-처리-위치), [브라우저 테스트](e2e/journal.spec.js) |
| #3 | 로딩·오류·빈 상태 처리 | [상황별 문구와 다음 조작](#공통-상태-메시지와-재시도) |
| #4 | 폼 오류와 제출 중 표시 | [제목·내용 검증과 저장 버튼 동작](#폼-검증과-제출-중-상태) |
| **#5** | **배포 사이트에서 CRUD 동작** | [최신 CRUD 검수](#공개-사이트-crud-검수-기록), [실제 화면 결과와 HTTP 응답](docs/deployment-verification.md#crud-결과-요약), [12월 22일 Pages 배포·연결 확인](https://github.com/jung78HN/NAM1-2-study-journal/actions/runs/51038797344) |
| #6 | 커스텀 훅으로 조회 분리 | [useEntries와 페이지의 책임](#4-폴더와-데이터-흐름) |
| #7 | pages·components·hooks 구조 | [폴더별 역할과 대표 파일](#4-폴더와-데이터-흐름) |
| #8 | 컴포넌트 재사용 | [공통 컴포넌트 10개의 재사용 목적](#재사용-컴포넌트) |
| #9 | 공통 상태 컴포넌트 | [RequestState에서 화면을 고르는 코드](src/components/ui.jsx), [목록 적용 예](src/pages/EntryList.jsx) |
| #10 | 재시도와 이전 요청 정리 | [useEntries의 retry와 AbortController](src/hooks/useEntries.js) |
| **#11** | **props와 state의 차이 및 위치** | [상태를 가진 곳과 값을 전달하는 곳](#props와-state), [등록·수정에서 폼을 사용하는 코드](src/pages/EntryEditor.jsx) |
| **#12** | **useEffect 실행 시점** | [첫 실행·의존성 변경·언마운트와 세 가지 구현 예](#useeffect-실행-시점과-정리) |
| #13 | 조회 상태 전환 조건 | [로딩·성공·오류·빈 상태 조건](#공통-상태-메시지와-재시도) |
| #14 | 상태 변화로 다시 그리는 곳 | [미리보기·필터·조회·테마 네 가지 예](#상태-변경이-화면에-반영되는-예) |
| #15 | 사용자 동작에서 렌더링까지 | [상세 주소 → 컴포넌트 → 조회 상태 → 화면 예](#3-화면-경로와-보호-라우트) |
| **#16** | **Supabase를 고른 이유와 설정 사례** | [한 테이블 CRUD·게스트 로그인·설정 확인 사례](#supabase-선택-근거와-연동-사례), [사용자별 접근 정책](supabase/schema.sql) |

### 평가 시연에서 이렇게 설명합니다

1. **새 기록 쓰기**에서 제목과 내용을 비우고 저장을 누릅니다. “필수 입력이 비어 있으면 폼이 오류를 보여 주고 첫 오류 입력칸으로 이동합니다.”
2. **제목을 입력하고 미리보기를 봅니다.** “폼이 입력한 제목을 state에 기억합니다. 미리보기 카드는 폼이 props로 넘긴 제목을 보여 주므로 입력하는 즉시 바뀝니다.”
3. **저장하고 상세 화면을 새로고침합니다.** “저장은 버튼을 눌렀을 때 요청합니다. 상세를 다시 열면 useEffect가 주소의 기록 ID를 기준으로 Supabase에서 기록을 조회합니다.”
4. **제목을 수정하고 시연용 기록을 삭제합니다.** “Supabase에서 로그인과 데이터 저장을 함께 처리합니다. RLS가 로그인한 게스트의 ID와 기록의 작성자 ID를 비교해서 각자 자기 일지만 볼 수 있게 합니다.”

## 기술 스택

React 19, JavaScript, React Router 7, Vite 7, 순수 CSS, Supabase Database 및 Auth를 사용합니다. Node.js 22.12 이상과 npm이 필요합니다. Windows에서는 PowerShell 정책 때문에 npm 명령이 막히면 같은 명령에서 `npm`을 `npm.cmd`로 바꾸세요.

## 1. Supabase 설정

1. Supabase에서 이 과제 전용 프로젝트를 만듭니다.
2. SQL Editor에서 [supabase/schema.sql](supabase/schema.sql)을 실행합니다. `public.study_entries` 테이블, 소유자 인덱스, 기록 단위 권한 정책을 생성합니다.
3. Authentication 설정에서 **Allow anonymous sign-ins**를 켭니다. 로그인 화면의 **게스트로 로그인**을 누르면 Supabase Auth가 브라우저에 익명 세션을 만듭니다. 과제 평가자는 새 세션에서 자기 기록만 볼 수 있는 빈 일지로 시작합니다.
4. 프로젝트 URL과 **Publishable key**를 확인합니다. Secret 및 service_role 키는 앱에 입력하지 않습니다.
5. 프로젝트 폴더에서 예제 파일을 복사해 `.env`를 만듭니다. 기존 `.env`가 있다면 편집하세요.

```powershell
Copy-Item .env.example .env
```

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

`VITE_`로 시작하는 값은 빌드된 앱에서 읽을 수 있습니다. 이 프로젝트의 Vite 설정은 `VITE_SUPABASE_PUBLISHABLE_KEY`에 `sb_publishable_` 형식의 공개 키만 허용합니다. 기록 접근은 SQL의 RLS 정책이 제어합니다. `.env`는 Git에서 제외합니다. 세션을 저장한 브라우저의 데이터를 지우면 기존 익명 기록에 다시 접근할 수 없으므로 평가에는 테스트 기록을 사용합니다.

## 2. 내 컴퓨터에서 실행

```powershell
npm install
npm run dev
```

터미널의 Local 주소를 Edge에서 엽니다. React/Vite 앱은 npm 개발 서버에서 실행합니다. 환경변수를 고친 경우 Ctrl+C로 개발 서버를 종료한 뒤 다시 실행하세요.

```powershell
npm test
npm run build
npm run preview
```

`npm test`는 폼 규칙, 필터, 주소 값의 형식을 확인합니다. `npm run build`는 배포할 파일을 `dist/`에 만듭니다. `npm run preview`는 그 배포 결과를 로컬에서 보여줍니다.

브라우저 자동 검증은 `npx playwright install chromium`을 한 번 실행한 뒤 `npm run test:e2e`로 수행합니다. 이 테스트는 Supabase 응답을 흉내 내므로 실제 원격 DB 검증은 아래 공개 주소 순서로 따로 진행합니다.

## 3. 화면 경로와 보호 라우트

경로는 [main.jsx](src/main.jsx)의 `HashRouter`와 `Routes`에 등록됩니다. 공통 헤더와 메뉴는 [Layout](src/components/Layout.jsx)에 있습니다. 주소의 `#` 뒤 경로는 브라우저에서 해석되므로 GitHub Pages에서 상세 페이지를 새로고침할 때도 앱의 시작 HTML이 열립니다.

| 주소 | 렌더링하는 컴포넌트 | 화면의 책임 |
| --- | --- | --- |
| `#/` | [Home](src/pages/StaticPages.jsx) | 홈에서 일지와 새 기록으로 이동 |
| `#/login` | [Login](src/pages/Login.jsx) | 게스트 로그인, 세션 확인, 로그아웃 |
| `#/entries` | [EntryList](src/pages/EntryList.jsx) | 목록 요청, 기술 필터, 결과 개수 |
| `#/entries/new` | [EntryEditor](src/pages/EntryEditor.jsx) | 빈 폼과 미리보기, 등록 |
| `#/entries/:id` | [EntryDetail](src/pages/EntryDetail.jsx) | ID로 상세 조회, 수정 링크, 삭제 확인 |
| `#/entries/:id/edit` | [EntryEditor](src/pages/EntryEditor.jsx) | 해당 기록을 조회해 폼을 채우고 수정 |
| `#/guide` | [Guide](src/pages/StaticPages.jsx) | 작성 순서와 게스트 세션 안내 |
| `#/*` | [NotFound](src/pages/StaticPages.jsx) | 등록되지 않은 주소 안내와 홈 링크 |

[RequireAuth](src/components/Auth.jsx)는 목록·상세·등록·수정의 공통 보호 라우트입니다. 세션을 확인하는 동안 로딩 UI를 띄우고, 세션이 없으면 요청한 경로를 `returnTo`에 저장해 로그인으로 이동합니다. 로그인 성공 후 `Login`이 그 경로로 돌려보냅니다.

**상세 화면 예시** · 목록 카드 클릭 → `#/entries/기록ID` 매칭 → `EntryDetail`이 `useParams`로 ID 읽기 → `useEntries(id)`가 요청 상태 갱신 → 로딩 UI에서 제목·내용 또는 안내 UI로 전환.

## 4. 폴더와 데이터 흐름

| 위치 | 책임 | 대표 파일 |
| --- | --- | --- |
| `src/pages/` | 주소에 대응하는 화면과 저장·삭제 뒤 이동을 결정 | [EntryList](src/pages/EntryList.jsx), [EntryDetail](src/pages/EntryDetail.jsx), [EntryEditor](src/pages/EntryEditor.jsx) |
| `src/components/` | 페이지에서 넘겨준 데이터로 폼·카드·상태 안내 표시 | [EntryForm](src/components/EntryForm.jsx), [ui.jsx](src/components/ui.jsx) |
| `src/hooks/` | 목록·상세·수정 화면에 조회 상태와 재시도 공유 | [useEntries.js](src/hooks/useEntries.js) |
| `src/lib/` | Supabase 호출, 필터 및 폼 검증 규칙 | [entries.js](src/lib/entries.js), [entryRules.js](src/lib/entryRules.js) |
| `supabase/` | 테이블 정의와 사용자별 기록 접근 정책 | [schema.sql](supabase/schema.sql) |

페이지는 **무엇을 보여 주고 어디로 이동할지** 결정하고, 훅은 **언제 조회하고 재시도할지** 관리합니다. 예를 들어 목록에서 상세로 이동하면 목록 화면이 사라질 때 훅이 이전 요청을 취소합니다. 상세와 수정 화면도 같은 정리·재시도 로직을 사용합니다.

### CRUD 처리 위치

| 기능 | 화면과 이벤트 | Supabase 호출 및 화면 반영 |
| --- | --- | --- |
| 등록 | `EntryEditor`가 빈 초깃값을 `EntryForm`에 전달하고, 유효한 폼을 저장 | `saveEntry(entry)` → `insert` → 새 ID의 상세로 이동 |
| 목록 조회 | `EntryList`가 `useEntries()` 호출 | `listEntries` → 최신순 조회 → 목록과 개수 표시. 기술 필터는 가져온 데이터 안에서 적용 |
| 상세 조회 | `EntryDetail`이 주소 ID로 `useEntries(id)` 호출 | `getEntry(id)` → ID로 한 건 조회 → 제목·기술·내용 표시 |
| 수정 | `EntryEditor`가 기존 기록을 읽어 폼의 초깃값으로 전달 | `saveEntry(entry, id)` → 해당 ID에 `update` → 같은 상세로 복귀 |
| 삭제 | `EntryDetail`에서 삭제 확인을 누름 | `removeEntry(id)` → 해당 ID에 `delete` → 목록으로 돌아가 성공 문구 표시 |

DB 함수는 [entries.js](src/lib/entries.js)에 있습니다. [브라우저 테스트](e2e/journal.spec.js)는 모의 Supabase 응답으로 폼 검증, CRUD, 오류와 재시도, 보호 라우트를 확인합니다.

### 폼 검증과 제출 중 상태

[EntryForm](src/components/EntryForm.jsx)이 [validateEntry](src/lib/entryRules.js)를 호출합니다. 제목과 내용은 양 끝 공백을 지운 뒤 각각 1~80자, 1~2,000자여야 합니다. 기술은 HTML, CSS, JavaScript, React, 기타 중 하나입니다.

- 검증 실패 시 각 필드 밑에 오류를 표시하고 첫 오류 필드에 초점을 옮깁니다. 오류를 고쳐 다시 제출할 수 있습니다.
- 검증 통과 시 `submitting`을 켜고 저장을 요청합니다. 입력과 저장 버튼이 잠기고 버튼 문구가 ‘저장 중…’으로 바뀝니다. 요청이 실패하면 입력을 유지하고 오류 문구와 다시 누를 수 있는 저장 버튼을 표시합니다.

### 공통 상태 메시지와 재시도

[RequestState](src/components/ui.jsx)는 목록·상세·수정의 조회 상태를 받아 공통 UI를 선택합니다. 성공 데이터는 각 페이지가 직접 렌더링합니다.

| 상태와 조건 | 화면 문구 또는 결과 | 다음 조작 |
| --- | --- | --- |
| 로딩 · 현재 ID와 시도 번호의 응답이 아직 없음 | 목록·상세 ‘기록을 불러오는 중입니다.’ / 수정 ‘수정할 기록을 불러오는 중입니다.’ | 응답까지 대기 |
| 성공 · 목록에 기록이 있거나 상세 한 건을 받음 | 카드 목록·개수, 상세 본문 또는 기존 값이 채워진 수정 폼 | 조회·수정 등 화면별 작업 |
| 오류 · 조회 요청 실패 | 기본 문구 ‘기록을 불러오지 못했습니다. 연결 또는 Supabase 설정을 확인해 주세요.’ | ‘다시 시도’로 `attempt`를 늘려 같은 조회 재실행 |
| 빈 목록 · 조회한 배열이 비어 있음 | ‘아직 학습 기록이 없습니다’ | ‘첫 기록 쓰기’ |
| 빈 상세/수정 · 조회 결과가 없거나 ID 형식이 잘못됨 | ‘기록을 찾을 수 없습니다’ / ‘수정할 기록을 찾을 수 없습니다’ | ‘목록으로’ |
| 필터 결과 0개 · 목록 조회는 성공했지만 선택 기술에 해당하는 기록이 없음 | ‘이 기술의 기록이 없습니다’ | ‘필터 초기화’로 전체 기술 표시 |
| 저장 실패 · 등록/수정 요청 실패 | 폼 안에 오류가 표시되고 입력이 유지됨 | 저장 버튼으로 다시 제출 |
| 삭제 실패 · 삭제 요청 실패 | 상세의 삭제 확인 영역에 오류 표시 | ‘삭제 확인’으로 재시도하거나 ‘취소’ |

### 재사용 컴포넌트

| 컴포넌트 | 재사용하는 이유 |
| --- | --- |
| `Button` | 이동 링크와 동작 버튼에서 같은 스타일 사용 |
| `PageHeading` | 제목·설명·화면별 동작 버튼을 같은 배치로 표시 |
| `Field` | 입력·선택·여러 줄 입력에 라벨과 오류 연결을 공유 |
| `Loading` | 로그인 확인과 기록 조회에 진행 표시 공유 |
| `ErrorState` | 조회·저장·삭제 실패에 오류 표시 공유. 재시도 함수를 받으면 버튼 추가 |
| `EmptyState` | 첫 기록 안내, 기록 없음, 필터 결과 없음에 제목·안내·동작 슬롯 공유 |
| `RequestState` | 조회 상태에 따라 `Loading`, `ErrorState`, `EmptyState` 선택 |
| `Category` | 카드와 상세에서 기술 배지 표시 |
| `EntryCard` | 목록과 미리보기에 같은 카드 구조 사용 |
| `EntryForm` | 등록과 수정에 같은 입력 UI, 검증, 미리보기 사용 |

### props와 state

**props**는 부모가 자식에게 전달하는 값 또는 함수입니다. **state**는 입력값이나 요청 결과처럼 렌더링 사이에 기억해야 하는 값입니다. state를 가진 컴포넌트나 훅이 setter로 변경하면 React가 그 값을 사용하는 UI를 다시 그립니다.

| 상태를 가진 곳 | state | 전달 또는 반영되는 곳 |
| --- | --- | --- |
| [EntryForm](src/components/EntryForm.jsx) | `values`, `errors`, `submitting`, `message` | `Field`에 `value`, `error`, `onChange`를 전달하고 `EntryCard`에 미리보기용 `entry` 전달 |
| [EntryList](src/pages/EntryList.jsx) | `category` | 필터 `Field`의 `value`와 기록 목록·개수 계산에 사용 |
| [useEntries](src/hooks/useEntries.js) | `response`, `attempt` | 훅을 호출한 페이지에 조회 결과와 `retry`를 반환. 페이지는 `RequestState`에 `request`를 전달 |
| [ThemeProvider](src/components/Theme.jsx) | `dark` | Context로 테마 값과 전환 함수를 공유 |

`EntryEditor`는 폼에 `initial`, `onSave`, `cancelTo`를 props로 넘깁니다. `EntryForm`은 `initial`에서 편집할 값을 state로 초기화합니다. 등록은 빈 값으로, 수정은 기존 기록으로 시작하며, `onSave`가 저장한 뒤 이동할 경로는 페이지가 결정합니다.

### 상태 변경이 화면에 반영되는 예

1. 제목 입력 → `Field`가 받은 `onChange` 호출 → 폼의 `setValues` → 입력칸 `value`와 미리보기 카드 `entry`가 함께 바뀝니다.
2. 기술 선택 → 목록의 `setCategory` → `useMemo`로 표시할 기록 계산 → 카드와 결과 개수가 바뀝니다.
3. 기록 조회 응답 → 훅의 `setResponse` → 로딩에서 상세·목록, 빈 상태 또는 오류 UI로 바뀝니다.
4. 테마 버튼 클릭 → `ThemeProvider`의 `dark` 변경 → Context 값과 문서의 `data-theme` 갱신 → 전체 색상이 바뀝니다. 운영체제에서 모션 줄이기를 켜면 화면 전환 효과가 꺼집니다.

### useEffect 실행 시점과 정리

마운트 후 첫 화면이 반영되면 Effect가 실행됩니다. 이후 렌더링에서 의존성 값이 바뀌면 이전 정리 함수가 먼저 실행되고 새 값으로 Effect가 실행됩니다. 컴포넌트가 화면에서 제거되는 언마운트 시에도 반환된 정리 함수가 실행됩니다.

| 코드 / 의존성 | 실행할 일 | 정리 동작 |
| --- | --- | --- |
| [useEntries.js](src/hooks/useEntries.js) · `[id, enabled, attempt]` | ID가 없으면 목록, 올바른 ID가 있으면 상세 조회. `enabled`가 꺼진 등록 폼이나 잘못된 ID에서는 요청 생략. ‘다시 시도’가 `attempt`를 증가시키면 다시 요청 | `AbortController`로 이전 요청 취소. 취소된 응답은 state에 반영하지 않음 |
| [Theme.jsx](src/components/Theme.jsx) · `[dark]` | 처음 읽은 테마와 토글된 테마를 문서의 `data-theme` 및 `localStorage`에 적용 | Effect가 저장한 테마 설정은 새로고침 시 다시 읽음. 정리 함수는 반환하지 않음 |
| [Auth.jsx](src/components/Auth.jsx) · `[]` | `AuthProvider`가 마운트되면 Supabase 세션 변경 구독을 등록. 이후 세션 이벤트를 받으면 인증 state 갱신 | 언마운트 시 `unsubscribe()` 호출 |

개발 모드의 React `StrictMode`는 정리 동작을 점검하기 위해 첫 마운트 시 Effect의 설정과 정리를 한 번 더 실행할 수 있습니다. 기록 저장 요청은 사용자가 제출할 때 폼 이벤트에서 실행됩니다.

### Supabase 선택 근거와 연동 사례

- **한 테이블로 CRUD를 구현할 수 있습니다.** 학습 기록의 제목·기술·내용을 PostgreSQL의 `study_entries`에 넣고 Supabase JS SDK로 등록·조회·수정·삭제합니다. GitHub Pages에 React 정적 파일을 배포하면서 DB와 인증은 Supabase에서 운영할 수 있습니다.
- **가입 양식 없이 평가할 수 있습니다.** Supabase Auth의 익명 로그인으로 새 브라우저에서 게스트 세션을 만들 수 있습니다. [schema.sql](supabase/schema.sql)의 RLS 정책이 세션의 `auth.uid()`와 행의 `user_id`를 비교해 본인 기록만 접근하도록 제한합니다.
- **익명 로그인 설정 사례.** 게스트 로그인을 제공하려면 프로젝트에서 ‘Allow anonymous sign-ins’를 켜고 저장해야 했습니다. 꺼져 있으면 [오류 처리](src/lib/supabase.js)가 `anonymous_provider_disabled` 또는 `signup_disabled`를 게스트 로그인 설정 안내로 바꿉니다. 설정 반영 여부는 [배포 후 설정 검사](scripts/check-live.mjs)와 [기존 공개 검수에서 확인한 게스트 로그인 HTTP 200](docs/deployment-verification.md#실제-supabase-응답-확인)으로 확인합니다.
- **배포 환경변수 확인 방법.** 로컬은 `.env`, GitHub Pages는 Actions Variables에서 URL과 공개 키를 각각 읽습니다. 배포 환경변수가 누락되면 [워크플로](.github/workflows/pages.yml)의 배포 단계가 건너뛰어집니다. [Vite 설정](vite.config.js)은 공개 키 형식을 빌드 시 검사합니다.

### 보너스 과제

- 테마는 `ThemeProvider`의 Context로 공유하고, 새로고침 후에도 브라우저에 저장한 설정이 적용됩니다.
- 목록의 `useMemo`는 데이터나 필터가 바뀔 때만 목록을 다시 계산합니다. `React.memo`를 적용한 `EntryCard`는 같은 기록 객체를 계속 받을 때 다시 렌더링을 건너뛸 수 있습니다.
- `AuthProvider`가 Supabase Auth 세션을 구독합니다. `RequireAuth`는 목록·상세·등록·수정에 적용되며, 세션이 없으면 로그인 화면으로 보내고 로그인 뒤 희망 경로로 돌아갑니다. 기록 단위 접근은 Supabase의 RLS 정책으로 제어합니다. 게스트가 로그아웃하면 그 게스트의 기록에 다시 접근할 수 없으므로 필요한 내용을 먼저 보관합니다.

## 5. 배포

### GitHub Pages

Settings → Pages → Build and deployment에서 **GitHub Actions**를 선택합니다. Settings → Secrets and variables → Actions → **Variables**에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`를 등록합니다. Actions → Verify and deploy → Run workflow를 실행합니다. 워크플로는 두 값이 없을 때 테스트와 빌드까지만 실행합니다.

### Vercel

GitHub 저장소를 Vercel에서 가져옵니다. Vite를 선택하고 환경변수 두 값을 Production에 등록한 다음 Deploy를 누릅니다. 설정을 바꾼 뒤에는 다시 배포해야 반영됩니다.

## 6. 공개 주소 검증 순서

| 조작 | 확인할 결과 |
| --- | --- |
| 새 브라우저에서 목록 또는 수정 주소 열기 | 로그인 화면으로 이동하고, 게스트로 로그인하면 요청한 화면으로 돌아감 |
| 새 세션에서 목록 열기 | 로딩 이후 첫 기록 안내가 표시됨 |
| 아무것도 입력하지 않고 저장 | 제목과 내용 아래 오류가 표시됨 |
| 제목·기술·내용 입력 후 저장 | 미리보기 변경, 저장 중 표시, 상세 이동과 성공 메시지 |
| 목록에서 React 선택 | 해당 기술과 결과 개수 확인 |
| 존재하는 기록의 상세 주소 새로고침 | 동일 기록을 Supabase에서 다시 조회 |
| 상세에서 수정 후 저장 | 바뀐 내용과 수정 성공 메시지 확인 |
| 삭제 → 취소 → 삭제 확인 | 취소 시 그대로 유지, 확인 후 목록에서 제거 |
| 주소에 `#/unknown` 입력 | 잘못된 주소 안내 표시 |
| 네트워크를 잠시 끊은 뒤 목록 열기 | 에러 표시와 다시 시도 버튼 확인 |
| 별도 브라우저에서 같은 상세 주소를 열고 게스트 로그인 | 독립 익명 세션에서 기존 기록이 보이지 않음 |
| 게스트 세션에서 로그아웃한 다음 기록 주소 열기 | 로그인 화면으로 이동함 |

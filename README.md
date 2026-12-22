# 한 줄씩 | 웹 개발 학습 일지

NAM1-2 ‘버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기’ 과제입니다. 공부한 내용을 하루 한 건씩 기록하며 React의 **사용자 이벤트 → 상태 변경 → 화면 렌더링** 흐름을 확인합니다.

- [GitHub 소스 코드](https://github.com/jung78HN/NAM1-2-study-journal)
- [공개 실행 사이트](https://jung78hn.github.io/NAM1-2-study-journal/)

## 미션 수행 자료

- [초보자용 미션 보충설명 (PDF)](docs/NAM1-2-beginner-guide.pdf) · 화면 이동, 제목 입력과 미리보기, Supabase 저장, 평가 질문과 답변을 그림과 함께 설명합니다.
- [공개 배포 실동작 재검수](docs/deployment-verification.md) · 2026년 12월 20일 공개 사이트의 화면 변화와 실제 Supabase 응답을 기록했습니다.

- [초등학생도 이해하는 그림 발표자료 (한글)](docs/NAM1-2-picture-presentation.hwpx) · 그대로 읽는 대본과 시연 순서, 예상 질문을 정리했습니다.
- [미션 종합 검수표 (그림)](docs/NAM1-2-final-review.png) · 필수 기능 8개, 학습 목표 5개, 보너스 3개의 확인 근거입니다.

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

## 3. 화면 경로

| 사이트 주소 끝부분 | 화면 | 시연 |
| --- | --- | --- |
| `#/` | 홈 | 첫 화면에서 일지와 새 기록 버튼 선택 |
| `#/login` | 게스트 로그인과 세션 | 게스트 로그인, 세션 확인, 로그아웃 |
| `#/entries` | 목록 | 기술 선택으로 목록과 개수 변경 |
| `#/entries/new` | 등록 | 입력 미리보기, 필수값 검사, 저장 |
| `#/entries/:id` | 상세 | 주소의 기록 ID로 조회, 수정 및 삭제 |
| `#/entries/:id/edit` | 수정 | 기존 입력값을 불러와 바꾼 뒤 저장 |
| `#/guide` | 이용 안내 | 일지 작성 순서와 익명 세션 안내 |
| `#/*` | 잘못된 주소 | 오류 메시지와 홈 이동 링크 |

`#` 이후는 React Router가 읽습니다. GitHub Pages처럼 정적 호스팅하는 서버에서도 상세 주소 새로고침이 같은 SPA의 시작 파일을 엽니다.

## 4. 폴더와 데이터 흐름

| 위치 | 역할 |
| --- | --- |
| `src/pages/` | URL마다 보여 주는 화면 |
| `src/components/` | 공통 레이아웃, 기본 UI, 입력 폼, 테마 |
| `src/hooks/useEntries.js` | 목록 및 상세 요청, 진행 상태, 재시도, 이전 요청 정리 |
| `src/lib/` | Supabase 쿼리, 폼 규칙 및 필터 |
| `supabase/schema.sql` | 테이블과 각 사용자의 기록 접근 정책 |
| `test/entryRules.test.js` | 입력값, 필터, 주소 검사 테스트 |

1. 입력 이벤트가 `EntryForm`의 state를 수정하면 `Field`와 `EntryCard` 미리보기가 바뀝니다.
2. 목록에 도착하면 `useEntries`가 쿼리를 보냅니다. 응답을 state에 저장하면 `Loading`, `ErrorState`, `EmptyState`, 기록 UI 중 해당 화면을 렌더링합니다.
3. 기술 필터를 바꾸면 `useMemo`가 해당 기술의 기록을 다시 계산합니다. 원격 재조회 없이 목록과 개수가 바뀝니다.
4. 저장 버튼을 누르면 폼 검증 후 Supabase 등록 또는 수정 요청을 보냅니다. 처리 중에는 버튼이 잠기고, 성공하면 상세 화면으로 이동해 저장 메시지를 표시합니다.
5. 상세에서 삭제를 확인하면 Supabase에서 기록을 지우고 목록으로 돌아갑니다.
6. 테마 버튼을 누르면 Context의 공유 상태로 전체 색상이 바뀝니다. 화면 전환 효과는 운영체제에서 모션 줄이기를 설정하면 꺼집니다.

재사용 컴포넌트는 Button, PageHeading, Field, Loading, ErrorState, EmptyState, RequestState, Category, EntryCard, EntryForm입니다. 모두 props를 받아 표시나 동작을 바꿉니다.

### props와 state를 어디에 두었나요?

[EntryEditor](src/pages/EntryEditor.jsx)는 등록 화면에 빈 값, 수정 화면에 조회한 값을 `initial` props로 넘기고, 저장 동작은 `onSave` props로 전달합니다. [EntryForm](src/components/EntryForm.jsx)은 입력값 `values`, 입력 오류 `errors`, 제출 중 여부 `submitting`을 state로 기억합니다. 입력칸과 미리보기가 같은 제목을 써야 하므로 두 UI의 공통 부모인 폼이 값을 갖습니다.

제목을 입력하면 입력칸이 props로 전달받은 `onChange`를 호출합니다. 폼의 `setValues`가 state를 바꾸면, 폼이 입력칸의 `value`와 미리보기 카드의 `entry` props에 새 값을 전달합니다. 현재 제목과 미리보기가 함께 바뀌는 이유입니다.

### useEffect와 조회는 어떻게 연결되나요?

[useEntries](src/hooks/useEntries.js)의 `useEffect` 의존성은 `[id, enabled, attempt]`입니다. 화면이 처음 표시된 뒤 조회하고, 아래 값 중 하나가 바뀌면 조회 조건을 다시 확인합니다.

| 값 | 동작 |
| --- | --- |
| `id` | 기록 ID가 없으면 목록, 유효한 ID가 있으면 해당 기록을 조회합니다. 형식이 잘못된 ID는 요청을 보내기 전에 걸러냅니다. |
| `enabled` | 조회를 할지 결정합니다. 새 기록 폼에서는 꺼 두고, 수정 화면에서 기존 값을 읽을 때 켭니다. |
| `attempt` | ‘다시 시도’를 누르면 값이 증가해 같은 주소에서도 다시 조회합니다. |

화면을 떠나거나 조회 조건이 바뀌면 `AbortController`로 이전 요청을 취소합니다. 응답이 오면 조회 상태를 갱신하고, 목록과 상세의 공통 UI가 성공·오류·빈 데이터를 구분해 보여 줍니다. 그동안은 로딩 안내가 표시됩니다. 저장 요청은 사용자가 저장 버튼을 누를 때 폼의 제출 함수에서 실행합니다.

### Supabase를 선택한 이유

이 앱은 한 종류의 학습 기록을 만들고 조회·수정·삭제하는 서비스입니다. Supabase의 PostgreSQL 테이블 하나에 기록을 저장하고, 같은 서비스의 Auth로 게스트 세션을 만들 수 있어 별도 서버를 운영할 필요가 없었습니다. 평가자는 가입 양식을 작성하지 않아도 게스트로 접속해 체험할 수 있습니다.

[테이블과 접근 정책](supabase/schema.sql)에 기록을 만든 사람의 `user_id`를 저장하고, 현재 로그인 사용자의 ID와 일치하는 행에만 읽기·쓰기 권한을 줍니다. [Supabase 연동 코드](src/lib/entries.js)에서 이 테이블을 사용하므로 React에선 입력과 화면 상태를 관리하는 데 집중할 수 있습니다.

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

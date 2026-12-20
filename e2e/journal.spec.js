import { expect, test } from '@playwright/test';

const entryId = '86a8a01b-43e6-4d96-8cd8-7526ea892724';
const owner = 'b45f35aa-6aeb-4c19-86fc-2aa2916ff73b';
const user = { id: owner, aud: 'authenticated', role: 'authenticated', is_anonymous: true };
const expires_at = Math.floor(Date.now() / 1000) + 3600;
const jwt = [
  { alg: 'HS256', typ: 'JWT' },
  { sub: owner, exp: expires_at, role: 'authenticated' },
].map((part) => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.') + '.TEST';

async function mockSupabase(page) {
  let entry = null;
  let nextFailure = false;
  let entryRequests = 0;
  let releaseSave;
  let notifySave;
  const pendingSave = new Promise((resolve) => { releaseSave = resolve; });
  const saveStarted = new Promise((resolve) => { notifySave = resolve; });
  await page.route('https://journal-test.supabase.co/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'access-control-allow-headers': '*',
    };
    const json = (body, status = 200) => route.fulfill({ status, headers, json: body });
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (url.pathname === '/auth/v1/signup') return json({
      access_token: jwt, refresh_token: 'fixture-refresh-token', expires_in: 3600, expires_at, token_type: 'bearer', user,
    });
    if (url.pathname === '/auth/v1/user') return json(user);
    if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers });
    if (url.pathname !== '/rest/v1/study_entries') return json({ message: 'unexpected route' }, 404);
    entryRequests++;
    const row = (value) => request.headers().accept?.includes('pgrst.object+json') ? value : [value];
    if (nextFailure) {
      nextFailure = false;
      return json({ message: 'test request failed' }, 400);
    }
    if (method === 'GET') return json(entry ? [entry] : []);
    if (method === 'POST') {
      notifySave();
      await pendingSave;
      entry = { ...request.postDataJSON(), id: entryId, created_at: '2026-12-19T03:00:00Z' };
      return json(row(entry), 201);
    }
    if (method === 'PATCH' && entry) {
      entry = { ...entry, ...request.postDataJSON() };
      return json(row(entry));
    }
    if (method === 'DELETE' && entry) {
      entry = null;
      return json(row({ id: entryId }));
    }
    return json([]);
  });
  return { saveStarted, releaseSave, failNext: () => { nextFailure = true; }, entryRequests: () => entryRequests };
}

test('기록 한 건의 등록, 조회, 수정, 삭제와 폼 상태를 확인한다', async ({ page }) => {
  const db = await mockSupabase(page);
  await page.goto('/#/entries');
  await page.getByRole('button', { name: '게스트로 로그인' }).click();
  await expect(page.getByRole('heading', { name: '아직 학습 기록이 없습니다' })).toBeVisible();
  await page.getByRole('link', { name: '첫 기록 쓰기' }).click();
  await page.getByRole('button', { name: '기록 저장' }).click();
  await expect(page.getByText('제목을 입력해 주세요.')).toBeVisible();
  await expect(page.getByText('학습 내용을 입력해 주세요.')).toBeVisible();
  await page.getByLabel('제목', { exact: true }).fill('React 상태 연습');
  await page.getByLabel('학습 내용', { exact: true }).fill('입력과 화면을 연결했다.');
  await expect(page.getByRole('complementary', { name: '미리보기' }).getByText('React 상태 연습')).toBeVisible();

  db.failNext();
  await page.getByRole('button', { name: '기록 저장' }).click();
  await expect(page.getByRole('alert')).toContainText('기록을 저장하지 못했습니다');
  await expect(page.getByLabel('제목', { exact: true })).toHaveValue('React 상태 연습');

  try {
    await page.getByRole('button', { name: '기록 저장' }).click();
    await db.saveStarted;
    await expect(page.getByRole('button', { name: '저장 중…' })).toBeDisabled();
  } finally {
    db.releaseSave();
  }
  await expect(page.getByRole('heading', { name: 'React 상태 연습' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('새 기록을 저장했습니다.');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'React 상태 연습' })).toBeVisible();

  await page.getByRole('link', { name: '목록으로' }).click();
  await page.getByLabel('기술 필터').selectOption('CSS');
  await expect(page.getByRole('heading', { name: '이 기술의 기록이 없습니다' })).toBeVisible();
  await page.getByRole('button', { name: '필터 초기화' }).click();
  await page.getByRole('link', { name: 'React 상태 연습' }).click();
  await page.getByRole('link', { name: '수정' }).click();
  await expect(page.getByLabel('제목', { exact: true })).toHaveValue('React 상태 연습');
  await page.getByLabel('제목', { exact: true }).fill('React 상태 복습');
  await page.getByRole('button', { name: '기록 저장' }).click();
  await expect(page.getByRole('heading', { name: 'React 상태 복습' })).toBeVisible();

  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await page.getByRole('button', { name: '취소' }).click();
  await expect(page.getByRole('heading', { name: 'React 상태 복습' })).toBeVisible();
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await page.getByRole('button', { name: '삭제 확인' }).click();
  await expect(page.getByRole('status')).toHaveText('기록을 삭제했습니다.');
  await expect(page.getByRole('heading', { name: '아직 학습 기록이 없습니다' })).toBeVisible();
});

test('조회 실패에서 재시도하고 잘못된 주소와 테마를 확인한다', async ({ page }) => {
  const db = await mockSupabase(page);
  db.failNext();
  await page.goto('/#/entries');
  await page.getByRole('button', { name: '게스트로 로그인' }).click();
  await expect(page.getByRole('alert')).toContainText('기록을 불러오지 못했습니다');
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByRole('heading', { name: '아직 학습 기록이 없습니다' })).toBeVisible();
  await page.goto('/#/entries/123');
  await expect(page.getByRole('heading', { name: '기록을 찾을 수 없습니다' })).toBeVisible();
  await page.goto('/#/unknown');
  await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다' })).toBeVisible();
  await page.getByRole('button', { name: '다크 모드' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('로그인 전 기록 경로를 보호하고 로그인 후 돌아오며 로그아웃하면 다시 보호한다', async ({ page }) => {
  const db = await mockSupabase(page);
  const protectedPath = '/#/entries/' + entryId + '/edit';
  await page.goto(protectedPath);
  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByRole('heading', { name: '학습 일지 로그인' })).toBeVisible();
  expect(db.entryRequests()).toBe(0);

  await page.getByRole('button', { name: '게스트로 로그인' }).click();
  await expect(page).toHaveURL(new RegExp('#/entries/' + entryId + '/edit$'));
  await expect(page.getByRole('heading', { name: '수정할 기록을 찾을 수 없습니다' })).toBeVisible();
  expect(db.entryRequests()).toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: '수정할 기록을 찾을 수 없습니다' })).toBeVisible();

  await page.getByRole('link', { name: '게스트 세션' }).click();
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await page.getByRole('button', { name: '로그아웃 확인' }).click();
  await expect(page.getByRole('heading', { name: '학습 일지 로그인' })).toBeVisible();
  const requestsBefore = db.entryRequests();
  await page.goto(protectedPath);
  await expect(page).toHaveURL(/#\/login$/);
  expect(db.entryRequests()).toBe(requestsBefore);
});

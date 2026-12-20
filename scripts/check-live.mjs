const { LIVE_URL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = process.env;

async function get(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).origin}`);
  return response;
}

const page = await get(LIVE_URL);
if (!(await page.text()).includes('한 줄씩 | 웹 개발 학습 일지')) {
  throw new Error('The public URL did not return the study journal.');
}
console.log('Public GitHub Pages HTML verified.');

const response = await get(new URL('/auth/v1/settings', VITE_SUPABASE_URL), {
  headers: { apikey: VITE_SUPABASE_PUBLISHABLE_KEY },
});
const settings = await response.json();
if (settings.external?.anonymous_users !== true || settings.disable_signup === true) {
  throw new Error('Supabase guest sign-in is disabled. Enable new users and anonymous sign-ins in Authentication → Sign In / Providers.');
}
console.log('Supabase publishable key and guest sign-in settings verified.');

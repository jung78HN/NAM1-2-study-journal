import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
let client;

export function getClient() {
  if (!url || !key) throw new Error('Supabase 연결 설정이 필요합니다. README의 환경변수 설정을 확인해 주세요.');
  client ??= createClient(url, key);
  return client;
}

export function requestMessage(error, fallback) {
  if (error?.code === 'anonymous_provider_disabled' || error?.code === 'signup_disabled') {
    return '학습 일지 연결에 필요한 Supabase 익명 로그인이 꺼져 있습니다. 운영자에게 설정 확인을 요청해 주세요.';
  }
  return error instanceof Error && (
    error.message.startsWith('Supabase 연결 설정') ||
    error.message.endsWith('주세요.')
  ) ? error.message : fallback;
}

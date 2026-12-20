import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
const columns = 'id,title,category,content,created_at';
let client;
let pendingSession;

function getClient() {
  if (!url || !key) throw new Error('Supabase 연결 설정이 필요합니다. README의 환경변수 설정을 확인해 주세요.');
  client ??= createClient(url, key);
  return client;
}

async function connect() {
  const db = getClient();
  if (!pendingSession) {
    pendingSession = (async () => {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session) {
        const { error: signInError } = await db.auth.signInAnonymously();
        if (signInError) throw signInError;
      }
      return db;
    })().finally(() => { pendingSession = undefined; });
  }
  return pendingSession;
}

function result({ data, error }) {
  if (error) throw error;
  return data;
}

export async function listEntries(signal) {
  const db = await connect();
  return result(await db.from('study_entries').select(columns)
    .order('created_at', { ascending: false }).order('id').abortSignal(signal));
}

export async function getEntry(id, signal) {
  const db = await connect();
  return result(await db.from('study_entries').select(columns).eq('id', id)
    .abortSignal(signal).maybeSingle());
}

export async function saveEntry(entry, id) {
  const db = await connect();
  const table = db.from('study_entries');
  const query = id ? table.update(entry).eq('id', id) : table.insert(entry);
  const saved = result(await query.select(columns).maybeSingle());
  if (!saved) throw new Error('저장할 기록을 찾을 수 없습니다. 목록에서 다시 열어 주세요.');
  return saved;
}

export async function removeEntry(id) {
  const db = await connect();
  const removed = result(await db.from('study_entries').delete().eq('id', id).select('id').maybeSingle());
  if (!removed) throw new Error('삭제할 기록을 찾을 수 없습니다. 목록에서 다시 확인해 주세요.');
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

import { getClient } from './supabase.js';

const columns = 'id,title,category,content,created_at';

function result({ data, error }) {
  if (error) throw error;
  return data;
}

export async function listEntries(signal) {
  const db = getClient();
  return result(await db.from('study_entries').select(columns)
    .order('created_at', { ascending: false }).order('id').abortSignal(signal));
}

export async function getEntry(id, signal) {
  const db = getClient();
  return result(await db.from('study_entries').select(columns).eq('id', id)
    .abortSignal(signal).maybeSingle());
}

export async function saveEntry(entry, id) {
  const db = getClient();
  const table = db.from('study_entries');
  const query = id ? table.update(entry).eq('id', id) : table.insert(entry);
  const saved = result(await query.select(columns).maybeSingle());
  if (!saved) throw new Error('저장할 기록을 찾을 수 없습니다. 목록에서 다시 열어 주세요.');
  return saved;
}

export async function removeEntry(id) {
  const db = getClient();
  const removed = result(await db.from('study_entries').delete().eq('id', id).select('id').maybeSingle());
  if (!removed) throw new Error('삭제할 기록을 찾을 수 없습니다. 목록에서 다시 확인해 주세요.');
}


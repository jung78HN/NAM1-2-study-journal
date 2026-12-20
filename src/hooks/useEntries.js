import { useEffect, useState } from 'react';
import { getEntry, listEntries } from '../lib/entries.js';
import { requestMessage } from '../lib/supabase.js';
import { isEntryId } from '../lib/entryRules.js';

const loading = { status: 'loading', data: null, message: '' };

export function useEntries(id, enabled = true) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    if (!enabled) return;
    if (id && !isEntryId(id)) return;

    const controller = new AbortController();
    const request = id ? getEntry(id, controller.signal) : listEntries(controller.signal);
    request.then((data) => {
      if (!controller.signal.aborted) {
        setResponse({ id, attempt, status: data === null || data.length === 0 ? 'empty' : 'success', data });
      }
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setResponse({ id, attempt, status: 'error', message: requestMessage(error, '기록을 불러오지 못했습니다. 연결 또는 Supabase 설정을 확인해 주세요.') });
      }
    });
    return () => controller.abort();
  }, [id, enabled, attempt]);

  const retry = () => setAttempt((current) => current + 1);
  if (id && !isEntryId(id)) return { status: 'empty', retry };
  const current = response?.id === id && response?.attempt === attempt ? response : loading;
  return { ...current, retry };
}

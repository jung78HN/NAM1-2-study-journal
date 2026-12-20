import { useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Category, ErrorState, PageHeading, RequestState } from '../components/ui.jsx';
import { useEntries } from '../hooks/useEntries.js';
import { removeEntry } from '../lib/entries.js';
import { requestMessage } from '../lib/supabase.js';

export function EntryDetail() {
  const { id } = useParams();
  const request = useEntries(id);
  const navigate = useNavigate();
  const { state } = useLocation();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);

  async function confirmDelete() {
    if (pending.current) return;
    pending.current = true;
    setDeleting(true);
    setMessage('');
    try {
      await removeEntry(id);
      navigate('/entries', { replace: true, state: { message: '기록을 삭제했습니다.' } });
    } catch (error) {
      setMessage(requestMessage(error, '기록을 삭제하지 못했습니다. 다시 시도해 주세요.'));
    } finally {
      pending.current = false;
      setDeleting(false);
    }
  }

  if (request.status !== 'success') return <>
    <PageHeading title="기록 상세" />
    <RequestState request={request} message="기록을 불러오는 중입니다."
      emptyTitle="기록을 찾을 수 없습니다" emptyMessage="이미 삭제되었거나 현재 세션에서 볼 수 없는 기록입니다."
      action={<Button to="/entries">목록으로</Button>} />
  </>;

  const entry = request.data;
  return <>
    <PageHeading title={entry.title} action={<Button to="/entries" tone="secondary">목록으로</Button>} />
    {state?.message && <p className="notice" role="status">{state.message}</p>}
    <article className="panel detail">
      <Category value={entry.category} />
      <p className="entry-body">{entry.content}</p>
      {!confirming && <div className="actions">
        <Button to={'/entries/' + id + '/edit'}>수정</Button>
        <Button tone="danger" onClick={() => setConfirming(true)}>삭제</Button>
      </div>}
      {confirming && <section aria-label="삭제 확인" className="delete-confirm" aria-busy={deleting}>
        <p>이 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없습니다.</p>
        {message && <ErrorState message={message} inline />}
        <div className="actions">
          <Button tone="danger" onClick={confirmDelete} disabled={deleting}>{deleting ? '삭제 중…' : '삭제 확인'}</Button>
          <Button tone="secondary" onClick={() => { setConfirming(false); setMessage(''); }} disabled={deleting}>취소</Button>
        </div>
      </section>}
    </article>
  </>;
}

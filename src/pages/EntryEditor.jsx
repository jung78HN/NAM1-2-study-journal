import { useNavigate, useParams } from 'react-router-dom';
import { Button, PageHeading, RequestState } from '../components/ui.jsx';
import { EntryForm } from '../components/EntryForm.jsx';
import { useEntries } from '../hooks/useEntries.js';
import { emptyEntry } from '../lib/entryRules.js';
import { saveEntry } from '../lib/entries.js';

export function EntryEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useEntries(id, Boolean(id));
  const back = id ? '/entries/' + id : '/entries';

  async function save(entry) {
    const saved = await saveEntry(entry, id);
    navigate('/entries/' + saved.id, { replace: true, state: { message: id ? '기록을 수정했습니다.' : '새 기록을 저장했습니다.' } });
  }

  return <>
    <PageHeading title={id ? '기록 수정' : '새 기록 쓰기'} description="제목과 학습 내용은 필수입니다." />
    {id && request.status !== 'success' ?
      <RequestState request={request} message="수정할 기록을 불러오는 중입니다."
        emptyTitle="수정할 기록을 찾을 수 없습니다" emptyMessage="목록에서 기록을 다시 선택해 주세요."
        action={<Button to="/entries">목록으로</Button>} /> :
      <EntryForm initial={id ? request.data : emptyEntry} onSave={save} cancelTo={back} />}
  </>;
}

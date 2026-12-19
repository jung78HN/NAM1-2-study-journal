import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useEntries } from '../hooks/useEntries.js';
import { categories, filterEntries } from '../lib/entryRules.js';
import { Button, EmptyState, EntryCard, Field, PageHeading, RequestState } from '../components/ui.jsx';

export function EntryList() {
  const [category, setCategory] = useState('all');
  const request = useEntries();
  const { state } = useLocation();
  const visibleEntries = useMemo(() => filterEntries(request.data ?? [], category), [request.data, category]);

  return <>
    <PageHeading title="학습 일지" description="기술별로 기록을 찾아보고 배운 내용을 복습하세요."
      action={<Button to="/entries/new">새 기록 쓰기</Button>} />
    {state?.message && <p className="notice" role="status">{state.message}</p>}
    {request.status !== 'success' ? <RequestState request={request} message="기록을 불러오는 중입니다."
      emptyTitle="아직 학습 기록이 없습니다" emptyMessage="오늘 배운 내용을 첫 기록으로 남겨 보세요."
      action={<Button to="/entries/new">첫 기록 쓰기</Button>} /> : <>
      <div className="list-toolbar">
        <Field name="filter" label="기술 필터" value={category} onChange={(event) => setCategory(event.target.value)}
          options={[{ value: 'all', label: '전체 기술' }, ...categories.map((value) => ({ value, label: value }))]} />
        <p aria-live="polite">{visibleEntries.length}개 기록</p>
      </div>
      {visibleEntries.length ? <div className="entry-grid">
        {visibleEntries.map((entry) => <EntryCard key={entry.id} entry={entry} />)}
      </div> : <EmptyState title="이 기술의 기록이 없습니다" message="전체 기술을 선택하면 모든 기록을 볼 수 있습니다."
        action={<Button tone="secondary" onClick={() => setCategory('all')}>필터 초기화</Button>} />}
    </>}
  </>;
}

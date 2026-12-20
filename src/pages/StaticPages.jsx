import { Button, EmptyState, PageHeading } from '../components/ui.jsx';

export function Home() {
  return <>
    <section className="hero">
      <p className="eyebrow">웹 개발 학습 일지</p>
      <h1>오늘 배운 것을<br />한 줄씩 남기세요.</h1>
      <p className="lead">HTML부터 React까지, 배운 내용과 다음에 확인할 점을 기록하고 다시 꺼내 보세요.</p>
      <div className="actions">
        <Button to="/entries/new">새 기록 쓰기</Button>
        <Button to="/entries" tone="secondary">일지 열기</Button>
      </div>
    </section>
    <section className="home-guide">
      <h2>오늘 배운 내용을 다시 설명해 보세요</h2>
      <p>제목, 기술, 학습 내용을 적고 저장하세요. 일지에서 기술별로 모아 보거나, 기록을 열어 보완할 수 있습니다.</p>
      <Button to="/guide" tone="secondary">이용 안내</Button>
    </section>
  </>;
}

export function Guide() {
  return <>
    <PageHeading title="이용 안내" description="처음 사용하는 분을 위한 학습 일지 작성 방법입니다." />
    <section className="panel">
      <ol className="instructions">
        <li><strong>새 기록을 씁니다.</strong> 제목과 학습 내용을 입력하고 기술을 고릅니다. 오른쪽 미리보기가 입력과 함께 바뀝니다.</li>
        <li><strong>저장한 내용을 확인합니다.</strong> 저장하면 상세 화면으로 이동합니다. 목록에서는 기술을 선택해 원하는 기록만 볼 수 있습니다.</li>
        <li><strong>기록을 다시 정리합니다.</strong> 상세 화면에서 수정하거나 삭제할 수 있습니다. 삭제하면 목록으로 돌아갑니다.</li>
      </ol>
      <p>일지를 열 때 게스트로 로그인합니다. 기록은 Supabase에 저장되며 이 브라우저에서 로그인 상태를 유지하는 동안 다시 볼 수 있습니다. 로그아웃하거나 브라우저 데이터를 지우기 전에 필요한 내용을 따로 보관하세요.</p>
      <Button to="/entries">학습 일지 열기</Button>
    </section>
  </>;
}

export function NotFound() {
  return <>
    <PageHeading title="페이지를 찾을 수 없습니다" />
    <EmptyState title="주소를 확인해 주세요" message="메뉴를 이용해 홈 또는 학습 일지로 이동할 수 있습니다."
      action={<Button to="/">홈으로</Button>} />
  </>;
}

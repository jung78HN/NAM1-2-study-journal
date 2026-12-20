import { useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../components/Auth.jsx';
import { Button, ErrorState, Loading, PageHeading } from '../components/ui.jsx';
import { getClient, requestMessage } from '../lib/supabase.js';

export function Login() {
  const { status, user, message: setupMessage } = useAuth();
  const { state } = useLocation();
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [entered, setEntered] = useState(false);
  const pending = useRef(false);
  const requestedPath = state?.returnTo;
  const returnTo = typeof requestedPath === 'string' && /^\/entries(?:\/|$)/.test(requestedPath)
    ? requestedPath : '/entries';

  async function changeSession(signOut) {
    if (pending.current) return;
    pending.current = true;
    setWorking(true);
    setMessage('');
    try {
      const auth = getClient().auth;
      const { error } = signOut ? await auth.signOut({ scope: 'local' }) : await auth.signInAnonymously();
      if (error) throw error;
      setEntered(!signOut);
      setConfirming(false);
    } catch (error) {
      setMessage(requestMessage(error, signOut ? '로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.' : '게스트 로그인을 완료하지 못했습니다. 네트워크를 확인하고 다시 시도해 주세요.'));
    } finally {
      pending.current = false;
      setWorking(false);
    }
  }

  if (status === 'loading') return <Loading message="로그인 상태를 확인하는 중입니다." />;
  if (status === 'error') return <ErrorState message={setupMessage} />;
  if (user && (entered || state?.returnTo)) return <Navigate to={returnTo} replace />;

  return <>
    <PageHeading title={user ? '게스트 세션' : '학습 일지 로그인'} />
    <section className="panel" aria-busy={working}>
      {message && <ErrorState message={message} inline />}
      {user ? <>
        <p>현재 브라우저에서 로그인되어 있습니다. 로그아웃하면 이 게스트의 기록에 다시 접근할 수 없습니다.</p>
        {confirming ? <div className="actions">
          <Button tone="danger" disabled={working} onClick={() => changeSession(true)}>{working ? '로그아웃 중…' : '로그아웃 확인'}</Button>
          <Button tone="secondary" disabled={working} onClick={() => setConfirming(false)}>취소</Button>
        </div> : <div className="actions">
          <Button to="/entries">학습 일지 열기</Button>
          <Button tone="secondary" onClick={() => setConfirming(true)}>로그아웃</Button>
        </div>}
      </> : <>
        <p>이메일 없이 게스트로 로그인해 시작하세요. 작성한 기록에 접근하려면 같은 브라우저에서 로그인 상태를 유지하세요.</p>
        <div className="actions">
          <Button disabled={working} onClick={() => changeSession(false)}>{working ? '로그인 중…' : '게스트로 로그인'}</Button>
        </div>
      </>}
    </section>
  </>;
}

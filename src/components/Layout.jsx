import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Button } from './ui.jsx';
import { useTheme } from './Theme.jsx';
import { useAuth } from './Auth.jsx';

export function Layout() {
  const { dark, toggle } = useTheme();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const main = useRef(null);

  useEffect(() => {
    main.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return <>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      main.current.focus();
    }}>본문으로 건너뛰기</a>
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/"><span aria-hidden="true">한</span> 한 줄씩</Link>
        <nav aria-label="주 메뉴">
          <NavLink to="/" end>홈</NavLink>
          <NavLink to="/entries">학습 일지</NavLink>
          <NavLink to="/guide">이용 안내</NavLink>
          <NavLink to="/login">{user ? '게스트 세션' : '로그인'}</NavLink>
        </nav>
        <Button tone="secondary" onClick={toggle} aria-pressed={dark}>다크 모드</Button>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} ref={main}>
      <div className="route" key={pathname}><Outlet /></div>
    </main>
    <footer>한 줄씩 <span>웹 개발 학습 일지</span></footer>
  </>;
}

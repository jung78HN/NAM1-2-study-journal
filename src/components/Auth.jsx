import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getClient, requestMessage } from '../lib/supabase.js';
import { ErrorState, Loading } from './ui.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ status: 'loading', user: null, message: '' });

  useEffect(() => {
    try {
      const { data } = getClient().auth.onAuthStateChange((_event, session) => {
        setAuth({ status: 'ready', user: session?.user ?? null, message: '' });
      });
      return () => data.subscription.unsubscribe();
    } catch (error) {
      setAuth({ status: 'error', user: null, message: requestMessage(error, '로그인 설정을 확인해 주세요.') });
    }
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function RequireAuth() {
  const { status, user, message } = useAuth();
  const { pathname } = useLocation();
  if (status === 'loading') return <Loading message="로그인 상태를 확인하는 중입니다." />;
  if (status === 'error') return <ErrorState message={message} />;
  if (!user) return <Navigate to="/login" replace state={{ returnTo: pathname }} />;
  return <Outlet key={user.id} />;
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './components/Theme.jsx';
import { AuthProvider, RequireAuth } from './components/Auth.jsx';
import { Layout } from './components/Layout.jsx';
import { Home, Guide, NotFound } from './pages/StaticPages.jsx';
import { EntryList } from './pages/EntryList.jsx';
import { EntryDetail } from './pages/EntryDetail.jsx';
import { EntryEditor } from './pages/EntryEditor.jsx';
import { Login } from './pages/Login.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <HashRouter>
        <AuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route element={<RequireAuth />}>
                <Route path="entries" element={<EntryList />} />
                <Route path="entries/new" element={<EntryEditor />} />
                <Route path="entries/:id" element={<EntryDetail />} />
                <Route path="entries/:id/edit" element={<EntryEditor />} />
              </Route>
              <Route path="guide" element={<Guide />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AuthProvider>
      </HashRouter>
    </ThemeProvider>
  </StrictMode>,
);

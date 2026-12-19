import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './components/Theme.jsx';
import { Layout } from './components/Layout.jsx';
import { Home, Guide, NotFound } from './pages/StaticPages.jsx';
import { EntryList } from './pages/EntryList.jsx';
import { EntryDetail } from './pages/EntryDetail.jsx';
import { EntryEditor } from './pages/EntryEditor.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="entries" element={<EntryList />} />
            <Route path="entries/new" element={<EntryEditor />} />
            <Route path="entries/:id" element={<EntryDetail />} />
            <Route path="entries/:id/edit" element={<EntryEditor />} />
            <Route path="guide" element={<Guide />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ThemeProvider>
  </StrictMode>,
);

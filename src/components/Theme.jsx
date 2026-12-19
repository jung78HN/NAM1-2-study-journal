import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('study-journal-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('study-journal-theme', dark ? 'dark' : 'light'); } catch { /* Theme still works for this visit. */ }
  }, [dark]);

  return <ThemeContext.Provider value={{ dark, toggle: () => setDark((active) => !active) }}>
    {children}
  </ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

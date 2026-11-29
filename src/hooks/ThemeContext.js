import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setActivePalette } from '../theme/colors';
import themeStorage from '../storage/themeStorage';

const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');
  useEffect(() => { let active = true; themeStorage.loadTheme().then((saved) => { if (active && saved) { setActivePalette(saved); setThemeState(saved); } }); return () => { active = false; }; }, []);
  const setTheme = (value) => { const next = value === 'dark' ? 'dark' : 'light'; setActivePalette(next); setThemeState(next); themeStorage.saveTheme(next); };
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used within ThemeProvider');
  return value;
}

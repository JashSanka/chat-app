import React, { createContext, useContext, useMemo, useState } from 'react';
import { setActivePalette } from '../theme/colors';

const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');
  const setTheme = (value) => { const next = value === 'dark' ? 'dark' : 'light'; setActivePalette(next); setThemeState(next); };
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used within ThemeProvider');
  return value;
}

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import preferenceStorage from '../storage/preferencesStorage';

const PreferencesContext = createContext(null);
export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(preferenceStorage.DEFAULT_PREFERENCES);
  useEffect(() => { let active = true; preferenceStorage.loadPreferences().then((value) => { if (active) setPreferences(value); }); return () => { active = false; }; }, []);
  const updatePreference = (key, value) => {
    setPreferences((current) => {
      const next = { ...current, [key]: Boolean(value) };
      preferenceStorage.savePreferences(next);
      return next;
    });
  };
  const contextValue = useMemo(() => ({ preferences, updatePreference }), [preferences]);
  return <PreferencesContext.Provider value={contextValue}>{children}</PreferencesContext.Provider>;
}
export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used within PreferencesProvider');
  return value;
}

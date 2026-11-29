import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import preferenceStorage from '../storage/preferencesStorage';
import lifecycle from '../utils/appLifecycle';

const PreferencesContext = createContext(null);
export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(preferenceStorage.DEFAULT_PREFERENCES);
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;
  const saveQueue = useRef(Promise.resolve());
  const persist = useCallback((snapshot) => {
    saveQueue.current = saveQueue.current.then(() => preferenceStorage.savePreferences(snapshot)).catch(() => false);
  }, []);
  useEffect(() => {
    let active = true;
    preferenceStorage.loadPreferences().then((value) => {
      if (!active) return;
      preferencesRef.current = value;
      setPreferences(value);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => lifecycle.observeAppState(AppState, { onPause: () => persist(preferencesRef.current), onResume: () => {} }), [persist]);
  const updatePreference = useCallback((key, value) => {
    const next = { ...preferencesRef.current, [key]: Boolean(value) };
    preferencesRef.current = next;
    setPreferences(next);
    persist(next);
  }, [persist]);
  const contextValue = useMemo(() => ({ preferences, updatePreference }), [preferences]);
  return <PreferencesContext.Provider value={contextValue}>{children}</PreferencesContext.Provider>;
}
export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used within PreferencesProvider');
  return value;
}

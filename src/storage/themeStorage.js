const AsyncStorage = require('@react-native-async-storage/async-storage').default;
const THEME_STORAGE_KEY = '@ping/theme-v1';

async function loadTheme(storage = AsyncStorage) {
  try {
    const value = await storage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch (error) {
    return null;
  }
}

async function saveTheme(theme, storage = AsyncStorage) {
  if (theme !== 'dark' && theme !== 'light') return false;
  try {
    await storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = { THEME_STORAGE_KEY, loadTheme, saveTheme };

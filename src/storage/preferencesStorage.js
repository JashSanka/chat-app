const AsyncStorage = require('@react-native-async-storage/async-storage').default;
const PREFERENCES_STORAGE_KEY = '@ping/preferences-v1';
const DEFAULT_PREFERENCES = Object.freeze({ messagePreviews: true, sounds: true, notificationsEnabled: false });

function normalizePreferences(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULT_PREFERENCES };
  return { messagePreviews: value.messagePreviews !== false, sounds: value.sounds !== false, notificationsEnabled: value.notificationsEnabled === true };
}

async function loadPreferences(storage = AsyncStorage) {
  try {
    const raw = await storage.getItem(PREFERENCES_STORAGE_KEY);
    return raw === null ? { ...DEFAULT_PREFERENCES } : normalizePreferences(JSON.parse(raw));
  } catch (error) {
    return { ...DEFAULT_PREFERENCES };
  }
}

async function savePreferences(value, storage = AsyncStorage) {
  try {
    await storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(normalizePreferences(value)));
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = { PREFERENCES_STORAGE_KEY, DEFAULT_PREFERENCES, normalizePreferences, loadPreferences, savePreferences };

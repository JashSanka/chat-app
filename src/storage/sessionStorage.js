const AsyncStorage = require('@react-native-async-storage/async-storage').default;
const SESSION_STORAGE_KEY = '@ping/session-v1';
const EMPTY_SESSION = Object.freeze({ drafts: {}, lastOpenedChatId: null });

function normalizeSession(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { drafts: {}, lastOpenedChatId: null };
  const drafts = {};
  if (value.drafts && typeof value.drafts === 'object' && !Array.isArray(value.drafts)) {
    for (const [id, text] of Object.entries(value.drafts)) {
      if (typeof id === 'string' && id.trim() && typeof text === 'string') drafts[id] = text.slice(0, 2000);
    }
  }
  const lastOpenedChatId = typeof value.lastOpenedChatId === 'string' && value.lastOpenedChatId.trim() ? value.lastOpenedChatId : null;
  return { drafts, lastOpenedChatId };
}

async function loadSession(storage = AsyncStorage) {
  try {
    const raw = await storage.getItem(SESSION_STORAGE_KEY);
    return raw === null ? { ...EMPTY_SESSION, drafts: {} } : normalizeSession(JSON.parse(raw));
  } catch (error) {
    return { ...EMPTY_SESSION, drafts: {} };
  }
}

async function saveSession(session, storage = AsyncStorage) {
  try {
    await storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalizeSession(session)));
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = { SESSION_STORAGE_KEY, EMPTY_SESSION, normalizeSession, loadSession, saveSession };

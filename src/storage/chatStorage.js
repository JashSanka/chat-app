const AsyncStorage = require('@react-native-async-storage/async-storage').default;

const CHAT_STORAGE_KEY = '@ping/chats-v1';

function isValidChatList(value) {
  return Array.isArray(value) && value.every((chat) => chat && typeof chat.id === 'string' && chat.id.trim().length > 0
    && typeof chat.name === 'string' && chat.name.trim().length > 0 && Number.isFinite(chat.unread) && chat.unread >= 0
    && Number.isFinite(new Date(chat.updatedAt).getTime()) && Array.isArray(chat.messages)
    && chat.messages.every((message) => message && typeof message.id === 'string'
      && (message.sender === 'me' || message.sender === 'them')
      && typeof message.text === 'string' && (message.imageUri === undefined || typeof message.imageUri === 'string')
      && Number.isFinite(new Date(message.createdAt).getTime())));
}

function normalizeChatList(value) {
  if (!Array.isArray(value)) return [];
  const seenChats = new Set();
  const chats = [];
  for (const candidate of value) {
    if (!candidate || typeof candidate.id !== 'string' || !candidate.id.trim() || typeof candidate.name !== 'string' || !candidate.name.trim() || !Array.isArray(candidate.messages) || seenChats.has(candidate.id)) continue;
    seenChats.add(candidate.id);
    const seenMessages = new Set();
    const messages = candidate.messages.filter((message) => {
      if (!message || typeof message.id !== 'string' || !message.id || seenMessages.has(message.id)
        || (message.sender !== 'me' && message.sender !== 'them') || typeof message.text !== 'string'
        || (message.imageUri !== undefined && typeof message.imageUri !== 'string')
        || !Number.isFinite(new Date(message.createdAt).getTime())) return false;
      seenMessages.add(message.id);
      return true;
    });
    messages.sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt) || left.id.localeCompare(right.id));
    const latest = messages.reduce((value, message) => !value || new Date(message.createdAt) > new Date(value) ? message.createdAt : value, null);
    const candidateUpdatedAt = Number.isFinite(new Date(candidate.updatedAt).getTime()) ? candidate.updatedAt : null;
    const updatedAt = latest && (!candidateUpdatedAt || new Date(latest) > new Date(candidateUpdatedAt)) ? latest : candidateUpdatedAt || new Date(0).toISOString();
    chats.push({ ...candidate, name: candidate.name.trim(), messages, updatedAt, unread: Number.isFinite(candidate.unread) ? Math.max(0, Math.floor(candidate.unread)) : 0 });
  }
  return chats;
}

async function loadChats(storage = AsyncStorage) {
  let raw;
  try {
    raw = await storage.getItem(CHAT_STORAGE_KEY);
  } catch (error) {
    return { status: 'unavailable', chats: null };
  }
  if (raw === null) return { status: 'missing', chats: null };
  try {
    const chats = JSON.parse(raw);
    if (!Array.isArray(chats)) return { status: 'corrupt', chats: null };
    const normalized = normalizeChatList(chats);
    if (!normalized.length && chats.length) return { status: 'corrupt', chats: null };
    return { status: isValidChatList(chats) ? 'loaded' : 'recovered', chats: normalized };
  } catch (error) {
    return { status: 'corrupt', chats: null };
  }
}

async function saveChats(chats, storage = AsyncStorage) {
  if (!isValidChatList(chats)) return false;
  let serialized;
  try {
    serialized = JSON.stringify(chats);
    if (typeof serialized !== 'string') return false;
    await storage.setItem(CHAT_STORAGE_KEY, serialized);
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = { CHAT_STORAGE_KEY, isValidChatList, normalizeChatList, loadChats, saveChats };

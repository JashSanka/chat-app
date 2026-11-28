const AsyncStorage = require('@react-native-async-storage/async-storage').default;

const CHAT_STORAGE_KEY = '@ping/chats-v1';

function isValidChatList(value) {
  return Array.isArray(value) && value.every((chat) => chat && typeof chat.id === 'string'
    && typeof chat.name === 'string' && Array.isArray(chat.messages)
    && chat.messages.every((message) => message && typeof message.id === 'string'
      && (message.sender === 'me' || message.sender === 'them')
      && typeof message.text === 'string' && Number.isFinite(new Date(message.createdAt).getTime())));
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
    return isValidChatList(chats) ? { status: 'loaded', chats } : { status: 'corrupt', chats: null };
  } catch (error) {
    return { status: 'corrupt', chats: null };
  }
}

async function saveChats(chats, storage = AsyncStorage) {
  try {
    await storage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = { CHAT_STORAGE_KEY, loadChats, saveChats };

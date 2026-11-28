import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHAT_STORAGE_KEY = '@ping/chats-v1';

function isValidChatList(value) {
  return Array.isArray(value) && value.every((chat) => chat && typeof chat.id === 'string'
    && typeof chat.name === 'string' && Array.isArray(chat.messages)
    && chat.messages.every((message) => message && typeof message.id === 'string'
      && (message.sender === 'me' || message.sender === 'them')
      && typeof message.text === 'string' && Number.isFinite(new Date(message.createdAt).getTime())));
}

export async function loadChats() {
  try {
    const raw = await AsyncStorage.getItem(CHAT_STORAGE_KEY);
    if (raw === null) return { status: 'missing', chats: null };
    const chats = JSON.parse(raw);
    return isValidChatList(chats) ? { status: 'loaded', chats } : { status: 'corrupt', chats: null };
  } catch (error) {
    return { status: 'unavailable', chats: null };
  }
}

export async function saveChats(chats) {
  try {
    await AsyncStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));
    return true;
  } catch (error) {
    return false;
  }
}

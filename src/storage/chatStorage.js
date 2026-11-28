import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHAT_STORAGE_KEY = '@ping/chats-v1';

export async function loadChats() {
  try {
    const raw = await AsyncStorage.getItem(CHAT_STORAGE_KEY);
    if (raw === null) return { status: 'missing', chats: null };
    const chats = JSON.parse(raw);
    return Array.isArray(chats) ? { status: 'loaded', chats } : { status: 'corrupt', chats: null };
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

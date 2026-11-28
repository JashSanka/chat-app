import React, { createContext, useEffect, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockChats } from '../data/mockChats';
import { chatReducer, initialChatState } from '../state/chatReducer';
const STORAGE_KEY = '@ping/chats-v1';
export const ChatContext = createContext(null);
export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, { ...initialChatState, chats: mockChats });
  const [activeChatId, setActiveChatId] = useState(null);
  const { chats, ready } = state;
  useEffect(() => { let active = true; AsyncStorage.getItem(STORAGE_KEY).then((raw) => { if (!active) return; if (raw) dispatch({ type: 'hydrate', chats: JSON.parse(raw) }); else dispatch({ type: 'ready' }); }).catch(() => { if (active) dispatch({ type: 'ready' }); }); return () => { active = false; }; }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(chats)).catch(() => {}); }, [chats, ready]);
  const markRead = (id) => { setActiveChatId(id); dispatch({ type: 'mark-read', chatId: id }); };
  const deleteMessage = (chatId, messageId) => dispatch({ type: 'delete-message', chatId, messageId });
  const clearActiveChat = (id) => setActiveChatId((current) => current === id ? null : current);
  const receiveMessage = (id, text) => {
    const normalizedText = typeof text === 'string' ? text.trim() : '';
    if (!normalizedText || !chats.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-incoming-${Math.random()}`, sender: 'them', text: normalizedText, createdAt: new Date().toISOString() };
    dispatch({ type: 'append-message', chatId: id, message, incrementUnread: activeChatId !== id });
    return true;
  };
  const sendMessage = (id, text) => {
    const normalizedText = typeof text === 'string' ? text.trim() : '';
    if (!normalizedText || !chats.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-${Math.random()}`, sender: 'me', text: normalizedText, createdAt: new Date().toISOString() };
    dispatch({ type: 'append-message', chatId: id, message });
    const replies = ['That sounds great!', 'Haha, absolutely 😊', 'I was just thinking the same thing!'];
    setTimeout(() => {
      const reply = { id: `${Date.now()}-reply-${Math.random()}`, sender: 'them', text: replies[Math.floor(Math.random() * replies.length)], createdAt: new Date().toISOString() };
      dispatch({ type: 'append-message', chatId: id, message: reply, incrementUnread: false });
    }, 1800);
    return true;
  };
  return <ChatContext.Provider value={{ chats, ready, markRead, clearActiveChat, deleteMessage, receiveMessage, sendMessage }}>{children}</ChatContext.Provider>;
}

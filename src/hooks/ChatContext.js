import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockChats } from '../data/mockChats';
const STORAGE_KEY = '@ping/chats-v1';
const ChatContext = createContext(null);
export function ChatProvider({ children }) {
  const [chats, setChats] = useState(mockChats);
  const [ready, setReady] = useState(false);
  useEffect(() => { let active = true; AsyncStorage.getItem(STORAGE_KEY).then((raw) => { if (active && raw) setChats(JSON.parse(raw)); }).catch(() => {}).finally(() => { if (active) setReady(true); }); return () => { active = false; }; }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(chats)).catch(() => {}); }, [chats, ready]);
  const markRead = (id) => setChats((current) => current.map((chat) => chat.id === id ? { ...chat, unread: 0 } : chat));
  const sendMessage = (id, text) => {
    const message = { id: `${Date.now()}-${Math.random()}`, sender: 'me', text, createdAt: new Date().toISOString() };
    setChats((current) => current.map((chat) => chat.id === id ? { ...chat, messages: [...chat.messages, message], updatedAt: message.createdAt } : chat));
    const replies = ['That sounds great!', 'Haha, absolutely 😊', 'I was just thinking the same thing!'];
    setTimeout(() => {
      const reply = { id: `${Date.now()}-reply`, sender: 'them', text: replies[Math.floor(Math.random() * replies.length)], createdAt: new Date().toISOString() };
      setChats((current) => current.map((chat) => chat.id === id ? { ...chat, messages: [...chat.messages, reply], updatedAt: reply.createdAt } : chat));
    }, 1800);
  };
  return <ChatContext.Provider value={{ chats, ready, markRead, sendMessage }}>{children}</ChatContext.Provider>;
}
export function useChats() { const value = useContext(ChatContext); if (!value) throw new Error('useChats must be used within ChatProvider'); return value; }

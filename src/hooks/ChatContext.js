import React, { createContext, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { mockChats } from '../data/mockChats';
import chatState from '../state/chatReducer';
import chatStorage from '../storage/chatStorage';
import messageText from '../utils/normalizeMessageText';
import lifecycle from '../utils/appLifecycle';
const { chatReducer, initialChatState } = chatState;
const { loadChats, saveChats } = chatStorage;
const { normalizeMessageText } = messageText;
const { observeAppState } = lifecycle;
export const ChatContext = createContext(null);
export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, { ...initialChatState, chats: mockChats });
  const activeChatIdRef = useRef(null);
  const replyTimers = useRef(new Set());
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const writeQueue = useRef(Promise.resolve());
  const { chats, ready } = state;
  const chatsRef = useRef(chats);
  chatsRef.current = chats;
  useEffect(() => { let active = true; loadChats().then((result) => { if (!active) return; if (result.status === 'loaded' || result.status === 'recovered') dispatch({ type: 'hydrate', chats: result.chats }); else dispatch({ type: 'ready' }); setPersistenceEnabled(result.status === 'loaded' || result.status === 'recovered' || result.status === 'missing'); }); return () => { active = false; }; }, []);
  useEffect(() => {
    if (!ready || !persistenceEnabled) return;
    const snapshot = chats;
    writeQueue.current = writeQueue.current.then(() => saveChats(snapshot)).catch(() => false);
  }, [chats, ready, persistenceEnabled]);
  useEffect(() => {
    if (!persistenceEnabled) return undefined;
    return observeAppState(AppState, {
      onPause: () => {
        const snapshot = chatsRef.current;
        writeQueue.current = writeQueue.current.then(() => saveChats(snapshot)).catch(() => false);
      },
      // State is local and no external source can change while the app is away.
      onResume: () => {},
    });
  }, [persistenceEnabled]);
  useEffect(() => () => { replyTimers.current.forEach(clearTimeout); replyTimers.current.clear(); }, []);
  const markRead = (id) => { activeChatIdRef.current = id; dispatch({ type: 'mark-read', chatId: id }); };
  const deleteMessage = (chatId, messageId) => dispatch({ type: 'delete-message', chatId, messageId });
  const clearConversation = (chatId) => dispatch({ type: 'clear-conversation', chatId, clearedAt: new Date().toISOString() });
  const clearActiveChat = (id) => { if (activeChatIdRef.current === id) activeChatIdRef.current = null; };
  const receiveMessage = (id, text) => {
    const normalizedText = normalizeMessageText(text);
    if (!normalizedText || !chats.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-incoming-${Math.random()}`, sender: 'them', text: normalizedText, createdAt: new Date().toISOString() };
    dispatch({ type: 'append-message', chatId: id, message, incrementUnread: activeChatIdRef.current !== id });
    return true;
  };
  const sendMessage = (id, text) => {
    const normalizedText = normalizeMessageText(text);
    if (!normalizedText || !chats.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-${Math.random()}`, sender: 'me', text: normalizedText, createdAt: new Date().toISOString() };
    dispatch({ type: 'append-message', chatId: id, message });
    dispatch({ type: 'typing-change', chatId: id, delta: 1 });
    const replies = ['That sounds great!', 'Haha, absolutely 😊', 'I was just thinking the same thing!'];
    const timer = setTimeout(() => {
      replyTimers.current.delete(timer);
      dispatch({ type: 'typing-change', chatId: id, delta: -1 });
      const reply = { id: `${Date.now()}-reply-${Math.random()}`, sender: 'them', text: replies[Math.floor(Math.random() * replies.length)], createdAt: new Date().toISOString() };
      dispatch({ type: 'append-message', chatId: id, message: reply, incrementUnread: activeChatIdRef.current !== id });
    }, 1800);
    replyTimers.current.add(timer);
    return true;
  };
  return <ChatContext.Provider value={{ chats, ready, typingByChat: state.typingByChat, markRead, clearActiveChat, deleteMessage, clearConversation, receiveMessage, sendMessage }}>{children}</ChatContext.Provider>;
}

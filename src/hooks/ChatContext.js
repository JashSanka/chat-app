import React, { createContext, useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { mockChats } from '../data/mockChats';
import chatState from '../state/chatReducer';
import chatStorage from '../storage/chatStorage';
import messageText from '../utils/normalizeMessageText';
import lifecycle from '../utils/appLifecycle';
import sessionStorage from '../storage/sessionStorage';
import messageLifecycle from '../utils/messageLifecycle';
import { usePreferences } from './PreferencesContext';
import notificationService from '../services/notificationService';
const { chatReducer, initialChatState } = chatState;
const { loadChats, saveChats } = chatStorage;
const { normalizeMessageText } = messageText;
const { observeAppState } = lifecycle;
const { loadSession, saveSession } = sessionStorage;
const { MESSAGE_STATUS, simulateDeliveryOutcome, canRetryMessage } = messageLifecycle;
const { scheduleLocalMessageNotification } = notificationService;
export const ChatContext = createContext(null);
export function ChatProvider({ children }) {
  const { preferences } = usePreferences();
  const [state, dispatch] = useReducer(chatReducer, { ...initialChatState, chats: mockChats });
  const activeChatIdRef = useRef(null);
  const replyTimers = useRef(new Set());
  const deliveryTimers = useRef(new Map());
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [lastOpenedChatId, setLastOpenedChatId] = useState(null);
  const writeQueue = useRef(Promise.resolve());
  const sessionQueue = useRef(Promise.resolve());
  const sessionRef = useRef({ drafts: {}, lastOpenedChatId: null });
  const { chats, ready } = state;
  const chatsRef = useRef(chats);
  chatsRef.current = chats;
  useEffect(() => {
    let active = true;
    Promise.all([loadChats(), loadSession()]).then(([result, session]) => {
      if (!active) return;
      if (result.status === 'loaded' || result.status === 'recovered') dispatch({ type: 'hydrate', chats: result.chats }); else dispatch({ type: 'ready' });
      setPersistenceEnabled(result.status === 'loaded' || result.status === 'recovered' || result.status === 'missing');
      sessionRef.current = session;
      setDrafts(session.drafts);
      setLastOpenedChatId(session.lastOpenedChatId);
      setSessionReady(true);
    });
    return () => { active = false; };
  }, []);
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
        if (sessionReady) sessionQueue.current = sessionQueue.current.then(() => saveSession(sessionRef.current)).catch(() => false);
      },
      // State is local and no external source can change while the app is away.
      onResume: () => {},
    });
  }, [persistenceEnabled]);
  useEffect(() => () => {
    replyTimers.current.forEach(clearTimeout);
    replyTimers.current.clear();
    deliveryTimers.current.forEach(clearTimeout);
    deliveryTimers.current.clear();
  }, []);
  const persistSession = useCallback((next) => {
    sessionRef.current = next;
    setDrafts(next.drafts);
    setLastOpenedChatId(next.lastOpenedChatId);
    sessionQueue.current = sessionQueue.current.then(() => saveSession(next)).catch(() => false);
  }, []);
  const updateDraft = useCallback((id, text) => {
    if (typeof id !== 'string' || !id || typeof text !== 'string') return;
    const nextDrafts = { ...sessionRef.current.drafts };
    if (text.trim()) nextDrafts[id] = text.slice(0, 2000);
    else delete nextDrafts[id];
    persistSession({ ...sessionRef.current, drafts: nextDrafts });
  }, [persistSession]);
  const markRead = (id) => {
    activeChatIdRef.current = id;
    dispatch({ type: 'mark-read', chatId: id });
    if (sessionRef.current.lastOpenedChatId !== id) persistSession({ ...sessionRef.current, lastOpenedChatId: id });
  };
  const deleteMessage = (chatId, messageId) => dispatch({ type: 'delete-message', chatId, messageId });
  const clearConversation = (chatId) => dispatch({ type: 'clear-conversation', chatId, clearedAt: new Date().toISOString() });
  const clearActiveChat = (id) => { if (activeChatIdRef.current === id) activeChatIdRef.current = null; };
  const receiveMessage = (id, text) => {
    const normalizedText = normalizeMessageText(text);
    if (!normalizedText || !chatsRef.current.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-incoming-${Math.random()}`, sender: 'them', text: normalizedText, createdAt: new Date().toISOString(), status: MESSAGE_STATUS.SENT };
    dispatch({ type: 'append-message', chatId: id, message, incrementUnread: activeChatIdRef.current !== id });
    scheduleLocalMessageNotification({ notifications: Notifications, chat: chatsRef.current.find((chat) => chat.id === id), message, preferences, suppressActive: true, activeChatId: activeChatIdRef.current });
    return true;
  };
  const scheduleReply = (id) => {
    dispatch({ type: 'typing-change', chatId: id, delta: 1 });
    const replies = ['That sounds great!', 'Haha, absolutely 😊', 'I was just thinking the same thing!'];
    const timer = setTimeout(() => {
      replyTimers.current.delete(timer);
      dispatch({ type: 'typing-change', chatId: id, delta: -1 });
      const reply = { id: `${Date.now()}-reply-${Math.random()}`, sender: 'them', text: replies[Math.floor(Math.random() * replies.length)], createdAt: new Date().toISOString(), status: MESSAGE_STATUS.SENT };
      dispatch({ type: 'append-message', chatId: id, message: reply, incrementUnread: activeChatIdRef.current !== id });
      scheduleLocalMessageNotification({ notifications: Notifications, chat: chatsRef.current.find((chat) => chat.id === id), message: reply, preferences, suppressActive: true, activeChatId: activeChatIdRef.current });
    }, 1200);
    replyTimers.current.add(timer);
  };
  const scheduleDelivery = (chatId, messageId) => {
    const key = `${chatId}:${messageId}`;
    if (deliveryTimers.current.has(key)) return false;
    const timer = setTimeout(() => {
      deliveryTimers.current.delete(key);
      const outcome = simulateDeliveryOutcome();
      dispatch({ type: 'update-message-status', chatId, messageId, status: outcome });
      if (outcome === MESSAGE_STATUS.SENT) scheduleReply(chatId);
    }, 600);
    deliveryTimers.current.set(key, timer);
    return true;
  };
  const retryMessage = (chatId, messageId) => {
    const key = `${chatId}:${messageId}`;
    if (deliveryTimers.current.has(key)) return false;
    const chat = chatsRef.current.find((item) => item.id === chatId);
    const message = chat?.messages.find((item) => item.id === messageId);
    if (!canRetryMessage(message)) return false;
    dispatch({ type: 'update-message-status', chatId, messageId, status: MESSAGE_STATUS.SENDING });
    return scheduleDelivery(chatId, messageId);
  };
  const sendMessage = (id, text) => {
    const normalizedText = normalizeMessageText(text);
    if (!normalizedText || !chatsRef.current.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-${Math.random()}`, sender: 'me', text: normalizedText, createdAt: new Date().toISOString(), status: MESSAGE_STATUS.SENDING };
    dispatch({ type: 'append-message', chatId: id, message });
    return scheduleDelivery(id, message.id);
  };
  const sendAttachment = (id, media) => {
    if (!media || typeof media.uri !== 'string' || !media.uri.startsWith('file://') || !chatsRef.current.some((chat) => chat.id === id)) return false;
    const message = { id: `${Date.now()}-${Math.random()}`, sender: 'me', text: '', imageUri: media.uri, imageName: media.name || 'Photo', createdAt: new Date().toISOString(), status: MESSAGE_STATUS.SENDING };
    dispatch({ type: 'append-message', chatId: id, message });
    return scheduleDelivery(id, message.id);
  };
  return <ChatContext.Provider value={{ chats, ready: ready && sessionReady, typingByChat: state.typingByChat, drafts, lastOpenedChatId, updateDraft, markRead, clearActiveChat, deleteMessage, clearConversation, receiveMessage, sendMessage, sendAttachment, retryMessage }}>{children}</ChatContext.Provider>;
}

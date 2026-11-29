import { useMemo } from 'react';
import useChats from './useChats';

export default function useMessages(chatId) {
  const { chats, typingByChat, sendMessage, deleteMessage, retryMessage } = useChats();
  const chat = chats.find((item) => item.id === chatId);
  const messages = useMemo(() => [...(chat?.messages || [])].sort((a, b) => {
    const timeDifference = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return timeDifference || String(a.id).localeCompare(String(b.id));
  }), [chat?.messages]);
  return { chat, messages, typing: (typingByChat[chatId] || 0) > 0, sendMessage, deleteMessage, retryMessage };
}

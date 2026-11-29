const initialChatState = { chats: [], ready: false, typingByChat: {} };

function chatReducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return { ...state, chats: action.chats, ready: true };
    case 'ready':
      return { ...state, ready: true };
    case 'replace':
      return { ...state, chats: action.chats };
    case 'mark-read':
      return {
        ...state,
        chats: state.chats.map((chat) => chat.id === action.chatId ? { ...chat, unread: 0 } : chat),
      };
    case 'append-message': {
      const target = state.chats.find((chat) => chat.id === action.chatId);
      if (!target || target.messages.some((message) => message.id === action.message.id)) return state;
      return {
        ...state,
        chats: state.chats.map((chat) => chat.id === action.chatId
          ? {
            ...chat,
            messages: [...chat.messages, action.message].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
            updatedAt: action.message.createdAt,
            unread: action.incrementUnread ? (chat.unread || 0) + 1 : chat.unread,
          }
          : chat),
      };
    }
    case 'update-message-status':
      return {
        ...state,
        chats: state.chats.map((chat) => chat.id !== action.chatId ? chat : {
          ...chat,
          messages: chat.messages.map((message) => message.id === action.messageId
            ? { ...message, status: action.status }
            : message),
        }),
      };
    case 'delete-message':
      return {
        ...state,
        chats: state.chats.map((chat) => {
          if (chat.id !== action.chatId) return chat;
          const messages = chat.messages.filter((message) => message.id !== action.messageId);
          const latest = messages[messages.length - 1];
          return { ...chat, messages, updatedAt: latest?.createdAt || chat.updatedAt };
        }),
      };
    case 'clear-conversation':
      return {
        ...state,
        chats: state.chats.map((chat) => chat.id === action.chatId
          ? { ...chat, messages: [], unread: 0, updatedAt: action.clearedAt }
          : chat),
      };
    case 'typing-change': {
      const pending = Math.max(0, (state.typingByChat[action.chatId] || 0) + action.delta);
      return { ...state, typingByChat: { ...state.typingByChat, [action.chatId]: pending } };
    }
    default:
      return state;
  }
}

module.exports = { chatReducer, initialChatState };

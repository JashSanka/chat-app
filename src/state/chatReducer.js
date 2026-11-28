export const initialChatState = { chats: [], ready: false };

export function chatReducer(state, action) {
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
    case 'append-message':
      return {
        ...state,
        chats: state.chats.map((chat) => chat.id === action.chatId
          ? { ...chat, messages: [...chat.messages, action.message], updatedAt: action.message.createdAt }
          : chat),
      };
    default:
      return state;
  }
}

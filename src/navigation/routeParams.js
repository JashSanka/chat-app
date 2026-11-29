function resolveConversationParams(params) {
  if (!params || typeof params !== 'object' || typeof params.chatId !== 'string') return null;
  const chatId = params.chatId.trim();
  if (!chatId || chatId.length > 128) return null;
  const name = typeof params.name === 'string' ? params.name.trim().slice(0, 100) : '';
  return { chatId, name: name || undefined };
}

function findConversation(params, chats) {
  const resolved = resolveConversationParams(params);
  if (!resolved || !Array.isArray(chats)) return null;
  return chats.find((chat) => chat.id === resolved.chatId) || null;
}

module.exports = { resolveConversationParams, findConversation };

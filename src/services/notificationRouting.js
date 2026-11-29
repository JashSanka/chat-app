const { resolveConversationParams, findConversation } = require('../navigation/routeParams');

function resolveNotificationConversation(response, chats) {
  const data = response?.notification?.request?.content?.data;
  const params = resolveConversationParams(data);
  const chat = findConversation(params, chats);
  return chat ? { chatId: chat.id, name: chat.name } : null;
}

module.exports = { resolveNotificationConversation };

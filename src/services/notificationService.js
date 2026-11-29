const scheduledMessageIds = new Set();

async function requestLocalNotificationPermission(notifications) {
  try {
    let permission = await notifications.getPermissionsAsync();
    if (permission.granted) return { status: 'granted', permission };
    if (!permission.canAskAgain) return { status: 'blocked', permission };
    permission = await notifications.requestPermissionsAsync();
    return permission.granted ? { status: 'granted', permission } : { status: permission.canAskAgain ? 'denied' : 'blocked', permission };
  } catch (error) {
    return { status: 'unavailable', error };
  }
}

async function scheduleLocalMessageNotification({ notifications, chat, message, preferences, suppressActive = false, activeChatId = null }) {
  if (!preferences?.notificationsEnabled) return { status: 'disabled' };
  if (suppressActive && chat?.id === activeChatId) return { status: 'active-conversation' };
  if (!chat?.id || !message?.id || scheduledMessageIds.has(message.id)) return { status: 'duplicate-or-invalid' };
  let reserved = false;
  try {
    scheduledMessageIds.add(message.id);
    reserved = true;
    const permission = await notifications.getPermissionsAsync();
    if (!permission.granted) {
      scheduledMessageIds.delete(message.id);
      return { status: 'permission-unavailable' };
    }
    const preview = typeof message.text === 'string' && message.text.trim() ? message.text.trim() : 'Shared a photo';
    const identifier = await notifications.scheduleNotificationAsync({
      content: {
        title: chat.name || 'New message',
        body: preferences.messagePreviews === false ? 'New message' : preview,
        data: { chatId: chat.id, messageId: message.id },
        sound: preferences.sounds === false ? false : 'default',
      },
      trigger: null,
    });
    return { status: 'scheduled', identifier };
  } catch (error) {
    if (reserved) scheduledMessageIds.delete(message.id);
    return { status: 'error', error };
  }
}

function resetScheduledMessagesForTests() { scheduledMessageIds.clear(); }

module.exports = { requestLocalNotificationPermission, scheduleLocalMessageNotification, resetScheduledMessagesForTests };

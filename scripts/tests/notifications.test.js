const test = require('node:test');
const assert = require('node:assert/strict');
const { requestLocalNotificationPermission, scheduleLocalMessageNotification, resetScheduledMessagesForTests } = require('../../src/services/notificationService');

test.beforeEach(() => resetScheduledMessagesForTests());

test('notification permission is requested only while permission can be asked again', async () => {
  let requests = 0;
  const alreadyGranted = { async getPermissionsAsync() { return { granted: true, canAskAgain: true }; }, async requestPermissionsAsync() { requests += 1; } };
  assert.equal((await requestLocalNotificationPermission(alreadyGranted)).status, 'granted');
  assert.equal(requests, 0);
  const denied = { async getPermissionsAsync() { return { granted: false, canAskAgain: true }; }, async requestPermissionsAsync() { requests += 1; return { granted: false, canAskAgain: false }; } };
  assert.equal((await requestLocalNotificationPermission(denied)).status, 'blocked');
  assert.equal(requests, 1);
  const blocked = { async getPermissionsAsync() { return { granted: false, canAskAgain: false }; }, async requestPermissionsAsync() { requests += 1; } };
  assert.equal((await requestLocalNotificationPermission(blocked)).status, 'blocked');
  assert.equal(requests, 1);
});

test('local notification includes contact, preview, conversation ID, and sound preference', async () => {
  let request;
  const notifications = { async getPermissionsAsync() { return { granted: true }; }, async scheduleNotificationAsync(value) { request = value; return 'notification-1'; } };
  const result = await scheduleLocalMessageNotification({ notifications, chat: { id: 'maya', name: 'Maya Chen' }, message: { id: 'm1', text: 'See you soon' }, preferences: { notificationsEnabled: true, messagePreviews: true, sounds: true } });
  assert.equal(result.status, 'scheduled');
  assert.equal(request.content.title, 'Maya Chen');
  assert.equal(request.content.body, 'See you soon');
  assert.equal(request.content.data.chatId, 'maya');
  assert.equal(request.content.sound, 'default');
  assert.equal(request.trigger, null);
});

test('notification preferences can hide previews and disable sound', async () => {
  let request;
  const notifications = { async getPermissionsAsync() { return { granted: true }; }, async scheduleNotificationAsync(value) { request = value; return 'notification-2'; } };
  await scheduleLocalMessageNotification({ notifications, chat: { id: 'leo', name: 'Leo' }, message: { id: 'm2', text: 'Secret text' }, preferences: { notificationsEnabled: true, messagePreviews: false, sounds: false } });
  assert.equal(request.content.body, 'New message');
  assert.equal(request.content.sound, false);
});

test('disabled, denied, duplicate, and unavailable notifications do not crash', async () => {
  let schedules = 0;
  const notifications = { async getPermissionsAsync() { return { granted: false }; }, async scheduleNotificationAsync() { schedules += 1; } };
  const payload = { notifications, chat: { id: 'maya', name: 'Maya' }, message: { id: 'm3', text: 'Hi' }, preferences: { notificationsEnabled: false } };
  assert.equal((await scheduleLocalMessageNotification(payload)).status, 'disabled');
  assert.equal((await scheduleLocalMessageNotification({ ...payload, preferences: { notificationsEnabled: true } })).status, 'permission-unavailable');
  assert.equal(schedules, 0);
  const broken = { async getPermissionsAsync() { throw new Error('native module unavailable'); } };
  assert.equal((await scheduleLocalMessageNotification({ ...payload, notifications: broken, preferences: { notificationsEnabled: true } })).status, 'error');
});

test('open conversations suppress local notifications without consuming the message id', async () => {
  let schedules = 0;
  const notifications = { async getPermissionsAsync() { return { granted: true }; }, async scheduleNotificationAsync() { schedules += 1; return 'n'; } };
  const args = { notifications, chat: { id: 'maya', name: 'Maya' }, message: { id: 'active-1', text: 'Hello' }, preferences: { notificationsEnabled: true, messagePreviews: true }, suppressActive: true, activeChatId: 'maya' };
  assert.equal((await scheduleLocalMessageNotification(args)).status, 'active-conversation');
  assert.equal((await scheduleLocalMessageNotification({ ...args, activeChatId: null })).status, 'scheduled');
  assert.equal(schedules, 1);
});

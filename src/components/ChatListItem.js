import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Avatar from './Avatar';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useTheme } from '../hooks/ThemeContext';
import formatTime from '../utils/formatTime';
function ChatListItem({ chat, navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const lastMessage = chat.messages.at(-1);
  const onPress = useCallback(() => navigation.navigate('Conversation', { chatId: chat.id, name: chat.name }), [chat.id, chat.name, navigation]);
  return <Pressable onPress={onPress} style={styles.row} accessibilityRole="button" accessibilityLabel={`Open chat with ${chat.name}`}>
    <Avatar name={chat.name} size={54} /><View style={styles.copy}><View style={styles.top}><Text numberOfLines={1} style={styles.name}>{chat.name}</Text><Text style={styles.time}>{formatTime(chat.updatedAt)}</Text></View><View style={styles.bottom}><Text numberOfLines={1} style={styles.preview}>{lastMessage?.imageUri ? 'Photo' : lastMessage?.text || 'Start a conversation'}</Text>{chat.unread ? <View style={styles.badge}><Text style={styles.badgeText}>{chat.unread}</Text></View> : null}</View></View>
  </Pressable>;
}
export default memo(ChatListItem);
const makeStyles = () => StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 14 }, copy: { flex: 1, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, paddingBottom: 13 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }, name: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 }, time: { color: colors.muted, fontSize: 11 }, bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, preview: { color: colors.muted, fontSize: 14, flex: 1, marginRight: 8 }, badge: { minWidth: 21, height: 21, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }, badgeText: { color: colors.white, fontWeight: '700', fontSize: 11 } });

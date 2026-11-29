import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';

export default function MessageBubble({ message, onDelete, onRetry }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const own = message.sender === 'me';
  const status = message.status || 'sent';
  const confirmDelete = () => Alert.alert('Delete message?', 'This message will be removed from this conversation.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: onDelete }]);
  return <View style={[styles.row, own ? styles.own : styles.theirs]}><View style={styles.messageColumn}><Pressable onLongPress={confirmDelete} accessibilityRole="button" accessibilityLabel="Hold to delete message"><View style={[styles.bubble, own ? styles.outgoing : styles.incoming]}><Text style={[styles.text, own && styles.white]}>{message.text}</Text><View style={styles.meta}><Text style={[styles.time, own && styles.timeOwn]}>{new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>{own ? <Text accessibilityLabel={`Message ${status}`} style={[styles.status, status === 'failed' && styles.failed]}>{status}</Text> : null}</View></View></Pressable>{own && status === 'failed' && onRetry ? <Pressable onPress={onRetry} style={styles.retry} accessibilityRole="button" accessibilityLabel="Retry sending message"><Text style={styles.retryText}>Retry</Text></Pressable> : null}</View></View>;
}

const makeStyles = () => StyleSheet.create({ row: { width: '100%', marginVertical: 4, flexDirection: 'row' }, own: { justifyContent: 'flex-end' }, theirs: { justifyContent: 'flex-start' }, messageColumn: { maxWidth: '86%', alignItems: 'flex-end' }, bubble: { maxWidth: '100%', borderRadius: 18, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7 }, outgoing: { backgroundColor: colors.outgoing, borderBottomRightRadius: 5 }, incoming: { backgroundColor: colors.incoming, borderBottomLeftRadius: 5, alignSelf: 'flex-start' }, text: { color: colors.text, fontSize: 15, lineHeight: 21 }, white: { color: colors.white }, meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 6, marginTop: 4 }, time: { color: colors.muted, fontSize: 10 }, timeOwn: { color: '#DDD8FF' }, status: { color: '#DDD8FF', fontSize: 9, textTransform: 'capitalize' }, failed: { color: '#FFD0D0', fontWeight: '700' }, retry: { paddingVertical: 5, paddingHorizontal: 8 }, retryText: { color: colors.primary, fontSize: 12, fontWeight: '700' } });

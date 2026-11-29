import React, { useMemo, useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
export default function MessageInput({ onSend }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const [text, setText] = useState('');
  const submit = () => { const value = text.trim(); if (!value) return; if (onSend(value) !== false) setText(''); };
  return <View style={styles.wrap}><TextInput value={text} onChangeText={setText} placeholder="Write a message..." placeholderTextColor={colors.muted} multiline maxLength={2000} style={styles.input} accessibilityLabel="Message"/><Pressable onPress={submit} disabled={!text.trim()} style={[styles.send, !text.trim() && styles.disabled]} accessibilityRole="button" accessibilityLabel="Send message"><Text style={styles.arrow}>↑</Text></Pressable></View>;
}
const makeStyles = () => StyleSheet.create({ wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, padding: 12, backgroundColor: colors.background }, input: { flex: 1, maxHeight: 110, minHeight: 46, backgroundColor: colors.surface, borderRadius: 22, paddingHorizontal: 17, paddingTop: 13, paddingBottom: 12, color: colors.text, fontSize: 15 }, send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, disabled: { opacity: 0.45 }, arrow: { fontSize: 23, lineHeight: 27, color: colors.white, fontWeight: '700' } });

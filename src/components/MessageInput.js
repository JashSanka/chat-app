import React, { useEffect, useMemo, useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
import { MAX_MESSAGE_LENGTH } from '../utils/normalizeMessageText';
export default function MessageInput({ onSend, onAttach, draft = '', onDraftChange }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const [text, setText] = useState(draft);
  useEffect(() => { setText(draft); }, [draft]);
  useEffect(() => {
    if (!onDraftChange) return undefined;
    const timer = setTimeout(() => onDraftChange(text), 300);
    return () => clearTimeout(timer);
  }, [text, onDraftChange]);
  const submit = () => { const value = text.trim(); if (!value) return; if (onSend(value) !== false) { setText(''); onDraftChange?.(''); } };
  const canSend = Boolean(text.trim());
  return <View style={styles.wrap}>{onAttach ? <Pressable onPress={onAttach} style={styles.attach} accessibilityRole="button" accessibilityLabel="Attach an image"><Text style={styles.attachText}>＋</Text></Pressable> : null}<TextInput value={text} onChangeText={setText} placeholder="Write a message..." placeholderTextColor={colors.muted} multiline maxLength={MAX_MESSAGE_LENGTH} textAlignVertical="top" blurOnSubmit={false} style={styles.input} accessibilityLabel="Message" accessibilityHint="Messages can contain up to 2000 characters"/><Pressable onPress={submit} disabled={!canSend} style={[styles.send, !canSend && styles.disabled]} accessibilityRole="button" accessibilityLabel="Send message"><Text style={styles.arrow}>↑</Text></Pressable></View>;
}
const makeStyles = () => StyleSheet.create({ wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, backgroundColor: colors.background }, input: { flex: 1, maxHeight: 110, minHeight: 46, backgroundColor: colors.surface, borderRadius: 22, paddingHorizontal: 15, paddingTop: 13, paddingBottom: 12, color: colors.text, fontSize: 15 }, send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, attach: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' }, attachText: { fontSize: 25, color: colors.primary, lineHeight: 29 }, disabled: { opacity: 0.45 }, arrow: { fontSize: 23, lineHeight: 27, color: colors.white, fontWeight: '700' } });

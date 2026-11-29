import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
export default function EmptyState({ title = 'No conversations yet', message = 'When you start chatting, your messages will appear here.' }) { const { theme } = useTheme(); const styles = useMemo(() => makeStyles(), [theme]); return <View style={styles.wrap}><Text style={styles.icon}>✦</Text><Text style={styles.title}>{title}</Text><Text style={styles.message}>{message}</Text></View>; }
const makeStyles = () => StyleSheet.create({ wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }, icon: { fontSize: 36, color: colors.primary, marginBottom: 12 }, title: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 7 }, message: { textAlign: 'center', color: colors.muted, lineHeight: 21 } });

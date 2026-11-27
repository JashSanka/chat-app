import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
export default function EmptyState({ title = 'No conversations yet', message = 'When you start chatting, your messages will appear here.' }) { return <View style={styles.wrap}><Text style={styles.icon}>✦</Text><Text style={styles.title}>{title}</Text><Text style={styles.message}>{message}</Text></View>; }
const styles = StyleSheet.create({ wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }, icon: { fontSize: 36, color: colors.primary, marginBottom: 12 }, title: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 7 }, message: { textAlign: 'center', color: colors.muted, lineHeight: 21 } });

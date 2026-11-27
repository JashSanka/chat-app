import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
export default function SearchBar({ value, onChangeText }) { return <View style={styles.wrap}><Text style={styles.icon}>⌕</Text><TextInput value={value} onChangeText={onChangeText} placeholder="Search conversations" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Search conversations" /></View>; }
const styles = StyleSheet.create({ wrap: { height: 48, flexDirection: 'row', alignItems: 'center', backgroundColor: '#EEEFF4', borderRadius: 15, paddingHorizontal: 14, marginVertical: 20 }, icon: { fontSize: 24, color: colors.muted, marginRight: 8 }, input: { flex: 1, fontSize: 14, color: colors.text } });

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
const palette = ['#E8DDF8', '#F6E3D7', '#DDEFE8', '#F3E6B8', '#DCE7F7'];
export default function Avatar({ name = '', size = 52 }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const backgroundColor = palette[(name.charCodeAt(0) || 0) % palette.length];
  return <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}><Text style={[styles.initials, { fontSize: size * 0.32 }]}>{initials || '?'}</Text></View>;
}
const styles = StyleSheet.create({ avatar: { alignItems: 'center', justifyContent: 'center' }, initials: { color: '#34324A', fontWeight: '700' } });

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { ThemeProvider, useTheme } from '../hooks/ThemeContext';
import { View } from 'react-native';
import { PreferencesProvider } from '../hooks/PreferencesContext';
import { ChatProvider } from '../hooks/ChatContext';
import { ROUTES } from './routes';
import ContactsScreen from '../screens/ContactsScreen';
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  return <PreferencesProvider><ThemeProvider><ChatProvider><ThemeHost /></ChatProvider></ThemeProvider></PreferencesProvider>;
}

function ThemeHost() {
  const { theme } = useTheme();
  return <View style={{ flex: 1, backgroundColor: theme === 'dark' ? '#11121A' : '#F6F7FB' }}><NavigationContainer><Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name={ROUTES.CHATS} component={ChatListScreen}/><Stack.Screen name={ROUTES.CONTACTS} component={ContactsScreen}/><Stack.Screen name={ROUTES.CONVERSATION} component={ChatScreen}/><Stack.Screen name={ROUTES.PROFILE} component={ProfileScreen}/><Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen}/></Stack.Navigator></NavigationContainer></View>;
}

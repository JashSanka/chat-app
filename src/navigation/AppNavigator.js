import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { ChatProvider } from '../hooks/ChatContext';
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  return <ChatProvider><NavigationContainer><Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name="Chats" component={ChatListScreen}/><Stack.Screen name="Conversation" component={ChatScreen}/><Stack.Screen name="Profile" component={ProfileScreen}/><Stack.Screen name="Settings" component={SettingsScreen}/></Stack.Navigator></NavigationContainer></ChatProvider>;
}

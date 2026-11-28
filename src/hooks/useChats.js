import { useContext } from 'react';
import { ChatContext } from './ChatContext';

export default function useChats() {
  const value = useContext(ChatContext);
  if (!value) throw new Error('useChats must be used within ChatProvider');
  return value;
}

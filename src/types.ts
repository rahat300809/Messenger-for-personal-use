export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  email: string;
  status?: 'online' | 'offline';
  lastSeen?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName?: string;    // display name at time of send
  senderPhotoURL?: string; // photo URL at time of send
  text: string;
  timestamp: any; // Firebase Timestamp
  type: 'text' | 'image' | 'system';
}

export interface Chat {
  id: string;
  participantIds: string[];
  lastMessage?: {
    text: string;
    senderId: string;
    timestamp: any;
  };
  createdAt: any;
  type: 'dm' | 'group';
  displayName?: string; // Derived for UI
  photoURL?: string; // Derived for UI
  groupName?: string; // Used for group chats
  typingState?: Record<string, boolean>; // Legacy
  draftMessages?: Record<string, string>; // Live text
}

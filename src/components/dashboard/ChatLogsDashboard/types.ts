export interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  content: string;
  createdAt: string;
}

export interface GuestSession {
  sessionId: string;
  lastActive: string;
  messages: ChatMessage[];
}

export interface UserSession {
  sessionId: string;
  lastActive: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string;
  };
  messages: ChatMessage[];
}


export type Role = 'user' | 'assistant';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
  status: 'sent' | 'read';
}

export interface ChatHistory {
  messages: Message[];
}

import { api } from '@/lib/api/client'

export interface ApiChatMessage {
  id: number
  sender: string
  message: string
  timestamp: string
}

export interface ApiConversation {
  id: string
  profile: string
  username: string
  fullName: string
  title: string
  messages: ApiChatMessage[]
}

export interface NewConversationInput {
  fullName: string
  username?: string
  title?: string
  profile?: string
}

export const chatsApi = {
  conversations: () =>
    api.get<ApiConversation[]>('/chats/conversations'),
  createConversation: (input: NewConversationInput) =>
    api.post<ApiConversation>('/chats/conversations', input),
  sendMessage: (id: string, message: string, sender?: string) =>
    api.post<ApiChatMessage>(`/chats/conversations/${id}/messages`, {
      message,
      sender,
    }),
}

import create from 'zustand';

interface Chat {
  id: number;
  user1_id: number;
  user2_id: number;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: number;
}

interface ChatStore {
  chats: Chat[];
  currentChat: Chat | null;
  loadChats: () => Promise<void>;
  selectChat: (chatId: number) => void;
  addChat: (chat: Chat) => void;
  updateChatUnread: (chatId: number, count: number) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  chats: [],
  currentChat: null,

  loadChats: async () => {
    try {
      // TODO: Fetch from backend
      set({ chats: [] });
    } catch (error) {
      console.error('Load chats error:', error);
    }
  },

  selectChat: (chatId: number) => {
    set((state) => ({
      currentChat: state.chats.find((c) => c.id === chatId) || null,
    }));
  },

  addChat: (chat: Chat) => {
    set((state) => ({
      chats: [chat, ...state.chats],
    }));
  },

  updateChatUnread: (chatId: number, count: number) => {
    set((state) => ({
      chats: state.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: count } : c)),
    }));
  },
}));

import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  
  setUser: (user) => set({ user }),
  setToken: (token) => {
    localStorage.setItem('token', token);
    set({ token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  clearAuth: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

export const useEventStore = create((set) => ({
  events: [],
  currentEvent: null,
  setEvents: (events) => set({ events }),
  setCurrentEvent: (event) => set({ currentEvent: event }),
  addEvent: (event) => set((state) => ({ events: [...state.events, event] })),
  updateEvent: (id, updatedEvent) =>
    set((state) => ({
      events: state.events.map((e) => (e._id === id ? updatedEvent : e)),
    })),
  removeEvent: (id) =>
    set((state) => ({ events: state.events.filter((e) => e._id !== id) })),
}));

export const useResourceStore = create((set) => ({
  resources: [],
  currentResource: null,
  setResources: (resources) => set({ resources }),
  setCurrentResource: (resource) => set({ currentResource: resource }),
  addResource: (resource) => set((state) => ({ resources: [...state.resources, resource] })),
  updateResource: (id, updatedResource) =>
    set((state) => ({
      resources: state.resources.map((r) => (r._id === id ? updatedResource : r)),
    })),
  removeResource: (id) =>
    set((state) => ({ resources: state.resources.filter((r) => r._id !== id) })),
}));
export const useUIStore = create((set) => ({
  isLoading: false,
  isModalOpen: false,
  modalContent: null,
  notification: null,
  error: null,
  
  setLoading: (loading) => set({ isLoading: loading }),
  openModal: (content) => set({ isModalOpen: true, modalContent: content }),
  closeModal: () => set({ isModalOpen: false, modalContent: null }),
  setNotification: (notification) => set({ notification }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

export const useUserStore = create((set) => ({
  currentUser: null,
  users: [],
  userProfile: null,
  
  setCurrentUser: (user) => set({ currentUser: user }),
  setUsers: (users) => set({ users }),
  setUserProfile: (profile) => set({ userProfile: profile }),
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),
  updateUser: (id, updatedUser) =>
    set((state) => ({
      users: state.users.map((u) => (u._id === id ? updatedUser : u)),
    })),
  removeUser: (id) =>
    set((state) => ({ users: state.users.filter((u) => u._id !== id) })),
}));

export const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  
  setNotifications: (notifications) => set({ notifications }),
  setUnreadCount: (count) => set({ unreadCount: count }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n._id !== id),
    })),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));

export const useBookingStore = create((set) => ({
  bookings: [],
  currentBooking: null,
  
  setBookings: (bookings) => set({ bookings }),
  setCurrentBooking: (booking) => set({ currentBooking: booking }),
  addBooking: (booking) => set((state) => ({ bookings: [...state.bookings, booking] })),
  updateBooking: (id, updatedBooking) =>
    set((state) => ({
      bookings: state.bookings.map((b) => (b._id === id ? updatedBooking : b)),
    })),
  removeBooking: (id) =>
    set((state) => ({ bookings: state.bookings.filter((b) => b._id !== id) })),
}));

export const useMessageStore = create((set) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    })),
  removeConversation: (id) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c._id !== id),
    })),
}));

export const useAdminStore = create((set) => ({
  pendingEvents: [],
  pendingBookings: [],
  activityLog: [],
  systemStats: null,
  
  setPendingEvents: (events) => set({ pendingEvents: events }),
  setPendingBookings: (bookings) => set({ pendingBookings: bookings }),
  setActivityLog: (log) => set({ activityLog: log }),
  setSystemStats: (stats) => set({ systemStats: stats }),
  removePendingEvent: (id) =>
    set((state) => ({
      pendingEvents: state.pendingEvents.filter((e) => e._id !== id),
    })),
  removePendingBooking: (id) =>
    set((state) => ({
      pendingBookings: state.pendingBookings.filter((b) => b._id !== id),
    })),
}));
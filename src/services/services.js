import api from './api.js';

export const authService = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  requestOTP: (email) => api.post('/auth/request-otp', { email }),
  verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
  getCurrentUser: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post('/auth/refresh-token'),
  updatePassword: (oldPassword, newPassword) => 
    api.post('/auth/change-password', { oldPassword, newPassword }),
  requestPasswordReset: (email) => api.post('/auth/request-password-reset', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

export const eventService = {
  getEvents: (filters) => api.get('/events', { params: filters }),
  getEventById: (id) => api.get(`/events/${id}`),
  createEvent: (eventData) => api.post('/events', eventData),
  updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
  approveEvent: (id) => api.post(`/events/${id}/approve`),
  rejectEvent: (id, reason) => api.post(`/events/${id}/reject`, { reason }),
  registerParticipant: (id) => api.post(`/events/${id}/register`),
  deleteEvent: (id) => api.delete(`/events/${id}`),
};

export const resourceService = {
  getResources: (filters) => api.get('/resources', { params: filters }),
  getResourceById: (id) => api.get(`/resources/${id}`),
  createResource: (resourceData) => api.post('/resources', resourceData),
  updateResource: (id, resourceData) => api.put(`/resources/${id}`, resourceData),
  deleteResource: (id) => api.delete(`/resources/${id}`),
  bookResource: (id, bookingData) => api.post(`/resources/${id}/book`, bookingData),
  getResourceBookings: (id) => api.get(`/resources/${id}/bookings`),
};

export const userService = {
  getUserProfile: (id) => api.get(`/users/${id}`),
  updateUserProfile: (id, userData) => api.put(`/users/${id}`, userData),
  updateProfileVisibility: (id, visibilityData) => api.put(`/users/${id}/visibility`, visibilityData),
  getAllUsers: (filters) => api.get('/users', { params: filters }),
  joinClub: (clubId) => api.post('/users/club/join', { clubId }),
  leaveClub: (clubId) => api.post('/users/club/leave', { clubId }),
  uploadAvatar: (userId, formData) => api.post(`/users/${userId}/avatar`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getUserActivities: (userId) => api.get(`/users/${userId}/activities`),
};

export const bookingService = {
  getBookings: (filters) => api.get('/bookings', { params: filters }),
  getUserBookings: (filters) => api.get('/bookings/my-bookings', { params: filters }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  createBooking: (bookingData) => api.post('/bookings', bookingData),
  updateBooking: (id, bookingData) => api.put(`/bookings/${id}`, bookingData),
  deleteBooking: (id) => api.delete(`/bookings/${id}`),
  approveBooking: (id) => api.post(`/bookings/${id}/approve`),
  rejectBooking: (id, reason) => api.post(`/bookings/${id}/reject`, { reason }),
  cancelBooking: (id) => api.post(`/bookings/${id}/cancel`),
  checkAvailability: (resourceId, startDate, endDate) => 
    api.get('/resources/availability', { params: { resourceId, startDate, endDate } }),
};

export const notificationService = {
  getNotifications: (filters) => api.get('/notifications', { params: filters }),
  getUnreadCount: () => api.get('/notifications/unread'),
  markAsRead: (notificationId) => api.patch(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  deleteNotification: (notificationId) => api.delete(`/notifications/${notificationId}`),
};


export const adminService = {
  getUsers: (filters) => api.get('/admin/users', { params: filters }),
  updateUser: (userId, userData) => api.put(`/admin/users/${userId}`, userData),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  banUser: (userId) => api.post(`/admin/users/${userId}/ban`),
  unbanUser: (userId) => api.post(`/admin/users/${userId}/unban`),
  getPendingEvents: (filters) => api.get('/admin/events/pending', { params: filters }),
  approveEvent: (eventId) => api.post(`/admin/events/${eventId}/approve`),
  rejectEvent: (eventId, reason) => api.post(`/admin/events/${eventId}/reject`, { reason }),
  getPendingBookings: (filters) => api.get('/admin/bookings/pending', { params: filters }),
  approveBooking: (bookingId) => api.post(`/admin/bookings/${bookingId}/approve`),
  rejectBooking: (bookingId, reason) => api.post(`/admin/bookings/${bookingId}/reject`, { reason }),
  getActivityLog: (filters) => api.get('/admin/activity-log', { params: filters }),
  getSystemStats: () => api.get('/admin/system-stats'),
};

export const messagingService = {
  getConversations: (filters) => api.get('/messaging/chats', { params: filters }),
  createConversation: (userId) => api.post('/messaging/chats/direct', { userId }),
  getMessages: (chatId, filters) => api.get(`/messaging/chats/${chatId}/messages`, { params: filters }),
  sendMessage: (chatId, content) => api.post(`/messaging/chats/${chatId}/messages`, { content }),
  editMessage: (messageId, content) => api.patch(`/messaging/messages/${messageId}`, { content }),
  deleteMessage: (messageId) => api.delete(`/messaging/messages/${messageId}`),
  markMessageAsRead: (messageId) => api.patch(`/messaging/messages/${messageId}/read`),
  searchMessages: (query, chatId) => api.get('/messaging/search', { params: { query, chatId } }),
  createGroupChat: (groupData) => api.post('/messaging/chats/group', groupData),
  addMemberToChat: (chatId, userId, role) => api.post(`/messaging/group-chats/${chatId}/members`, { userId, role }),
  removeMemberFromChat: (chatId, userId) => api.delete(`/messaging/group-chats/${chatId}/members/${userId}`),
};

export const collaborationService = {
  createCollaboration: (collaborationData) => api.post('/collaboration/events', collaborationData),
  getCollaboration: (eventId) => api.get(`/collaboration/events/${eventId}`),
  addClubToCollaboration: (eventId, clubData) => api.post(`/collaboration/events/${eventId}/clubs`, clubData),
  removeClubFromCollaboration: (eventId, clubId) => api.delete(`/collaboration/events/${eventId}/clubs/${clubId}`),
  assignRole: (eventId, roleData) => api.post(`/collaboration/events/${eventId}/roles`, roleData),
  updateRole: (eventId, roleId, permissions) => api.patch(`/collaboration/events/${eventId}/roles/${roleId}`, { permissions }),
  logContribution: (eventId, contributionData) => api.post(`/collaboration/events/${eventId}/contributions`, contributionData),
  getCollaborationAnalytics: (eventId) => api.get(`/collaboration/events/${eventId}/analytics`),
  getAuditLog: (eventId, filters) => api.get(`/collaboration/events/${eventId}/audit-log`, { params: filters })
};

export const clubService = {
  getAllClubs: (filters) => api.get('/clubs', { params: filters }),
  getClubById: (id) => api.get(`/clubs/${id}`),
  createClub: (clubData) => api.post('/clubs', clubData),
  updateClub: (id, clubData) => api.put(`/clubs/${id}`, clubData),
  deleteClub: (id) => api.delete(`/clubs/${id}`),
  getClubMembers: (id) => api.get(`/clubs/${id}/members`),
  addMember: (clubId, userId, role) => api.post(`/clubs/${clubId}/members`, { userId, role }),
  removeMember: (clubId, userId) => api.delete(`/clubs/${clubId}/members/${userId}`),
  updateMemberRole: (clubId, userId, role) => api.patch(`/clubs/${clubId}/members/${userId}`, { role }),
  getClubEvents: (id, filters) => api.get(`/clubs/${id}/events`, { params: filters }),
  getClubAnalytics: (id) => api.get(`/clubs/${id}/analytics`),
};

export const reminderService = {
  createReminder: (reminderData) => api.post('/reminders', reminderData),
  getReminders: (filters) => api.get('/reminders', { params: filters }),
  getReminderById: (id) => api.get(`/reminders/${id}`),
  updateReminder: (id, reminderData) => api.put(`/reminders/${id}`, reminderData),
  deleteReminder: (id) => api.delete(`/reminders/${id}`),
  markAsCompleted: (id) => api.patch(`/reminders/${id}/complete`),
}

export const analyticsService = {
  // Legacy / general endpoints
  getEventAnalytics: (filters) => api.get('/analytics/events', { params: filters }),
  getResourceAnalytics: (filters) => api.get('/analytics/resources', { params: filters }),
  getUserAnalytics: (filters) => api.get('/analytics/users', { params: filters }),
  getClubAnalytics: (filtersOrClubId) => {
    if (!filtersOrClubId) return api.get('/analytics/clubs/analytics')
    // if an id string provided, request club-specific analytics
    if (typeof filtersOrClubId === 'string') return api.get(`/analytics/clubs/${filtersOrClubId}/analytics`)
    return api.get('/analytics/clubs', { params: filtersOrClubId })
  },
  getBookingAnalytics: (filters) => api.get('/analytics/bookings', { params: filters }),
  exportData: (format, filters) => api.post('/analytics/export', { format, filters }),

  // Dashboard / advanced endpoints
  getDashboardOverview: () => api.get('/analytics/dashboard/overview'),
  getEventParticipationTrends: () => api.get('/analytics/events/participation-trends'),
  getResourceUtilization: (resourceId) => resourceId
    ? api.get(`/analytics/resources/${resourceId}/utilization`)
    : api.get('/analytics/resources/utilization'),
  getBudgetAnalytics: () => api.get('/analytics/budget/analysis'),
  getDepartmentAnalytics: () => api.get('/analytics/departments/analytics'),
  exportToCSV: () => api.get('/analytics/export/csv', { responseType: 'text' }),
  exportToExcel: () => api.get('/analytics/export/excel', { responseType: 'arraybuffer' }),
};

export const healthService = {
  checkHealth: () => api.get('/health'),
  getServerStatus: () => api.get('/health/status'),
};

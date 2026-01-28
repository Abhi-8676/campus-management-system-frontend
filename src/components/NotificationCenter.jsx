import React, { useEffect, useState } from 'react';
import { notificationService } from '../services/services.js';
import { useNotificationStore } from '../context/store.js';
import { toast } from 'react-toastify';
import { formatTime, getTimeAgo } from '../utils/utils.js';

export const NotificationCenter = () => {
  const { notifications, setNotifications, removeNotification, markAsRead } = useNotificationStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications();
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error('Failed to load notifications', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      markAsRead(id);
    } catch (error) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      const updated = notifications.map(n => ({ ...n, isRead: true }));
      setNotifications(updated);
      toast.success('All marked as read');
    } catch (error) {
      toast.error('Failed to update notifications');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      removeNotification(id);
      toast.success('Notification removed');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead) 
    : notifications;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-primary">Notifications</h1>
          <div className="flex gap-2">
            <button 
              onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')}
              className="px-4 py-2 bg-white border rounded hover:bg-gray-50"
            >
              {filter === 'all' ? 'Show Unread Only' : 'Show All'}
            </button>
            <button 
              onClick={handleMarkAllRead}
              className="px-4 py-2 bg-secondary text-white rounded hover:bg-green-600"
            >
              Mark All Read
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12 bg-white rounded shadow text-gray-500">
            No notifications found
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map(notification => (
              <div 
                key={notification._id} 
                className={`bg-white p-4 rounded shadow flex justify-between items-start ${!notification.isRead ? 'border-l-4 border-primary' : ''}`}
              >
                <div className="flex-1">
                  <h3 className={`font-semibold ${!notification.isRead ? 'text-gray-900' : 'text-gray-600'}`}>
                    {notification.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {getTimeAgo(notification.createdAt)} • {formatTime(notification.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  {!notification.isRead && (
                    <button onClick={() => handleMarkRead(notification._id)} className="text-xs text-primary hover:underline">Mark Read</button>
                  )}
                  <button onClick={() => handleDelete(notification._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
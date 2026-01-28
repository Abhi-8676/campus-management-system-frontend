import React, { useState, useEffect } from 'react';
import { reminderService } from '../services/services.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';
import { formatDate, formatTime, getTimeAgo } from '../utils/utils.js';

export const RemindersPage = () => {
  const { isAuthenticated, user } = useAuthStore();
  
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, completed
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    dueTime: '',
    priority: 'medium', // low, medium, high
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchReminders();
      // Refresh every 30 seconds
      const interval = setInterval(fetchReminders, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const response = await reminderService.getReminders();
      setReminders(response?.data?.data || response?.data || []);
    } catch (error) {
      toast.error(error?.message || 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.dueDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        dueDateTime: `${formData.dueDate}T${formData.dueTime || '09:00'}:00Z`
      };

      if (editingId) {
        await reminderService.updateReminder(editingId, payload);
        toast.success('Reminder updated successfully');
      } else {
        await reminderService.createReminder(payload);
        toast.success('Reminder created successfully');
      }
      resetForm();
      fetchReminders();
    } catch (error) {
      toast.error(error?.message || 'Failed to save reminder');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReminder = async (reminderId) => {
    try {
      await reminderService.markAsCompleted(reminderId);
      toast.success('Reminder marked as complete');
      fetchReminders();
    } catch (error) {
      toast.error(error?.message || 'Failed to complete reminder');
    }
  };

  const handleDeleteReminder = async (reminderId) => {
    if (!window.confirm('Delete this reminder?')) return;

    try {
      await reminderService.deleteReminder(reminderId);
      toast.success('Reminder deleted');
      fetchReminders();
    } catch (error) {
      toast.error(error?.message || 'Failed to delete reminder');
    }
  };

  const handleEditReminder = (reminder) => {
    const dueDateTime = new Date(reminder.dueDateTime || reminder.dueDate);
    setEditingId(reminder.id);
    setFormData({
      title: reminder.title,
      description: reminder.description || '',
      dueDate: dueDateTime.toISOString().split('T')[0],
      dueTime: dueDateTime.toTimeString().slice(0, 5),
      priority: reminder.priority || 'medium',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      dueDate: '',
      dueTime: '',
      priority: 'medium',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const getFilteredReminders = () => {
    return reminders.filter(reminder => {
      if (filter === 'pending') return !reminder.completed;
      if (filter === 'completed') return reminder.completed;
      return true;
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date() && !reminders.find(r => r.dueDateTime === dueDate)?.completed;
  };

  const filteredReminders = getFilteredReminders();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Reminders</h1>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 transition"
          >
            + New Reminder
          </button>
        </div>

        {/* Create/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Reminder' : 'Create New Reminder'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="E.g., Team meeting"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Add details about this reminder..."
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Due Date *</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Time</label>
                  <input
                    type="time"
                    name="dueTime"
                    value={formData.dueTime}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                    disabled={loading}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 p-3 rounded font-semibold text-white transition ${
                    loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-blue-700'
                  }`}
                >
                  {loading ? 'Saving...' : editingId ? 'Update Reminder' : 'Create Reminder'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 p-3 rounded font-semibold text-gray-700 border border-gray-300 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-4 mb-6">
          {['all', 'pending', 'completed'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded font-semibold transition ${
                filter === tab
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {' '}
              ({filteredReminders.length})
            </button>
          ))}
        </div>

        {/* Reminders List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading reminders...</p>
          </div>
        ) : filteredReminders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No reminders. Create one to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReminders.map(reminder => (
              <div
                key={reminder.id}
                className={`bg-white rounded-lg shadow p-4 flex items-center gap-4 ${
                  reminder.completed ? 'opacity-60' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={reminder.completed || false}
                  onChange={() => handleCompleteReminder(reminder.id)}
                  className="w-5 h-5 text-primary rounded cursor-pointer"
                />

                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className={`font-semibold text-lg ${reminder.completed ? 'line-through text-gray-500' : ''}`}>
                      {reminder.title}
                    </h3>
                    <span className={`text-xs px-3 py-1 rounded font-semibold border ${getPriorityColor(reminder.priority)}`}>
                      {reminder.priority?.toUpperCase()}
                    </span>
                    {isOverdue(reminder.dueDateTime) && !reminder.completed && (
                      <span className="text-xs px-3 py-1 rounded font-semibold bg-red-100 text-red-800 border border-red-300">
                        OVERDUE
                      </span>
                    )}
                  </div>

                  {reminder.description && (
                    <p className="text-gray-600 text-sm mb-2">{reminder.description}</p>
                  )}

                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>📅 {formatDate(reminder.dueDateTime || reminder.dueDate)}</span>
                    {reminder.dueDateTime && (
                      <span>⏰ {formatTime(reminder.dueDateTime)}</span>
                    )}
                    <span className="text-gray-400">
                      {getTimeAgo(reminder.createdAt || reminder.dueDateTime)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditReminder(reminder)}
                    className="p-2 text-primary hover:bg-blue-50 rounded transition"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDeleteReminder(reminder.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

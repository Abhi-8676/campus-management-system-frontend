import React, { useState, useEffect } from 'react';
import { eventService } from '../services/services.js';
import { useEventStore } from '../context/store.js';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

export const CreateEventForm = () => {
  const navigate = useNavigate();
  const { eventId } = useParams();
  const isEditing = !!eventId;
  // Assuming updateEvent is available in the store for updating local state after edit
  const { addEvent, updateEvent } = useEventStore();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing); // Loading state for fetching initial data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'workshop',
    startDate: '',
    endDate: '',
    location: '',
    capacity: '',
    clubs: [],
    budget: {
      allocated: 0,
      spent: 0
    }
  });

  const eventTypes = ['workshop', 'seminar', 'competition', 'social', 'cultural', 'technical', 'other'];

  useEffect(() => {
    if (isEditing) {
      const fetchEvent = async () => {
        try {
          const response = await eventService.getEventById(eventId);
          const event = response.data.event;
          
          // Helper to format ISO date string to input[type="datetime-local"] format (YYYY-MM-DDTHH:MM)
          const formatDateTime = (isoDate) => {
            if (!isoDate) return '';
            const date = new Date(isoDate);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}`;
          };

          setFormData({
            title: event.title || '',
            description: event.description || '',
            eventType: event.eventType || 'workshop',
            startDate: formatDateTime(event.startDate),
            endDate: formatDateTime(event.endDate),
            location: event.location || '',
            capacity: event.capacity || 0,
            clubs: event.clubs.map(c => c._id) || [], // Assuming clubs are array of objects with _id
            budget: event.budget || { allocated: 0, spent: 0 }
          });

        } catch (error) {
          toast.error('Failed to load event data for editing.');
          navigate('/events');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchEvent();
    }
  }, [eventId, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'capacity' ? parseInt(value) : value
    });
  };

  const handleBudgetChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      budget: {
        ...formData.budget,
        [name]: parseInt(value) || 0
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate dates
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast.error('End date must be after start date');
      setLoading(false);
      return;
    }

    try {
      let response;
      let successMessage;
      let navPath;
      let submittedEvent;

      if (isEditing) {
        response = await eventService.updateEvent(eventId, formData);
        submittedEvent = response.data.event;
        // Assuming updateEvent exists in useEventStore
        if (updateEvent) {
          updateEvent(submittedEvent);
        }
        successMessage = 'Event updated successfully!';
        navPath = `/events/${eventId}`;
      } else {
        response = await eventService.createEvent(formData);
        submittedEvent = response.data.event;
        addEvent(submittedEvent);
        successMessage = submittedEvent.status === 'approved'
          ? 'Event created and automatically approved!'
          : 'Event created successfully! Pending admin approval.';
        navPath = submittedEvent.status === 'approved' ? '/events' : '/events/drafts';
      }

      toast.success(successMessage);
      navigate(navPath);

    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} event`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-primary mb-8">{isEditing ? 'Edit Event' : 'Create Event'}</h1>

        {initialLoading ? (
          <div className="text-center p-12 bg-white rounded-lg shadow-lg">Loading event details...</div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
            {/* Title */}
            <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Event Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter event title"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your event"
              rows="5"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          {/* Event Type */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Event Type *</label>
            <select
              name="eventType"
              value={formData.eventType}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              required
            >
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Start Date & Time *</label>
              <input
                type="datetime-local"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">End Date & Time *</label>
              <input
                type="datetime-local"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          {/* Location & Capacity */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Event location"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Capacity *</label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Max participants"
                min="1"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          {/* Budget */}
          <div className="mb-6 p-4 bg-gray-50 rounded">
            <h3 className="text-lg font-semibold mb-4">Budget Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Allocated Budget</label>
                <input
                  type="number"
                  name="allocated"
                  value={formData.budget.allocated}
                  onChange={handleBudgetChange}
                  placeholder="₹0"
                  min="0"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Spent (if known)</label>
                <input
                  type="number"
                  name="spent"
                  value={formData.budget.spent}
                  onChange={handleBudgetChange}
                  placeholder="₹0"
                  min="0"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Information Message */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Note:</span> Your event will be created as a draft and submitted for admin approval. You can edit it before approval.
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-white p-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? `${isEditing ? 'Updating' : 'Creating'} Event...` : `${isEditing ? 'Update' : 'Create'} Event`}
            </button>
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="flex-1 bg-gray-300 text-gray-700 p-3 rounded font-semibold hover:bg-gray-400 transition"
            >
              Cancel
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
};

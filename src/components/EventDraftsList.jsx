import React, { useEffect, useState } from 'react';
import { eventService } from '../services/services.js';
import { useEventStore } from '../context/store.js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const EventDraftsList = () => {
  const navigate = useNavigate();
  const { events, setEvents, setCurrentEvent } = useEventStore();
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents({ status: 'draft' });
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error('Failed to load draft events');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setCurrentEvent(event);
    navigate(`/events/${event._id}/edit`);
  };

  const handlePublish = async (event) => {
    try {
      setActionInProgress(true);
      // Update event to pending status and submit for approval
      await eventService.updateEvent(event._id, { status: 'pending' });
      
      setEvents(events.filter(e => e._id !== event._id));
      toast.success('Event submitted for approval!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish event');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleDeleteClick = (event) => {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;

    try {
      setActionInProgress(true);
      await eventService.deleteEvent(selectedEvent._id);
      
      setEvents(events.filter(e => e._id !== selectedEvent._id));
      toast.success('Draft deleted successfully');
      setShowDeleteModal(false);
      setSelectedEvent(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete draft');
    } finally {
      setActionInProgress(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEventProgress = (event) => {
    const requiredFields = [
      event.title,
      event.description,
      event.eventType,
      event.startDate,
      event.endDate,
      event.location,
      event.capacity
    ];
    const filledFields = requiredFields.filter(field => field && field !== '').length;
    return Math.round((filledFields / requiredFields.length) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2">My Event Drafts</h1>
            <p className="text-gray-600">Save your progress and submit events for approval when ready</p>
          </div>
          <button
            onClick={() => navigate('/events/create')}
            className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 transition"
          >
            + New Event
          </button>
        </div>

        {/* Drafts List */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">Loading your drafts...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg mb-4">You don't have any draft events yet</p>
            <button
              onClick={() => navigate('/events/create')}
              className="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition"
            >
              Create Your First Event
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map(event => {
              const progress = getEventProgress(event);
              return (
                <div
                  key={event._id}
                  className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-primary mb-2">{event.title || 'Untitled Event'}</h3>
                      <p className="text-gray-600 mb-3 line-clamp-2">
                        {event.description || 'No description added yet'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">COMPLETION</p>
                      <p className="text-2xl font-bold text-primary">{progress}%</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className="bg-secondary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Event Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Type</p>
                      <p className="text-sm font-semibold">{event.eventType || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Start Date</p>
                      <p className="text-sm font-semibold">{event.startDate ? formatDate(event.startDate) : 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Location</p>
                      <p className="text-sm font-semibold">{event.location || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Capacity</p>
                      <p className="text-sm font-semibold">{event.capacity || 'Not set'}</p>
                    </div>
                  </div>

                  {/* Missing Fields Warning */}
                  {progress < 100 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                      <p className="text-sm text-yellow-800">
                        ⚠️ Complete all required fields before publishing this event
                      </p>
                    </div>
                  )}

                  {/* Budget Info */}
                  {event.budget && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                      <p className="text-sm text-blue-800">
                        <span className="font-semibold">Budget:</span> ₹{event.budget.allocated?.toLocaleString() || '0'} allocated
                        {event.budget.spent > 0 && ` • ₹${event.budget.spent.toLocaleString()} spent`}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(event)}
                      className="flex-1 bg-primary text-white p-3 rounded font-semibold hover:bg-blue-700 transition"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handlePublish(event)}
                      disabled={progress < 100 || actionInProgress}
                      className={`flex-1 p-3 rounded font-semibold transition ${
                        progress < 100
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : actionInProgress
                          ? 'bg-gray-400 text-gray-600'
                          : 'bg-secondary text-white hover:bg-green-600'
                      }`}
                    >
                      {actionInProgress ? 'Submitting...' : '📤 Submit for Approval'}
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event)}
                      disabled={actionInProgress}
                      className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-primary mb-4">Delete Draft?</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the draft "<strong>{selectedEvent?.title}</strong>"? This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedEvent(null);
                }}
                className="flex-1 bg-gray-300 text-gray-700 p-3 rounded font-semibold hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={actionInProgress}
                className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
              >
                {actionInProgress ? 'Deleting...' : 'Delete Draft'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

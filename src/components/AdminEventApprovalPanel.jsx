import React, { useEffect, useState } from 'react';
import { eventService } from '../services/services.js';
import { useEventStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const AdminEventApprovalPanel = () => {
  const { events, setEvents } = useEventStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    fetchPendingEvents();
  }, [filter]);

  const fetchPendingEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents({ status: filter });
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error('Failed to load pending events');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (eventId) => {
    try {
      setActionInProgress(true);
      const response = await eventService.approveEvent(eventId);
      
      // Update local state
      setEvents(events.filter(e => e._id !== eventId));
      toast.success('Event approved successfully!');
      setSelectedEvent(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve event');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectClick = (event) => {
    setSelectedEvent(event);
    setShowRejectionModal(true);
    setRejectionReason('');
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setActionInProgress(true);
      await eventService.rejectEvent(selectedEvent._id, { reason: rejectionReason });
      
      // Update local state
      setEvents(events.filter(e => e._id !== selectedEvent._id));
      toast.success('Event rejected');
      setShowRejectionModal(false);
      setSelectedEvent(null);
      setRejectionReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject event');
    } finally {
      setActionInProgress(false);
    }
  };

  const filteredEvents = events.filter(event => event.status === filter);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      draft: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Event Approval Panel</h1>
          <p className="text-gray-600">Review and approve/reject pending events</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-lg shadow p-4">
          {['pending', 'approved', 'rejected', 'draft'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2 rounded font-semibold transition ${
                filter === status
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {filteredEvents.length > 0 && ` (${filteredEvents.length})`}
            </button>
          ))}
        </div>

        {/* Events List */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">No {filter} events found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map(event => (
              <div
                key={event._id}
                className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-primary">{event.title}</h3>
                      <span className={`text-xs font-semibold px-3 py-1 rounded ${getStatusColor(event.status)}`}>
                        {event.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{event.description}</p>
                  </div>
                </div>

                {/* Event Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Type</p>
                    <p className="text-sm font-semibold">{event.eventType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Organizer</p>
                    <p className="text-sm font-semibold">{event.organizer?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Start Date</p>
                    <p className="text-sm font-semibold">{formatDate(event.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">End Date</p>
                    <p className="text-sm font-semibold">{formatDate(event.endDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Location</p>
                    <p className="text-sm font-semibold">{event.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Capacity</p>
                    <p className="text-sm font-semibold">{event.capacity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Budget Allocated</p>
                    <p className="text-sm font-semibold">₹{event.budget?.allocated?.toLocaleString() || '0'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Clubs</p>
                    <p className="text-sm font-semibold">{event.clubs?.length || 0} clubs</p>
                  </div>
                </div>

                {/* Rejection Reason (if rejected) */}
                {event.status === 'rejected' && event.rejectionReason && (
                  <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
                    <p className="text-sm font-semibold text-red-800 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-700">{event.rejectionReason}</p>
                  </div>
                )}

                {/* Approval Info */}
                {event.status === 'approved' && (
                  <div className="bg-green-50 border border-green-200 rounded p-4 mb-4">
                    <p className="text-sm font-semibold text-green-800">
                      ✓ Approved on {new Date(event.approvedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                {event.status === 'pending' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(event._id)}
                      disabled={actionInProgress}
                      className="flex-1 bg-secondary text-white p-3 rounded font-semibold hover:bg-green-600 transition disabled:bg-gray-400"
                    >
                      {actionInProgress ? 'Processing...' : '✓ Approve'}
                    </button>
                    <button
                      onClick={() => handleRejectClick(event)}
                      disabled={actionInProgress}
                      className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
                    >
                      {actionInProgress ? 'Processing...' : '✗ Reject'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {showRejectionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-primary mb-4">Reject Event</h2>
            <p className="text-gray-600 mb-4">
              Event: <strong>{selectedEvent?.title}</strong>
            </p>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Reason for Rejection *</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this event is being rejected..."
                rows="4"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectionModal(false);
                  setRejectionReason('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 p-3 rounded font-semibold hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionInProgress || !rejectionReason.trim()}
                className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
              >
                {actionInProgress ? 'Processing...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

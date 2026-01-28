import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/services.js';
import { useEventStore } from '../context/store.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { currentEvent, setCurrentEvent } = useEventStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEventById(eventId);
      setCurrentEvent(response.data.event);
      
      // Check if user is registered
      const event = response.data.event;
      if (user && event.registeredParticipants) {
        setIsRegistered(event.registeredParticipants.some(p => p._id === user._id));
      }
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }

    try {
      setRegistering(true);
      await eventService.registerParticipant(eventId);
      setIsRegistered(true);
      toast.success('Successfully registered for event!');
      fetchEventDetails(); // Refresh event details
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to register for event');
    } finally {
      setRegistering(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const calculateCapacityUsage = () => {
    if (!currentEvent?.capacity) return 0;
    return Math.round((currentEvent.registeredParticipants?.length || 0) / currentEvent.capacity * 100);
  };

  const isEventFull = () => {
    return currentEvent?.registeredParticipants?.length >= currentEvent?.capacity;
  };

  const canRegister = () => {
    return (
      currentEvent?.status === 'approved' &&
      !isRegistered &&
      !isEventFull() &&
      user
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading event details...</p>
      </div>
    );
  }

  if (!currentEvent) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">Event not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/events')}
          className="text-primary font-semibold mb-6 hover:underline"
        >
          ← Back to Events
        </button>

        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-primary mb-2">{currentEvent.title}</h1>
              <span className={`inline-block text-sm font-semibold px-4 py-2 rounded ${getStatusColor(currentEvent.status)}`}>
                {currentEvent.status.toUpperCase()}
              </span>
              
              {/* Collaboration Button for Organizer/Admin */}
              {(user?.role === 'admin' || user?._id === currentEvent.organizer?._id) && (
                <button
                  onClick={() => navigate(`/events/${eventId}/collaboration`)}
                  className="ml-4 bg-purple-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-purple-700"
                >
                  Manage Collaboration
                </button>
              )}
            </div>
          </div>

          <p className="text-gray-700 text-lg mb-6">{currentEvent.description}</p>

          {/* Key Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-200">
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase mb-2">Event Type</p>
              <p className="text-lg font-semibold text-primary">{currentEvent.eventType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase mb-2">Start Date</p>
              <p className="text-lg font-semibold">{formatDate(currentEvent.startDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase mb-2">End Date</p>
              <p className="text-lg font-semibold">{formatDate(currentEvent.endDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase mb-2">Location</p>
              <p className="text-lg font-semibold">{currentEvent.location}</p>
            </div>
          </div>
        </div>

        {/* Details Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Left Column - Main Details */}
          <div className="md:col-span-2 space-y-6">
            {/* Organizer Section */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-primary mb-4">📋 Event Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500 font-semibold">ORGANIZER</p>
                  <p className="text-lg font-semibold">{currentEvent.organizer?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-semibold">VISIBILITY</p>
                  <p className="text-lg font-semibold capitalize">{currentEvent.visibility}</p>
                </div>
                {currentEvent.clubs && currentEvent.clubs.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">ASSOCIATED CLUBS</p>
                    <div className="flex flex-wrap gap-2">
                      {currentEvent.clubs.map(club => (
                        <span
                          key={club._id}
                          className="bg-primary text-white px-3 py-1 rounded text-sm font-semibold"
                        >
                          {club.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Budget Section */}
            {currentEvent.budget && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-primary mb-4">💰 Budget</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <p className="text-sm text-gray-600">Allocated</p>
                      <p className="font-semibold">₹{currentEvent.budget.allocated?.toLocaleString() || '0'}</p>
                    </div>
                    <div className="flex justify-between mb-2">
                      <p className="text-sm text-gray-600">Spent</p>
                      <p className="font-semibold">₹{currentEvent.budget.spent?.toLocaleString() || '0'}</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-600">Remaining</p>
                      <p className="font-semibold text-secondary">
                        ₹{((currentEvent.budget.allocated || 0) - (currentEvent.budget.spent || 0)).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Budget Status */}
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${
                        (currentEvent.budget.spent || 0) > (currentEvent.budget.allocated || 0)
                          ? 'bg-red-500'
                          : 'bg-secondary'
                      }`}
                      style={{
                        width: `${Math.min(
                          ((currentEvent.budget.spent || 0) / (currentEvent.budget.allocated || 1)) * 100,
                          100
                        )}%`
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    {currentEvent.budget.status}
                  </p>
                </div>
              </div>
            )}

            {/* Rejection Reason (if rejected) */}
            {currentEvent.status === 'rejected' && currentEvent.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-red-800 mb-3">❌ Rejection Details</h3>
                <p className="text-red-700">{currentEvent.rejectionReason}</p>
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Registration Card */}
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-primary mb-4">👥 Registration</h3>
              
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-600">Registered</p>
                  <p className="font-semibold">
                    {currentEvent.registeredParticipants?.length || 0} / {currentEvent.capacity}
                  </p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-primary h-3 rounded-full transition-all duration-300"
                    style={{ width: `${calculateCapacityUsage()}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">{calculateCapacityUsage()}% capacity</p>
              </div>

              {isEventFull() && (
                <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
                  <p className="text-sm text-red-800 font-semibold">Event is full</p>
                </div>
              )}

              {isRegistered && (
                <div className="bg-green-50 border border-green-200 rounded p-3 mb-4">
                  <p className="text-sm text-green-800 font-semibold">✓ You are registered</p>
                </div>
              )}

              {currentEvent.status !== 'approved' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                  <p className="text-sm text-yellow-800">
                    Event must be approved before registration opens
                  </p>
                </div>
              )}

              {canRegister() && (
                <button
                  onClick={handleRegister}
                  disabled={registering}
                  className={`w-full p-3 rounded font-semibold text-white transition ${
                    registering
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-secondary hover:bg-green-600'
                  }`}
                >
                  {registering ? 'Registering...' : '✓ Register Now'}
                </button>
              )}

              {!canRegister() && !isRegistered && currentEvent.status === 'approved' && (
                <button
                  disabled
                  className="w-full p-3 rounded font-semibold text-gray-500 bg-gray-300 cursor-not-allowed"
                >
                  Event Full
                </button>
              )}
            </div>

            {/* Event Status Timeline */}
            {currentEvent.status === 'approved' && currentEvent.approvedAt && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h4 className="font-semibold text-green-800 mb-2">✓ Approved</h4>
                <p className="text-sm text-green-700">
                  {new Date(currentEvent.approvedAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

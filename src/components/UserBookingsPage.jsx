import React, { useEffect, useState } from 'react';
import { bookingService } from '../services/services.js';
import { useBookingStore } from '../context/store.js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const UserBookingsPage = () => {
  const navigate = useNavigate();
  const { bookings, setBookings } = useBookingStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    fetchUserBookings();
  }, [filter]);

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      const statusFilter = filter === 'all' ? null : filter;
      const response = await bookingService.getUserBookings(statusFilter ? { status: statusFilter } : {});
      setBookings(response.data.bookings || []);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
    setCancellationReason('');
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      setActionInProgress(true);
      const payload = cancellationReason ? { cancellationReason } : {};
      await bookingService.cancelBooking(selectedBooking._id, payload);
      
      // Update local state
      setBookings(bookings.map(b => 
        b._id === selectedBooking._id 
          ? { ...b, status: 'cancelled' } 
          : b
      ));
      
      toast.success('Booking cancelled successfully');
      setShowCancelModal(false);
      setSelectedBooking(null);
      setCancellationReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setActionInProgress(false);
    }
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDuration = (startDateTime, endDateTime) => {
    if (!startDateTime || !endDateTime) return '0.0';
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '0.0';
    const hours = (end - start) / (1000 * 60 * 60);
    return hours.toFixed(1);
  };

  const isBookingUpcoming = (booking) => {
    return new Date(booking.startDateTime) > new Date();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      approved: '✓',
      rejected: '✗',
      cancelled: '✗'
    };
    return icons[status] || '•';
  };

  const filterBookings = () => {
    if (filter === 'all') return bookings;
    return bookings.filter(b => b.status === filter);
  };

  const filteredBookings = filterBookings();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2">My Bookings</h1>
            <p className="text-gray-600">Manage your resource bookings</p>
          </div>
          <button
            onClick={() => navigate('/resources')}
            className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 transition"
          >
            + New Booking
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-lg shadow p-4 flex-wrap">
          {['all', 'pending', 'approved', 'rejected', 'cancelled'].map(status => {
            const count = status === 'all' 
              ? bookings.length 
              : bookings.filter(b => b.status === status).length;
            return (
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
                {count > 0 && ` (${count})`}
              </button>
            );
          })}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">Loading your bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg mb-4">No {filter !== 'all' ? filter : ''} bookings found</p>
            <button
              onClick={() => navigate('/resources')}
              className="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition"
            >
              Browse Resources
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(booking => (
              <div
                key={booking._id}
                className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-primary">
                        {booking.resource?.name || 'Resource'}
                      </h3>
                      <span className={`text-xs font-semibold px-3 py-1 rounded ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)} {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-1">
                      <span className="font-semibold">Purpose:</span> {booking.purpose}
                    </p>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Type</p>
                    <p className="text-sm font-semibold">{booking.resource?.type || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Start Time</p>
                    <p className="text-sm font-semibold">{formatDateTime(booking.startDateTime)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">End Time</p>
                    <p className="text-sm font-semibold">{formatDateTime(booking.endDateTime)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Duration</p>
                    <p className="text-sm font-semibold">{calculateDuration(booking.startDateTime, booking.endDateTime)} hours</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Location</p>
                    <p className="text-sm font-semibold">{booking.resource?.location || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Capacity</p>
                    <p className="text-sm font-semibold">{booking.numberOfPeople}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Requested</p>
                    <p className="text-sm font-semibold">{formatDateTime(booking.createdAt)}</p>
                  </div>
                  {booking.approvalRequired && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Approval</p>
                      <p className="text-sm font-semibold">Required</p>
                    </div>
                  )}
                </div>

                {/* Additional Notes */}
                {booking.notes && (
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                    <p className="text-xs text-blue-600 font-semibold uppercase mb-1">Notes</p>
                    <p className="text-sm text-blue-800">{booking.notes}</p>
                  </div>
                )}

                {/* Status Messages */}
                {booking.status === 'pending' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                    <p className="text-sm text-yellow-800">
                      ⏳ Awaiting admin approval
                    </p>
                  </div>
                )}

                {booking.status === 'approved' && (
                  <div className="bg-green-50 border border-green-200 rounded p-3 mb-4">
                    <p className="text-sm text-green-800">
                      ✓ Approved {booking.approvedAt && `on ${new Date(booking.approvedAt).toLocaleDateString()}`}
                    </p>
                  </div>
                )}

                {booking.status === 'rejected' && booking.rejectionReason && (
                  <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
                    <p className="text-sm font-semibold text-red-800 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-700">{booking.rejectionReason}</p>
                  </div>
                )}

                {/* Action Buttons */}
                {booking.status === 'approved' && isBookingUpcoming(booking) && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => navigate(`/resources/${booking.resource._id}`)}
                      className="flex-1 bg-gray-200 text-gray-700 p-3 rounded font-semibold hover:bg-gray-300 transition"
                    >
                      View Resource
                    </button>
                    <button
                      onClick={() => handleCancelClick(booking)}
                      className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition"
                    >
                      Cancel Booking
                    </button>
                  </div>
                )}

                {booking.status !== 'approved' && booking.status !== 'cancelled' && (
                  <button
                    onClick={() => navigate(`/resources/${booking.resource._id}`)}
                    className="w-full bg-gray-200 text-gray-700 p-3 rounded font-semibold hover:bg-gray-300 transition"
                  >
                    View Resource
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-primary mb-4">Cancel Booking?</h2>
            <p className="text-gray-600 mb-4">
              Resource: <strong>{selectedBooking?.resource?.name}</strong>
            </p>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Reason (Optional)</label>
              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Why are you cancelling this booking?"
                rows="3"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancellationReason('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 p-3 rounded font-semibold hover:bg-gray-400 transition"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={actionInProgress}
                className="flex-1 bg-red-500 text-white p-3 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
              >
                {actionInProgress ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

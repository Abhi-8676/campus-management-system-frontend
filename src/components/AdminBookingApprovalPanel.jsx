import React, { useEffect, useState } from 'react';
import { bookingService } from '../services/services.js';
import { useBookingStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const AdminBookingApprovalPanel = () => {
  const { bookings, setBookings } = useBookingStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getBookings({ status: filter });
      setBookings(response.data.bookings || []);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (bookingId) => {
    try {
      setActionInProgress(true);
      await bookingService.approveBooking(bookingId);
      
      setBookings(bookings.filter(b => b._id !== bookingId));
      toast.success('Booking approved successfully!');
      setSelectedBooking(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve booking');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectClick = (booking) => {
    setSelectedBooking(booking);
    setShowRejectionModal(true);
    setRejectionReason('');
  };

  const handleReject = async () => {
    if (!selectedBooking) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setActionInProgress(true);
      await bookingService.rejectBooking(selectedBooking._id, { reason: rejectionReason });
      
      setBookings(bookings.filter(b => b._id !== selectedBooking._id));
      toast.success('Booking rejected');
      setShowRejectionModal(false);
      setSelectedBooking(null);
      setRejectionReason('');
    } catch (error) {
      console.error('Reject booking error:', error);
      toast.error(error.response?.data?.message || 'Failed to reject booking');
    } finally {
      setActionInProgress(false);
    }
  };

  const filteredBookings = bookings.filter(booking => booking.status === filter);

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

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Booking Approval Panel</h1>
          <p className="text-gray-600">Review and approve/reject resource booking requests</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-lg shadow p-4 flex-wrap">
          {['pending', 'approved', 'rejected', 'cancelled'].map(status => (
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
              {filteredBookings.length > 0 && ` (${filteredBookings.length})`}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">Loading bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">No {filter} bookings found</p>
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
                        {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-1">
                      <span className="font-semibold">Purpose:</span> {booking.purpose}
                    </p>
                  </div>
                </div>

                {/* Booking Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Resource</p>
                    <p className="text-sm font-semibold">{booking.resource?.type || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Booked By</p>
                    <p className="text-sm font-semibold">{booking.user?.name || 'Unknown'}</p>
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
                    <p className="text-xs text-gray-500 uppercase font-semibold">People</p>
                    <p className="text-sm font-semibold">{booking.numberOfPeople}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Requested On</p>
                    <p className="text-sm font-semibold">{formatDateTime(booking.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Location</p>
                    <p className="text-sm font-semibold">{booking.resource?.location || 'N/A'}</p>
                  </div>
                </div>

                {/* Additional Notes */}
                {booking.notes && (
                  <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                    <p className="text-xs text-blue-600 font-semibold uppercase mb-1">Notes</p>
                    <p className="text-sm text-blue-800">{booking.notes}</p>
                  </div>
                )}

                {/* Rejection Reason (if rejected) */}
                {booking.status === 'rejected' && booking.rejectionReason && (
                  <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
                    <p className="text-sm font-semibold text-red-800 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-700">{booking.rejectionReason}</p>
                  </div>
                )}

                {/* Approval Info */}
                {booking.status === 'approved' && (
                  <div className="bg-green-50 border border-green-200 rounded p-4 mb-4">
                    <p className="text-sm font-semibold text-green-800">
                      ✓ Approved on {booking.approvedAt ? new Date(booking.approvedAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                {booking.status === 'pending' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(booking._id)}
                      disabled={actionInProgress}
                      className="flex-1 bg-secondary text-white p-3 rounded font-semibold hover:bg-green-600 transition disabled:bg-gray-400"
                    >
                      {actionInProgress ? 'Processing...' : '✓ Approve'}
                    </button>
                    <button
                      onClick={() => handleRejectClick(booking)}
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
            <h2 className="text-2xl font-bold text-primary mb-4">Reject Booking</h2>
            <p className="text-gray-600 mb-4">
              Resource: <strong>{selectedBooking?.resource?.name}</strong>
            </p>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Reason for Rejection *</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this booking is being rejected..."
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

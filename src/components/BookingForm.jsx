import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingService, resourceService } from '../services/services.js';
import { useBookingStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const BookingForm = () => {
  const { resourceId } = useParams();
  const navigate = useNavigate();
  const { addBooking } = useBookingStore();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [formData, setFormData] = useState({
    resourceId: resourceId || '',
    startDate: '',
    startTime: '09:00',
    endTime: '10:00',
    purpose: '',
    numberOfPeople: 1,
    notes: ''
  });

  useEffect(() => {
    fetchResourceDetails();
  }, [resourceId]);

  useEffect(() => {
    if (formData.startDate) {
      checkAvailability();
    }
  }, [formData.startDate]);

  const fetchResourceDetails = async () => {
    try {
      setLoading(true);
      const response = await resourceService.getResourceById(resourceId);
      setResource(response.data.resource);
    } catch (error) {
      toast.error('Failed to load resource details');
      navigate('/resources');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    try {
      const response = await bookingService.checkAvailability(resourceId, formData.startDate);
      setAvailableSlots(response.data.availableSlots || []);
    } catch (error) {
      console.error('Failed to check availability:', error);
    }
  };

  const validateForm = () => {
    if (!formData.startDate) {
      toast.error('Please select a date');
      return false;
    }
    if (!formData.startTime || !formData.endTime) {
      toast.error('Please select start and end times');
      return false;
    }
    if (formData.startTime >= formData.endTime) {
      toast.error('End time must be after start time');
      return false;
    }
    if (!formData.purpose.trim()) {
      toast.error('Please provide a purpose for booking');
      return false;
    }
    if (formData.numberOfPeople < 1) {
      toast.error('Number of people must be at least 1');
      return false;
    }
    if (resource?.capacity && formData.numberOfPeople > resource.capacity) {
      toast.error(`Number of people exceeds capacity (${resource.capacity})`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);

      // Combine date and time for startDateTime and endDateTime
      const [year, month, day] = formData.startDate.split('-');
      const [startHour, startMin] = formData.startTime.split(':');
      const [endHour, endMin] = formData.endTime.split(':');

      const startDateTime = new Date(year, month - 1, day, startHour, startMin);
      const endDateTime = new Date(year, month - 1, day, endHour, endMin);

      const bookingPayload = {
        resourceId: formData.resourceId,
        startDateTime: startDateTime.toISOString(),
        endDateTime: endDateTime.toISOString(),
        purpose: formData.purpose,
        numberOfPeople: formData.numberOfPeople,
        notes: formData.notes
      };

      const response = await bookingService.createBooking(bookingPayload);
      
      addBooking(response.data.booking);
      toast.success(
        resource?.approvalRequired 
          ? 'Booking submitted for approval!' 
          : 'Booking confirmed successfully!'
      );
      
      // Redirect based on approval requirement
      setTimeout(() => {
        navigate(resource?.approvalRequired ? '/bookings?status=pending' : '/bookings');
      }, 1500);

    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create booking';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'numberOfPeople' ? Math.max(1, parseInt(value) || 1) : value
    }));
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading resource details...</p>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">Resource not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/resources/${resourceId}`)}
            className="text-primary font-semibold mb-4 hover:underline"
          >
            ← Back to Resource Details
          </button>
          <h1 className="text-4xl font-bold text-primary mb-2">Book Resource</h1>
          <h2 className="text-2xl text-gray-700">{resource.name}</h2>
        </div>

        {/* Resource Info Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600 text-sm">Type</p>
              <p className="text-lg font-semibold">{resource.type.toUpperCase()}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Status</p>
              <p className="text-lg font-semibold text-green-600">{resource.status}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Capacity</p>
              <p className="text-lg font-semibold">{resource.capacity}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Location</p>
              <p className="text-lg font-semibold">{resource.location}</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-8">
          <h3 className="text-2xl font-bold text-primary mb-6">Booking Details</h3>

          <div className="space-y-6">
            {/* Date Section */}
            <div>
              <label className="block text-sm font-semibold mb-2">Date *</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                min={getMinDate()}
                required
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-gray-500 mt-1">Bookings can be made from tomorrow onwards</p>
            </div>

            {/* Time Section */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Start Time *</label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">End Time *</label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Availability Info */}
            {availableSlots.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <p className="text-sm text-blue-800">
                  <strong>Available Slots:</strong> {availableSlots.map(slot => `${slot}`).join(', ')}
                </p>
              </div>
            )}

            {/* Purpose */}
            <div>
              <label className="block text-sm font-semibold mb-2">Purpose of Booking *</label>
              <input
                type="text"
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                placeholder="e.g., Project meeting, Lab experiment, Equipment testing"
                required
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
              />
            </div>

            {/* Number of People */}
            <div>
              <label className="block text-sm font-semibold mb-2">Number of People *</label>
              <input
                type="number"
                name="numberOfPeople"
                value={formData.numberOfPeople}
                onChange={handleChange}
                min="1"
                max={resource.capacity}
                required
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
              />
              <p className="text-xs text-gray-500 mt-1">Maximum capacity: {resource.capacity}</p>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-sm font-semibold mb-2">Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any special requirements or notes (optional)"
                rows="4"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary resize-none"
              />
            </div>

            {/* Approval Info */}
            {resource.approvalRequired && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                <p className="text-sm text-yellow-800">
                  ℹ️ This resource requires approval. Your booking will be reviewed by the admin before confirmation.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate(`/resources/${resourceId}`)}
                className="flex-1 bg-gray-300 text-gray-700 p-3 rounded font-semibold hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`flex-1 p-3 rounded font-semibold text-white transition ${
                  submitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-secondary hover:bg-green-600'
                }`}
              >
                {submitting ? 'Submitting...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

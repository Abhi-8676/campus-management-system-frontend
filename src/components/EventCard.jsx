import React, { useEffect, useState } from 'react';
import { eventService } from '../services/services.js';
import { toast } from 'react-toastify';

export const EventCard = ({ event, onRegister }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-primary mb-2">{event.title}</h3>
        <p className="text-gray-600 text-sm mb-2">{event.description}</p>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <p><span className="font-semibold">Type:</span> {event.eventType}</p>
        <p><span className="font-semibold">Date:</span> {new Date(event.startDate).toLocaleDateString()}</p>
        <p><span className="font-semibold">Location:</span> {event.location}</p>
        <p><span className="font-semibold">Capacity:</span> {event.registeredParticipants?.length || 0}/{event.capacity}</p>
        <p><span className="font-semibold">Status:</span> <span className="bg-blue-200 text-blue-800 px-2 py-1 rounded">{event.status}</span></p>
      </div>

      {onRegister && (
        <button
          onClick={() => onRegister(event._id)}
          className="w-full bg-secondary text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          Register
        </button>
      )}
    </div>
  );
};

export const EventsList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'approved' });

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents(filters);
      setEvents(response.data.events);
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (eventId) => {
    try {
      await eventService.registerParticipant(eventId);
      toast.success('Registered successfully!');
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-primary mb-8">Events</h1>

        <div className="mb-6 flex gap-4">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            <option value="">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="draft">Draft</option>
          </select>
          <select
            onChange={(e) => setFilters({ ...filters, eventType: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            <option value="">All Types</option>
            <option value="workshop">Workshop</option>
            <option value="seminar">Seminar</option>
            <option value="competition">Competition</option>
            <option value="social">Social</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading events...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} onRegister={handleRegister} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

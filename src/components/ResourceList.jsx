import React, { useEffect, useState } from 'react';
import { resourceService } from '../services/services.js';
import { useResourceStore } from '../context/store.js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const ResourceList = () => {
  const navigate = useNavigate();
  const { resources, setResources, setCurrentResource } = useResourceStore();
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: 'available' });

  useEffect(() => {
    fetchResources();
  }, [filters]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await resourceService.getResources(filters);
      setResources(response.data.resources || []);
    } catch (error) {
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const handleResourceClick = (resource) => {
    setCurrentResource(resource);
    navigate(`/resources/${resource._id}`);
  };

  const handleBookNow = (e, resource) => {
    e.stopPropagation();
    setCurrentResource(resource);
    navigate(`/resources/${resource._id}/book`);
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-100 text-green-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      reserved: 'bg-blue-100 text-blue-800',
      unavailable: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type) => {
    const icons = {
      room: '🏠',
      equipment: '📷',
      hall: '🏛️',
      lab: '🔬',
      facility: '🏢'
    };
    return icons[type] || '📦';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Campus Resources</h1>
          <button
            onClick={() => navigate('/resources/create')}
            className="bg-primary text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition"
          >
            + Create Resource
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Resource Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded"
              >
                <option value="">All Types</option>
                <option value="room">Room</option>
                <option value="equipment">Equipment</option>
                <option value="hall">Hall</option>
                <option value="lab">Lab</option>
                <option value="facility">Facility</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded"
              >
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
                <option value="reserved">Reserved</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchResources}
                className="w-full bg-secondary text-white p-2 rounded font-semibold hover:bg-green-600 transition"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        {/* Resources Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">Loading resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">No resources found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <div
                key={resource._id}
                onClick={() => handleResourceClick(resource)}
                className="bg-white rounded-lg shadow-lg hover:shadow-xl transition cursor-pointer overflow-hidden"
              >
                {/* Resource Image */}
                <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-48 flex items-center justify-center text-5xl">
                  {resource.image ? (
                    <img src={resource.image} alt={resource.name} className="w-full h-full object-cover" />
                  ) : (
                    getTypeIcon(resource.type)
                  )}
                </div>

                {/* Resource Details */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-primary flex-1">{resource.name}</h3>
                    <span className={`text-xs font-semibold px-3 py-1 rounded whitespace-nowrap ${getStatusColor(resource.status)}`}>
                      {resource.status}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{resource.description}</p>

                  <div className="space-y-2 text-sm text-gray-700 mb-4">
                    <p><span className="font-semibold">Type:</span> {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</p>
                    <p><span className="font-semibold">Location:</span> {resource.location}</p>
                    <p><span className="font-semibold">Capacity:</span> {resource.capacity} {resource.type === 'equipment' ? 'units' : 'people'}</p>
                    <p>
                      <span className="font-semibold">Approval:</span> 
                      <span className="ml-1">{resource.approvalRequired ? '✓ Required' : '✗ Auto-approved'}</span>
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleBookNow(e, resource)}
                      disabled={resource.status !== 'available'}
                      className={`flex-1 p-2 rounded font-semibold transition ${
                        resource.status === 'available'
                          ? 'bg-secondary text-white hover:bg-green-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Book Now
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/resources/${resource._id}`);
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 p-2 rounded font-semibold hover:bg-gray-300 transition"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

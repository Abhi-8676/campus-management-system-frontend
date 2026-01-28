import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clubService } from '../services/services.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';
import { truncateText, getInitials } from '../utils/utils.js';

export const ClubManagement = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingClub, setEditingClub] = useState(null);
  const [members, setMembers] = useState({});
  const [expandedClub, setExpandedClub] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchClubs();
  }, [isAuthenticated, navigate]);

  const fetchClubs = async () => {
    try {
      setLoading(true);
      const response = await clubService.getAllClubs();
      setClubs(response?.data?.data || []);
    } catch (error) {
      toast.error(error?.message || 'Failed to load clubs');
    } finally {
      setLoading(false);
    }
  };

  const fetchClubMembers = async (clubId) => {
    try {
      const response = await clubService.getClubMembers(clubId);
      setMembers(prev => ({ ...prev, [clubId]: response?.data?.data || response?.data || [] }));
    } catch (error) {
      toast.error('Failed to load club members');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'maxMembers' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      if (editingClub) {
        await clubService.updateClub(editingClub.id, formData);
        toast.success('Club updated successfully');
      } else {
        await clubService.createClub(formData);
        toast.success('Club created successfully');
      }
      resetForm();
      fetchClubs();
    } catch (error) {
      toast.error(error?.message || 'Failed to save club');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClub = (club) => {
    setEditingClub(club);
    setFormData({
      name: club.name,
      description: club.description,
      category: club.category || '',
    });
    setShowForm(true);
  };

  const handleDeleteClub = async (clubId) => {
    if (!window.confirm('Are you sure you want to delete this club?')) return;

    try {
      setLoading(true);
      await clubService.deleteClub(clubId);
      toast.success('Club deleted successfully');
      fetchClubs();
    } catch (error) {
      toast.error(error?.message || 'Failed to delete club');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (clubId, userId) => {
    if (!window.confirm('Remove this member from the club?')) return;

    try {
      await clubService.removeMember(clubId, userId);
      toast.success('Member removed successfully');
      fetchClubMembers(clubId);
    } catch (error) {
      toast.error(error?.message || 'Failed to remove member');
    }
  };

  const handleToggleExpand = async (clubId) => {
    if (expandedClub === clubId) {
      setExpandedClub(null);
    } else {
      setExpandedClub(clubId);
      if (!members[clubId]) {
        await fetchClubMembers(clubId);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
    });
    setEditingClub(null);
    setShowForm(false);
  };

  const isClubAdmin = (club) => {
    return club?.adminId === user?.id || club?.createdBy === user?.id;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Clubs</h1>
          {isAuthenticated && (
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 transition"
            >
              Create Club
            </button>
          )}
        </div>

        {/* Club Creation/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6">
              {editingClub ? 'Edit Club' : 'Create New Club'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Club Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="E.g., Photography Club"
                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                    disabled={loading}
                  >
                    <option value="">Select a category</option>
                    <option value="technical">Technical</option>
                    <option value="sports">Sports</option>
                    <option value="cultural">Cultural</option>
                    <option value="academic">Academic</option>
                    <option value="hobby">Hobby</option>
                    <option value="service">Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your club"
                  rows="4"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Max Members</label>
                <input
                  type="number"
                  name="maxMembers"
                  value={formData.maxMembers}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 p-3 rounded font-semibold text-white transition ${
                    loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-blue-700'
                  }`}
                >
                  {loading ? 'Saving...' : editingClub ? 'Update Club' : 'Create Club'}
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

        {/* Clubs Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading clubs...</p>
          </div>
        ) : clubs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No clubs found. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubs.map(club => (
              <div key={club.id} className="bg-white rounded-lg shadow hover:shadow-lg transition">
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{club.name}</h3>
                  {club.category && (
                    <p className="text-sm text-gray-500 mb-2">📁 {club.category}</p>
                  )}
                  <p className="text-gray-600 mb-4">
                    {truncateText(club.description, 100)}
                  </p>
                  
                  <div className="flex justify-between items-center mb-4 text-sm text-gray-500">
                    <span>👥 {club.memberCount || 0} members</span>
                    <span>Max: {club.maxMembers || '—'}</span>
                  </div>

                  {/* Members Section */}
                  {expandedClub === club.id && members[club.id] && (
                    <div className="mb-4 p-4 bg-gray-50 rounded border border-gray-200">
                      <h4 className="font-semibold mb-3 text-sm">Members</h4>
                      <div className="space-y-2">
                        {members[club.id]?.length === 0 ? (
                          <p className="text-xs text-gray-500">No members yet</p>
                        ) : (
                          members[club.id]?.map(member => (
                            <div key={member.id} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                                  {getInitials(member.name || member.email)}
                                </div>
                                <div>
                                  <p className="font-medium">{member.name || member.email}</p>
                                  <p className="text-xs text-gray-500">{member.role || 'Member'}</p>
                                </div>
                              </div>
                              {isClubAdmin(club) && member.id !== club.adminId && (
                                <button
                                  onClick={() => handleRemoveMember(club.id, member.id)}
                                  className="text-red-600 hover:text-red-800 text-xs font-semibold"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleExpand(club.id)}
                      className="flex-1 p-2 text-sm text-primary border border-primary rounded hover:bg-blue-50 transition font-semibold"
                    >
                      {expandedClub === club.id ? 'Hide Members' : 'View Members'}
                    </button>
                    {isClubAdmin(club) && (
                      <>
                        <button
                          onClick={() => handleEditClub(club)}
                          className="flex-1 p-2 text-sm text-primary border border-primary rounded hover:bg-blue-50 transition font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClub(club.id)}
                          className="flex-1 p-2 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50 transition font-semibold"
                        >
                          Delete
                        </button>
                      </>
                    )}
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

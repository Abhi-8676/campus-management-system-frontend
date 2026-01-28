import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/services.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const EditProfileForm = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    bio: '',
  });
  const [visibility, setVisibility] = useState({
    profileVisibility: 'internal',
    visibleFields: {
      email: false,
      phone: false,
      department: true,
      year: true,
      bio: true,
      clubs: true
    }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (user?._id || user?.id) {
        try {
          const id = user._id || user.id;
          const response = await userService.getUserProfile(id);
          const profile = response.data.user;
          
          setFormData({
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            phoneNumber: profile.phoneNumber || '',
            bio: profile.bio || '',
          });

          if (profile.profileVisibility) {
            setVisibility({
              profileVisibility: profile.profileVisibility,
              visibleFields: {
                email: profile.visibleFields?.email ?? false,
                phone: profile.visibleFields?.phone ?? false,
                department: profile.visibleFields?.department ?? true,
                year: profile.visibleFields?.year ?? true,
                bio: profile.visibleFields?.bio ?? true,
                clubs: profile.visibleFields?.clubs ?? true
              }
            });
          }
        } catch (error) {
          console.error('Failed to fetch profile', error);
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleVisibilityChange = (e) => {
    setVisibility({ ...visibility, profileVisibility: e.target.value });
  };

  const handleFieldToggle = (field) => {
    setVisibility({
      ...visibility,
      visibleFields: {
        ...visibility.visibleFields,
        [field]: !visibility.visibleFields[field]
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = user.id || user._id;
      
      // Update basic profile
      const profileRes = await userService.updateUserProfile(id, formData);
      
      // Update visibility settings
      await userService.updateProfileVisibility(id, visibility);
      
      // Update local store
      const updatedUser = profileRes.data.user;
      // Ensure id property exists for consistency
      if (updatedUser._id && !updatedUser.id) {
        updatedUser.id = updatedUser._id;
      }
      
      setUser({ ...updatedUser, ...visibility });
      
      toast.success('Profile updated successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-primary mb-6">Edit Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Phone Number</label>
            <input
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              className="w-full p-2 border rounded"
            />
          </div>

          <div className="border-t pt-4 mt-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Privacy Settings</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-1">Profile Visibility</label>
              <select
                value={visibility.profileVisibility}
                onChange={handleVisibilityChange}
                className="w-full p-2 border rounded"
              >
                <option value="public">Public (Visible to everyone)</option>
                <option value="internal">Internal (Logged-in users only)</option>
                <option value="private">Private (Only me and admins)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Visible Fields</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(visibility.visibleFields).map(field => (
                  <label key={field} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visibility.visibleFields[field]}
                      onChange={() => handleFieldToggle(field)}
                      className="rounded text-primary focus:ring-primary"
                    />
                    <span className="text-sm capitalize">{field}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={() => navigate('/dashboard')} className="flex-1 py-2 border rounded hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-primary text-white rounded hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
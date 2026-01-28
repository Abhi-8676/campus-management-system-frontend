import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../context/store.js';
import { userService } from '../services/services.js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user) {
      fetchUserProfile();
    }
  }, [isAuthenticated, user, navigate]);

  const fetchUserProfile = async () => {
    try {
      const userId = user._id || user.id;
      if (!userId) return;
      const response = await userService.getUserProfile(userId);
      setUserProfile(response.data.user);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-primary mb-8">Dashboard</h1>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-primary">Profile Information</h2>
                <button onClick={() => navigate('/profile/edit')} className="text-sm bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">Edit</button>
              </div>
              <div className="space-y-3">
                <p><span className="font-semibold">Name:</span> {userProfile?.firstName} {userProfile?.lastName}</p>
                <p><span className="font-semibold">Email:</span> {userProfile?.email}</p>
                <p><span className="font-semibold">Department:</span> {userProfile?.department}</p>
                <p><span className="font-semibold">Year:</span> {userProfile?.year}</p>
                <p><span className="font-semibold">Role:</span> <span className="bg-blue-200 text-blue-800 px-2 py-1 rounded">{userProfile?.role}</span></p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-primary mb-4">Clubs & Memberships</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Member of Clubs:</h3>
                  {userProfile?.clubs?.length > 0 ? (
                    <ul className="list-disc pl-5">
                      {userProfile.clubs.map((club) => (
                        <li key={club._id}>{club.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">Not a member of any clubs yet</p>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Heading Clubs:</h3>
                  {userProfile?.headingClubs?.length > 0 ? (
                    <ul className="list-disc pl-5">
                      {userProfile.headingClubs.map((club) => (
                        <li key={club._id}>{club.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-600">Not heading any clubs</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

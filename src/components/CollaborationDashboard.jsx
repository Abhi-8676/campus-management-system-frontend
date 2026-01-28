import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collaborationService, clubService, eventService } from '../services/services.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const CollaborationDashboard = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [collaboration, setCollaboration] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clubs, setClubs] = useState([]);
  const [showSetup, setShowSetup] = useState(false);
  
  // Setup form state
  const [selectedClubs, setSelectedClubs] = useState([]);
  const [budget, setBudget] = useState(0);

  // Contribution state
  const [contributionTask, setContributionTask] = useState('');
  const [contributionHours, setContributionHours] = useState(0);

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const eventRes = await eventService.getEventById(eventId);
      setEvent(eventRes.data.event);

      try {
        const collabRes = await collaborationService.getCollaboration(eventId);
        setCollaboration(collabRes.data.collaboration);
      } catch (err) {
        // No collaboration exists yet
        setCollaboration(null);
        const clubsRes = await clubService.getAllClubs();
        setClubs(clubsRes.data.data || []);
      }
    } catch (error) {
      toast.error('Failed to load data');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollaboration = async (e) => {
    e.preventDefault();
    if (selectedClubs.length < 2) {
      toast.error('Please select at least 2 clubs');
      return;
    }

    try {
      await collaborationService.createCollaboration({
        eventId,
        clubIds: selectedClubs,
        revenueSharing: {
          totalRevenue: budget,
          sharingModel: 'equal',
          distributionDetails: [] // Backend handles defaults
        }
      });
      toast.success('Collaboration initialized!');
      fetchData();
      setShowSetup(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create collaboration');
    }
  };

  const handleLogContribution = async (e) => {
    e.preventDefault();
    // Find user's club in this collaboration
    const userClub = collaboration.clubs.find(c => 
      user.clubs.some(uc => uc._id === c.club._id) || 
      user.headingClubs.some(hc => hc._id === c.club._id)
    );

    if (!userClub) {
      toast.error('You must be a member of a collaborating club');
      return;
    }

    try {
      await collaborationService.logContribution(eventId, {
        clubId: userClub.club._id,
        taskDescription: contributionTask,
        hoursContributed: Number(contributionHours)
      });
      toast.success('Contribution logged');
      setContributionTask('');
      setContributionHours(0);
      fetchData();
    } catch (error) {
      toast.error('Failed to log contribution');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!collaboration && !showSetup) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-8 text-center">
          <h1 className="text-3xl font-bold text-primary mb-4">Collaboration Dashboard</h1>
          <p className="text-gray-600 mb-6">
            No collaboration has been set up for <strong>{event?.title}</strong> yet.
          </p>
          {(user?.role === 'admin' || user?._id === event?.organizer?._id) ? (
            <button 
              onClick={() => setShowSetup(true)}
              className="bg-primary text-white px-6 py-3 rounded font-semibold hover:bg-blue-700"
            >
              Setup Collaboration
            </button>
          ) : (
            <p className="text-sm text-gray-500">Only the event organizer can initialize collaboration.</p>
          )}
          <div className="mt-6">
            <button onClick={() => navigate(`/events/${eventId}`)} className="text-primary hover:underline">
              Back to Event
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showSetup) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-bold mb-6">Setup Collaboration</h2>
          <form onSubmit={handleCreateCollaboration}>
            <div className="mb-6">
              <label className="block font-semibold mb-2">Select Participating Clubs</label>
              <div className="space-y-2 max-h-60 overflow-y-auto border p-3 rounded">
                {clubs.map(club => (
                  <label key={club._id} className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={selectedClubs.includes(club._id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedClubs([...selectedClubs, club._id]);
                        else setSelectedClubs(selectedClubs.filter(id => id !== club._id));
                      }}
                      className="w-4 h-4"
                    />
                    {club.name}
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">Select at least 2 clubs</p>
            </div>
            
            <div className="mb-6">
              <label className="block font-semibold mb-2">Initial Shared Budget</label>
              <input 
                type="number" 
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full p-2 border rounded"
                min="0"
              />
            </div>

            <div className="flex gap-4">
              <button type="submit" className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700">
                Initialize
              </button>
              <button 
                type="button" 
                onClick={() => setShowSetup(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-1">Collaboration: {event?.title}</h1>
            <p className="text-gray-600">Status: <span className="capitalize font-semibold">{collaboration.status}</span></p>
          </div>
          <button onClick={() => navigate(`/events/${eventId}`)} className="text-gray-600 hover:text-primary">
            Back to Event
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Participating Clubs */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Participating Clubs</h2>
              <div className="space-y-4">
                {collaboration.clubs.map((c, idx) => (
                  <div key={idx} className="border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg">{c.club.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${c.role === 'lead' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                          {c.role.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Contribution Points</p>
                        <p className="font-bold text-xl">{c.contributionPoints}</p>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Budget Allocated:</span> ₹{c.budget?.allocated || 0}
                      </div>
                      <div>
                        <span className="text-gray-500">Spent:</span> ₹{c.budget?.spent || 0}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contributions List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Recent Contributions</h2>
              {collaboration.contributions.length === 0 ? (
                <p className="text-gray-500">No contributions logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {collaboration.contributions.map((contrib, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                      <div>
                        <p className="font-semibold">{contrib.taskDescription}</p>
                        <p className="text-xs text-gray-500">
                          by {contrib.user?.firstName} ({contrib.club?.name})
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="block font-bold">{contrib.hoursContributed} hrs</span>
                        <span className={`text-xs ${contrib.status === 'approved' ? 'text-green-600' : 'text-yellow-600'}`}>
                          {contrib.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Actions & Stats */}
          <div className="space-y-6">
            {/* Log Contribution Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">Log Contribution</h3>
              <form onSubmit={handleLogContribution} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Task</label>
                  <input 
                    type="text" 
                    value={contributionTask}
                    onChange={(e) => setContributionTask(e.target.value)}
                    className="w-full p-2 border rounded"
                    placeholder="What did you do?"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Hours</label>
                  <input 
                    type="number" 
                    value={contributionHours}
                    onChange={(e) => setContributionHours(e.target.value)}
                    className="w-full p-2 border rounded"
                    min="0.5"
                    step="0.5"
                    required
                  />
                </div>
                <button type="submit" className="w-full bg-secondary text-white py-2 rounded hover:bg-green-600">
                  Log Work
                </button>
              </form>
            </div>

            {/* Budget Overview */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">Shared Budget</h3>
              <div className="text-center mb-4">
                <p className="text-gray-500 text-sm">Total Revenue</p>
                <p className="text-3xl font-bold text-green-600">₹{collaboration.revenueSharing?.totalRevenue || 0}</p>
              </div>
              <div className="space-y-2">
                {collaboration.revenueSharing?.distributionDetails?.map((detail, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{collaboration.clubs.find(c => c.club._id === detail.club)?.club.name}</span>
                    <span className="font-mono">{detail.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Button */}
            {collaboration.collaborationChat && (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <h3 className="text-lg font-bold mb-2">Team Chat</h3>
                <p className="text-sm text-gray-500 mb-4">Discuss with all collaborating clubs</p>
                <button 
                  onClick={() => navigate('/messages')}
                  className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
                >
                  Open Chat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
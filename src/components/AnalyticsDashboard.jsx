import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';
import { analyticsService } from '../services/services.js';

export const AnalyticsDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();

  const [dashboardData, setDashboardData] = useState(null);
  const [eventTrends, setEventTrends] = useState(null);
  const [clubAnalytics, setClubAnalytics] = useState(null);
  const [resourceUtilization, setResourceUtilization] = useState(null);
  const [budgetAnalytics, setBudgetAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Check if user is admin
    if (user?.role !== 'admin') {
      toast.error('Only admins can access this page');
      navigate('/');
      return;
    }

    fetchAnalyticsData();
  }, [isAuthenticated, navigate, user]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['overview', 'events', 'clubs', 'resources', 'budget'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [overview, trends, clubs, resources, budget] = await Promise.all([
        analyticsService.getDashboardOverview(),
        analyticsService.getEventParticipationTrends(),
        analyticsService.getClubAnalytics(),
        analyticsService.getResourceUtilization(),
        analyticsService.getBudgetAnalytics()
      ]);

      setDashboardData(overview?.data?.data || overview?.data);
      setEventTrends(trends?.data?.data || trends?.data);
      setClubAnalytics(clubs?.data?.data || clubs?.data);
      setResourceUtilization(resources?.data?.data || resources?.data);
      setBudgetAnalytics(budget?.data?.data || budget?.data);
    } catch (error) {
      toast.error(error?.message || 'Failed to load analytics');
      console.error('Analytics fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = async () => {
    try {
      setExportLoading(true);
      const response = await analyticsService.exportToCSV();
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error('CSV export error:', error);
    } finally {
      setExportLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      setExportLoading(true);
      const response = await analyticsService.exportToExcel();
      
      // Create blob and download
      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel report exported successfully');
    } catch (error) {
      toast.error('Failed to export Excel');
      console.error('Excel export error:', error);
    } finally {
      setExportLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics & Insights</h1>
            <p className="text-gray-600 mt-2">Campus management system performance metrics</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportToCSV}
              disabled={exportLoading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              📊 Export CSV
            </button>
            <button
              onClick={exportToExcel}
              disabled={exportLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              📈 Export Excel
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['overview', 'events', 'clubs', 'resources', 'budget'].map(tab => (
            <button
              key={tab}
              onClick={() => setSearchParams({ tab })}
              className={`px-4 py-2 rounded font-medium transition capitalize ${
                activeTab === tab
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && dashboardData && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Events"
                value={dashboardData?.totalEvents || 0}
                icon="📅"
                trend={dashboardData?.eventsTrend}
              />
              <MetricCard
                title="Total Users"
                value={dashboardData?.totalUsers || 0}
                icon="👥"
                trend={dashboardData?.usersTrend}
              />
              <MetricCard
                title="Active Clubs"
                value={dashboardData?.activeClubs || 0}
                icon="🏢"
                trend={dashboardData?.clubsTrend}
              />
              <MetricCard
                title="Bookings This Month"
                value={dashboardData?.monthlyBookings || 0}
                icon="📋"
                trend={dashboardData?.bookingsTrend}
              />
            </div>

            {dashboardData?.recentActivity && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {dashboardData.recentActivity.slice(0, 5).map((activity, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="text-gray-700">{activity.description}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && eventTrends && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Event Participation Trends</h2>
                <div className="space-y-3">
                  {Array.isArray(eventTrends) ? (
                    eventTrends.map((trend, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 border-b">
                        <span className="font-medium">{trend.eventName || `Event ${idx + 1}`}</span>
                        <span className="text-lg font-bold text-primary">
                          {trend.participants || trend.participationCount || 0} participants
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">
                      {eventTrends?.message || 'No event data available'}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Popular Events</h2>
                <div className="space-y-3">
                  {eventTrends?.popular?.slice(0, 5).map((event, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <span className="font-medium">{event.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 bg-gray-200 rounded w-32">
                          <div
                            className="h-2 bg-blue-600 rounded"
                            style={{
                              width: `${Math.min(
                                ((event.participants || 0) / 100) * 100,
                                100
                              )}%`
                            }}
                          />
                        </div>
                        <span className="text-sm font-bold text-gray-700 w-12">
                          {event.participants || 0}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clubs Tab */}
        {activeTab === 'clubs' && clubAnalytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Club Activity & Engagement</h2>
                <div className="space-y-3">
                  {Array.isArray(clubAnalytics) ? (
                    clubAnalytics.slice(0, 8).map((club, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 border-b">
                        <div>
                          <p className="font-medium">{club.name}</p>
                          <p className="text-sm text-gray-500">{club.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{club.members?.length || 0} members</p>
                          <p className="text-sm text-gray-500">
                            {club.events?.length || 0} events
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">
                      {clubAnalytics?.message || 'No club data available'}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Club Membership Distribution</h2>
                <div className="space-y-3">
                  {clubAnalytics?.distribution?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-20 text-sm">{item.category}</span>
                      <div className="flex-1 h-8 bg-gray-200 rounded flex items-center">
                        <div
                          className="h-8 bg-purple-600 rounded flex items-center justify-center text-white text-xs font-bold"
                          style={{ width: `${Math.min((item.count / 50) * 100, 100)}%` }}
                        >
                          {item.count}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && resourceUtilization && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Resource Utilization Rates</h2>
                <div className="space-y-4">
                  {Array.isArray(resourceUtilization) ? (
                    resourceUtilization.slice(0, 6).map((resource, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between mb-2">
                          <span className="font-medium">{resource.name}</span>
                          <span className="text-sm font-bold text-primary">
                            {Math.round(resource.utilization || 0)}%
                          </span>
                        </div>
                        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-4 bg-gradient-to-r from-green-500 to-blue-600 rounded-full"
                            style={{ width: `${Math.min(resource.utilization || 0, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">
                      {resourceUtilization?.message || 'No resource data available'}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Resource Summary</h2>
                <div className="space-y-2 text-center">
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Available Resources</p>
                    <p className="text-2xl font-bold text-primary">
                      {resourceUtilization?.totalResources || 0}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Active Bookings</p>
                    <p className="text-2xl font-bold text-primary">
                      {resourceUtilization?.activeBookings || 0}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Avg. Utilization</p>
                    <p className="text-2xl font-bold text-primary">
                      {Math.round(resourceUtilization?.averageUtilization || 0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Budget Tab */}
        {activeTab === 'budget' && budgetAnalytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Budget Usage by Department</h2>
                <div className="space-y-4">
                  {budgetAnalytics?.byDepartment?.slice(0, 6).map((dept, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between mb-2">
                        <span className="font-medium">{dept.name}</span>
                        <span className="text-sm font-bold text-primary">
                          ${dept.spent?.toLocaleString() || 0} / ${dept.budget?.toLocaleString() || 0}
                        </span>
                      </div>
                      <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-4 rounded-full ${
                            (dept.spent / dept.budget) * 100 > 80
                              ? 'bg-red-500'
                              : (dept.spent / dept.budget) * 100 > 60
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min((dept.spent / dept.budget) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Overall Budget Status</h2>
                <div className="space-y-3">
                  <div className="p-4 bg-blue-50 rounded">
                    <p className="text-sm text-gray-600">Total Budget</p>
                    <p className="text-3xl font-bold text-blue-600">
                      ${budgetAnalytics?.totalBudget?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded">
                    <p className="text-sm text-gray-600">Total Spent</p>
                    <p className="text-3xl font-bold text-green-600">
                      ${budgetAnalytics?.totalSpent?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded">
                    <p className="text-sm text-gray-600">Remaining</p>
                    <p className="text-3xl font-bold text-yellow-600">
                      ${budgetAnalytics?.remaining?.toLocaleString() || 0}
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded">
                    <p className="text-sm text-gray-600">Usage Rate</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {Math.round(
                        ((budgetAnalytics?.totalSpent || 0) / (budgetAnalytics?.totalBudget || 1)) * 100
                      )}
                      %
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard = ({ title, value, icon, trend }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value?.toLocaleString?.() || value}</p>
        {trend && (
          <p
            className={`text-sm mt-2 ${
              trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
            }`}
          >
            {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}% from last month
          </p>
        )}
      </div>
      <div className="text-4xl opacity-50">{icon}</div>
    </div>
  </div>
);

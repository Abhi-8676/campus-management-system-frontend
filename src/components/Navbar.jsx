import React, { useState } from 'react';
import { useAuthStore } from '../context/store.js';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [analyticsDropdownOpen, setAnalyticsDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
    setAnalyticsDropdownOpen(false);
  };

  return (
    <nav className="bg-primary text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <div 
          className="text-2xl font-bold cursor-pointer hover:opacity-80 transition"
          onClick={() => handleNavClick('/')}
        >
          🎓 Campus Hub
        </div>

        {/* Desktop Menu */}
        <div className="hidden xl:flex gap-6 items-center">
          <button onClick={() => handleNavClick('/')} className="hover:text-gray-200 transition">
            Home
          </button>
          <button onClick={() => handleNavClick('/events')} className="hover:text-gray-200 transition">
            Events
          </button>
          <button onClick={() => handleNavClick('/resources')} className="hover:text-gray-200 transition">
            Resources
          </button>

          {isAuthenticated ? (
            <>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <button onClick={() => handleNavClick('/events/create')} className="hover:text-gray-200 transition">
                  + Create Event
                </button>
              )}
              <button onClick={() => handleNavClick('/bookings')} className="hover:text-gray-200 transition">
                My Bookings
              </button>
              <button onClick={() => handleNavClick('/clubs')} className="hover:text-gray-200 transition">
                Clubs
              </button>
              <button onClick={() => handleNavClick('/reminders')} className="hover:text-gray-200 transition">
                Reminders
              </button>
              <button onClick={() => handleNavClick('/messages')} className="hover:text-gray-200 transition">
                Messages
              </button>
              <button onClick={() => handleNavClick('/notifications')} className="hover:text-gray-200 transition">
                🔔
              </button>
              <button onClick={() => handleNavClick('/dashboard')} className="hover:text-gray-200 transition">
                Dashboard
              </button>
              {user?.role === 'admin' && (
                <div className="flex gap-4 items-center">
                  <button onClick={() => handleNavClick('/admin/events')} className="hover:text-gray-200 transition text-sm">
                    📋 Approve Events
                  </button>
                  <button onClick={() => handleNavClick('/admin/bookings')} className="hover:text-gray-200 transition text-sm">
                    ✓ Approve Bookings
                  </button>
                  <div className="relative">
                    <button 
                      onClick={() => setAnalyticsDropdownOpen(!analyticsDropdownOpen)} 
                      className="hover:text-gray-200 transition text-sm flex items-center gap-1"
                    >
                      📊 Analytics ▾
                    </button>
                    {analyticsDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 text-gray-800">
                        {['Overview', 'Events', 'Clubs', 'Resources', 'Budget'].map((item) => (
                          <button
                            key={item}
                            onClick={() => handleNavClick(`/analytics?tab=${item.toLowerCase()}`)}
                            className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              <button 
                onClick={handleLogout}
                className="bg-danger px-4 py-2 rounded hover:bg-red-600 transition font-semibold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => handleNavClick('/login')}
                className="hover:text-gray-200 transition"
              >
                Login
              </button>
              <button 
                onClick={() => handleNavClick('/register')}
                className="bg-secondary px-4 py-2 rounded hover:bg-green-600 transition font-semibold"
              >
                Register
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="xl:hidden text-white text-2xl"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-primary border-t border-blue-600 p-4 mt-4 space-y-3 max-h-[80vh] overflow-y-auto">
          <button onClick={() => handleNavClick('/')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
            Home
          </button>
          <button onClick={() => handleNavClick('/events')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
            Events
          </button>
          <button onClick={() => handleNavClick('/resources')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
            Resources
          </button>

          {isAuthenticated ? (
            <>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <button onClick={() => handleNavClick('/events/create')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                  + Create Event
                </button>
              )}
              <button onClick={() => handleNavClick('/bookings')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                My Bookings
              </button>
              <button onClick={() => handleNavClick('/clubs')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                Clubs
              </button>
              <button onClick={() => handleNavClick('/reminders')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                Reminders
              </button>
              <button onClick={() => handleNavClick('/messages')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                Messages
              </button>
              <button onClick={() => handleNavClick('/notifications')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                Notifications
              </button>
              <button onClick={() => handleNavClick('/dashboard')} className="block w-full text-left hover:bg-blue-600 p-2 rounded">
                Dashboard
              </button>
              {user?.role === 'admin' && (
                <>
                  <button onClick={() => handleNavClick('/admin/events')} className="block w-full text-left hover:bg-blue-600 p-2 rounded text-sm">
                    📋 Approve Events
                  </button>
                  <button onClick={() => handleNavClick('/admin/bookings')} className="block w-full text-left hover:bg-blue-600 p-2 rounded text-sm">
                    ✓ Approve Bookings
                  </button>
                  <div className="bg-blue-800 rounded p-2 mt-1">
                    <p className="text-xs font-semibold text-blue-200 mb-2 uppercase px-2">📊 Analytics</p>
                    {['Overview', 'Events', 'Clubs', 'Resources', 'Budget'].map((item) => (
                      <button
                        key={item}
                        onClick={() => handleNavClick(`/analytics?tab=${item.toLowerCase()}`)}
                        className="block w-full text-left hover:bg-blue-700 p-2 rounded text-sm pl-4"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button 
                onClick={handleLogout}
                className="block w-full text-left bg-danger hover:bg-red-600 p-2 rounded font-semibold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => handleNavClick('/login')}
                className="block w-full text-left hover:bg-blue-600 p-2 rounded"
              >
                Login
              </button>
              <button 
                onClick={() => handleNavClick('/register')}
                className="block w-full text-left bg-secondary hover:bg-green-600 p-2 rounded font-semibold"
              >
                Register
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

import React from 'react';

export const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary text-white">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">Campus Resource & Event Management System</h1>
          <p className="text-xl mb-8 opacity-90">
            Centralize campus resources, clubs, and events in one unified platform
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-16">
            <div className="bg-white bg-opacity-10 backdrop-blur p-6 rounded-lg">
              <h3 className="text-2xl font-bold mb-3">📅 Events</h3>
              <p>Create, manage, and discover campus events with ease</p>
            </div>
            <div className="bg-white bg-opacity-10 backdrop-blur p-6 rounded-lg">
              <h3 className="text-2xl font-bold mb-3">🏛️ Resources</h3>
              <p>Book campus resources including halls, labs, and equipment</p>
            </div>
            <div className="bg-white bg-opacity-10 backdrop-blur p-6 rounded-lg">
              <h3 className="text-2xl font-bold mb-3">👥 Clubs</h3>
              <p>Connect with clubs and manage club activities</p>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <a href="/events" className="bg-white text-primary px-8 py-3 rounded-lg font-bold hover:bg-gray-100">
              Browse Events
            </a>
            <a href="/resources" className="border-2 border-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-primary transition">
              View Resources
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

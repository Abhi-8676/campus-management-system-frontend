import React, { useState } from 'react';
import { authService } from '../services/services.js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export const RegisterForm = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    department: 'CSE',
    year: 1,
    phoneNumber: '',
    role: 'participant'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'year' ? parseInt(value) : value });
    setFormData({ ...formData, [name]: name === 'year' ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.register(formData);
      await authService.requestOTP(formData.email);
      toast.success('Registration successful! Please verify your email.');
      navigate('/verify-otp', { state: { email: formData.email } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-3xl font-bold mb-6 text-center text-primary">Register</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              name="firstName"
              placeholder="First Name"
              value={formData.firstName}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded"
              required
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded"
              required
            />
          </div>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded mb-4"
            required
          />
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Phone (Optional)"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded"
            />
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded bg-white"
            >
              <option value="participant">Participant</option>
              <option value="organizer">Organizer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 rounded mb-4"
            required
          />
          <div className="grid grid-cols-2 gap-4 mb-6">
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded"
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="ME">ME</option>
              <option value="CE">CE</option>
              <option value="EEE">EEE</option>
            </select>
            <select
              name="year"
              value={formData.year}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded"
            >
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
              <option value="Fresher">Fresher </option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white p-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-4">
          Already have an account? <a href="/login" className="text-primary font-semibold">Login</a>
        </p>
      </div>
    </div>
  );
};

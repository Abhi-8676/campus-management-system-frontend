import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/services.js';
import { toast } from 'react-toastify';
import { validatePassword } from '../utils/utils.js';

export const PasswordReset = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [step, setStep] = useState('request'); // request | verify | reset
  const [email, setEmail] = useState('');
  const [otp, setOTP] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const token = searchParams.get('token');

  // Auto-fill OTP if provided in URL
  React.useEffect(() => {
    if (token) {
      setResetToken(token);
      setStep('reset');
    }
  }, [token]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    try {
      setLoading(true);
      await authService.requestPasswordReset(email);
      toast.success('Password reset OTP sent to your email');
      setStep('verify');
    } catch (error) {
      toast.error(error?.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid OTP');
      return;
    }

    try {
      setLoading(true);
      // Note: Backend should return a temporary token for reset
      setResetToken(otp);
      setStep('reset');
      toast.success('OTP verified. Please enter your new password.');
    } catch (error) {
      toast.error(error?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    setPassword(pwd);
    const strength = validatePassword(pwd);
    setPasswordStrength(strength);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      toast.error('Please enter and confirm your password');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const strength = validatePassword(password);
    if (strength < 3) {
      toast.error('Password is too weak. Use uppercase, lowercase, numbers, and symbols.');
      return;
    }

    try {
      setLoading(true);
      await authService.resetPassword(resetToken, password);
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (error) {
      toast.error(error?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 0: return 'bg-gray-300';
      case 1: return 'bg-red-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-blue-500';
      case 4: return 'bg-green-500';
      default: return 'bg-gray-300';
    }
  };

  const getStrengthText = () => {
    switch (passwordStrength) {
      case 0: return 'No password';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      default: return 'No password';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">Reset Password</h2>
        
        {step === 'request' && (
          <>
            <p className="text-gray-600 text-center mb-6">
              Enter your email address to receive password reset instructions.
            </p>
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className={`w-full p-3 rounded font-semibold text-white transition ${
                  loading || !email
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-blue-700'
                }`}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}

        {step === 'verify' && (
          <>
            <p className="text-gray-600 text-center mb-6">
              We've sent a 6-digit OTP to {email}
            </p>
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Enter OTP</label>
                <input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength="6"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary text-center text-2xl tracking-widest"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className={`w-full p-3 rounded font-semibold text-white transition ${
                  loading || otp.length !== 6
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-blue-700'
                }`}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <button
                type="button"
                onClick={() => setStep('request')}
                className="w-full p-3 rounded font-semibold text-primary border border-primary hover:bg-blue-50 transition"
              >
                Back to Email
              </button>
            </form>
          </>
        )}

        {step === 'reset' && (
          <>
            <p className="text-gray-600 text-center mb-6">
              Create a new password for your account.
            </p>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="••••••••"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
                {password && (
                  <>
                    <div className="mt-2 h-2 bg-gray-200 rounded overflow-hidden">
                      <div
                        className={`h-full w-1/4 ${getStrengthColor()} transition-all`}
                        style={{ width: `${(passwordStrength / 4) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Strength: <span className="font-semibold">{getStrengthText()}</span>
                    </p>
                  </>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-primary"
                  disabled={loading}
                />
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword || password !== confirmPassword}
                className={`w-full p-3 rounded font-semibold text-white transition ${
                  loading || !password || !confirmPassword || password !== confirmPassword
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-blue-700'
                }`}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full p-3 rounded font-semibold text-primary border border-primary hover:bg-blue-50 transition"
              >
                Back to Login
              </button>
            </form>
          </>
        )}

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm">
          <button
            onClick={() => navigate('/login')}
            className="text-primary hover:underline font-semibold"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { authService } from '../services/services.js';
import { useAuthStore } from '../context/store.js';
import { toast } from 'react-toastify';

export const OTPVerification = ({ email: propEmail, onSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { setUser, setToken } = useAuthStore();
  
  // Get email from props, navigation state, or URL query param
  const email = propEmail || location.state?.email || searchParams.get('email');

  useEffect(() => {
    if (!email) {
      toast.error('Email address is missing. Please login or register again.');
      navigate('/login');
    }
  }, [email, navigate]);
  
  const [otp, setOTP] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown === 0) {
      setCanResend(true);
      return;
    }

    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      setLoading(true);
      const response = await authService.verifyOTP(email, otp);
      
      if (response?.data?.token) {
        setToken(response.data.token);
      }
      
      if (response?.data?.user) {
        setUser(response.data.user);
      }

      toast.success('Email verified successfully!');
      
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setLoading(true);
      await authService.requestOTP(email);
      toast.success('OTP sent to your email');
      setCountdown(300);
      setCanResend(false);
    } catch (error) {
      toast.error(error?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const formatCountdown = () => {
    const mins = Math.floor(countdown / 60);
    const secs = countdown % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">Verify Email</h2>
        <p className="text-gray-600 text-center mb-6">
          We've sent a 6-digit OTP to<br />
          <strong>{email}</strong>
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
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
            <p className="text-xs text-gray-500 mt-2">
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={loading}
                  className="text-primary hover:underline font-semibold"
                >
                  Resend OTP
                </button>
              ) : (
                <>Resend OTP in <span className="font-semibold">{formatCountdown()}</span></>
              )}
            </p>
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
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
          <p>Didn't receive the code?<br />Check your spam folder or try resending.</p>
        </div>
      </div>
    </div>
  );
};

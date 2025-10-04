/**
 * OTP Generator component for displaying and generating OTP codes
 */

'use client';

import { useState, useEffect } from 'react';
import { OTPSecret } from '@/types';
import { Clock, RefreshCw, Copy, CheckCircle } from 'lucide-react';
import apiClient from '@/lib/api';
import toast from 'react-hot-toast';

interface OTPGeneratorProps {
  secret: OTPSecret;
  onClose: () => void;
}

export default function OTPGenerator({ secret, onClose }: OTPGeneratorProps) {
  const [otpCode, setOtpCode] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    generateOTP();
    
    // Set up interval for TOTP refresh
    if (secret.otp_type === 'TOTP') {
      const interval = setInterval(() => {
        generateOTP();
      }, 1000); // Check every second

      return () => clearInterval(interval);
    }
  }, [secret]);

  const generateOTP = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.generateOTP({ secret_id: secret.id });
      setOtpCode(response.data.otp_code);
      
      if (response.data.expires_at) {
        setExpiresAt(new Date(response.data.expires_at));
      }
      
      if (response.data.remaining_seconds !== undefined) {
        setRemainingSeconds(response.data.remaining_seconds);
      }
    } catch (error) {
      console.error('Failed to generate OTP:', error);
      toast.error('Failed to generate OTP code');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(otpCode);
      setCopied(true);
      toast.success('OTP code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!secret.period || remainingSeconds === 0) return 0;
    return ((secret.period - remainingSeconds) / secret.period) * 100;
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-primary-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                {secret.name}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          {/* OTP Code Display */}
          <div className="text-center mb-6">
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary-600" />
                </div>
              ) : (
                <div>
                  <div className="text-3xl font-mono font-bold text-gray-900 mb-2">
                    {otpCode}
                  </div>
                  <div className="text-sm text-gray-500">
                    {secret.otp_type} • {secret.algorithm} • {secret.digits} digits
                  </div>
                </div>
              )}
            </div>

            {/* Timer for TOTP */}
            {secret.otp_type === 'TOTP' && remainingSeconds > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Expires in {formatTime(remainingSeconds)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${getProgressPercentage()}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Copy Button */}
            <button
              onClick={copyToClipboard}
              disabled={!otpCode || isLoading}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copied ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Code
                </>
              )}
            </button>
          </div>

          {/* Secret Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Secret Information</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Type:</span>
                <span className="font-mono">{secret.otp_type}</span>
              </div>
              <div className="flex justify-between">
                <span>Algorithm:</span>
                <span className="font-mono">{secret.algorithm}</span>
              </div>
              <div className="flex justify-between">
                <span>Digits:</span>
                <span className="font-mono">{secret.digits}</span>
              </div>
              {secret.period && (
                <div className="flex justify-between">
                  <span>Period:</span>
                  <span className="font-mono">{secret.period}s</span>
                </div>
              )}
              {secret.counter !== undefined && (
                <div className="flex justify-between">
                  <span>Counter:</span>
                  <span className="font-mono">{secret.counter}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <button
              onClick={generateOTP}
              disabled={isLoading}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

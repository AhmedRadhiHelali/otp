/**
 * Login page component
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/lib/auth';
import { LoginFormData } from '@/types';
import { Shield, Eye, EyeOff, User, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestUsername, setGuestUsername] = useState('');
  const { login, loginAsGuest, isLoading } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);
      router.push('/dashboard');
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  const handleGuestLogin = async () => {
    try {
      const username = guestUsername.trim() || `guest_${Date.now()}`;
      await loginAsGuest(username, 'Guest User');
      router.push('/dashboard');
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  const handleQuickGuestLogin = async () => {
    try {
      const username = `guest_${Date.now()}`;
      await loginAsGuest(username, 'Guest User');
      router.push('/dashboard');
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="card p-8">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
              <Shield className="h-6 w-6 text-primary-600" />
            </div>
            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Or{' '}
              <Link
                href="/auth/register"
                className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
              >
                create a new account
              </Link>
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  Username or Email
                </label>
                <input
                  {...register('username', {
                    required: 'Username or email is required',
                    minLength: {
                      value: 1,
                      message: 'Username or email is required',
                    },
                  })}
                  type="text"
                  autoComplete="username"
                  className="mt-1 input w-full"
                  placeholder="Enter your username or email"
                />
                {errors.username && (
                  <p className="mt-1 text-sm text-danger-600">{errors.username.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="mt-1 relative">
                  <input
                    {...register('password', {
                      required: 'Password is required',
                    })}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="input w-full pr-10"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-danger-600">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  'Sign in'
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>

              {!showGuestForm ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleQuickGuestLogin}
                    disabled={isLoading}
                    className="w-full flex justify-center items-center px-4 py-3 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <Sparkles className="h-5 w-5 mr-2 text-purple-500" />
                    Quick Guest Login
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowGuestForm(true)}
                    disabled={isLoading}
                    className="w-full flex justify-center items-center px-4 py-2 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    Choose Guest Username
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="guest-username" className="block text-sm font-medium text-gray-700 mb-1">
                      Guest Username
                    </label>
                    <input
                      id="guest-username"
                      type="text"
                      value={guestUsername}
                      onChange={(e) => setGuestUsername(e.target.value)}
                      placeholder="Enter your guest username"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={handleGuestLogin}
                      disabled={isLoading}
                      className="flex-1 flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      Login as Guest
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowGuestForm(false)}
                      disabled={isLoading}
                      className="flex-1 flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="text-center">
              <Link
                href="/"
                className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
              >
                ← Back to home
              </Link>
            </div>
          </form>
        </div>

        {/* Guest info card */}
        <div className="card p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <div className="flex items-start">
            <Sparkles className="h-6 w-6 text-purple-500 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-purple-800">Guest Access</h3>
              <p className="mt-1 text-sm text-purple-600">
                Try the app instantly with a temporary guest account. No registration required!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
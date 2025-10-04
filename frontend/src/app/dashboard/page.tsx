/**
 * Dashboard main page component
 */

'use client';

import { useAuth } from '@/lib/auth';
import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';
import { OTPSecret } from '@/types';
import { Shield, Key, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [secrets, setSecrets] = useState<OTPSecret[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSecrets = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        const response = await apiClient.getOTPSecrets();
        setSecrets(response.data);
      } catch (error) {
        console.error('Failed to fetch OTP secrets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSecrets();
  }, [user]);

  const stats = [
    {
      name: 'Total Secrets',
      value: secrets?.length || 0,
      icon: Key,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Active Secrets',
      value: secrets?.filter(s => s.is_active).length || 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'TOTP Secrets',
      value: secrets?.filter(s => s.otp_type === 'TOTP').length || 0,
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      name: 'HOTP Secrets',
      value: secrets?.filter(s => s.otp_type === 'HOTP').length || 0,
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back, {user?.full_name || user?.username}! Here's an overview of your OTP secrets.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="card-content">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 rounded-md p-3 ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {isLoading ? (
                          <div className="animate-pulse bg-gray-200 h-6 w-8 rounded"></div>
                        ) : (
                          stat.value
                        )}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Secrets */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="card-title">Recent OTP Secrets</h2>
              <p className="card-description">
                Your most recently created OTP secrets
              </p>
            </div>
            <Link
              href="/dashboard/secrets"
              className="btn-primary btn-md"
            >
              <Key className="h-4 w-4 mr-2" />
              Manage Secrets
            </Link>
          </div>
        </div>
        <div className="card-content">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : secrets && secrets.length > 0 ? (
            <div className="space-y-4">
              {secrets.slice(0, 5).map((secret) => (
                <div key={secret.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <Key className="h-5 w-5 text-primary-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">{secret.name}</h3>
                      <p className="text-sm text-gray-500">
                        {secret.otp_type} • {secret.algorithm} • {secret.digits} digits
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      secret.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {secret.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Key className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No OTP secrets</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first OTP secret.
              </p>
              <div className="mt-6">
                <Link
                  href="/dashboard/secrets"
                  className="btn-primary btn-md"
                >
                  <Key className="h-4 w-4 mr-2" />
                  Create Secret
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
          <p className="card-description">
            Common tasks and shortcuts
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/dashboard/secrets"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg border border-gray-200 hover:border-gray-300"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-primary-100 text-primary-600 ring-4 ring-white">
                  <Key className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-medium">
                  <span className="absolute inset-0" />
                  Create OTP Secret
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Add a new TOTP or HOTP secret to your account.
                </p>
              </div>
            </Link>

            <Link
              href="/dashboard/profile"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg border border-gray-200 hover:border-gray-300"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-secondary-100 text-secondary-600 ring-4 ring-white">
                  <Shield className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-medium">
                  <span className="absolute inset-0" />
                  Update Profile
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Manage your account settings and preferences.
                </p>
              </div>
            </Link>

            {user?.is_admin && (
              <Link
                href="/dashboard/admin"
                className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg border border-gray-200 hover:border-gray-300"
              >
                <div>
                  <span className="rounded-lg inline-flex p-3 bg-warning-100 text-warning-600 ring-4 ring-white">
                    <Shield className="h-6 w-6" />
                  </span>
                </div>
                <div className="mt-8">
                  <h3 className="text-lg font-medium">
                    <span className="absolute inset-0" />
                    Admin Panel
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Manage users and system settings.
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


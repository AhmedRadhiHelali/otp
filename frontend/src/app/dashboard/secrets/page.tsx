/**
 * OTP Secrets management page
 */

'use client';

import { useAuth } from '@/lib/auth';
import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';
import { OTPSecret, OTPSecretWithQR } from '@/types';
import { 
  Key, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Copy, 
  QrCode,
  Clock,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Play
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import OTPSecretForm from '@/components/OTPSecretForm';
import OTPGenerator from '@/components/OTPGenerator';

export default function OTPSecretsPage() {
  const { user } = useAuth();
  const [secrets, setSecrets] = useState<OTPSecret[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSecret, setEditingSecret] = useState<OTPSecret | null>(null);
  const [showQR, setShowQR] = useState<number | null>(null);
  const [showSecret, setShowSecret] = useState<number | null>(null);
  const [generatingSecret, setGeneratingSecret] = useState<OTPSecret | null>(null);

  const fetchSecrets = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getOTPSecrets();
      setSecrets(response.data || []);
    } catch (error) {
      console.error('Failed to fetch OTP secrets:', error);
      toast.error('Failed to load OTP secrets');
      setSecrets([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSecrets();
  }, []);

  const handleCreateSecret = async (formData: any) => {
    try {
      const response = await apiClient.createOTPSecret(formData);
      setSecrets([...secrets, response.data]);
      setShowCreateForm(false);
      toast.success('OTP secret created successfully!');
    } catch (error) {
      console.error('Failed to create OTP secret:', error);
      toast.error('Failed to create OTP secret');
    }
  };

  const handleUpdateSecret = async (secretId: number, formData: any) => {
    try {
      const response = await apiClient.updateOTPSecret(secretId, formData);
      setSecrets(secrets.map(s => s.id === secretId ? response.data : s));
      setEditingSecret(null);
      toast.success('OTP secret updated successfully!');
    } catch (error) {
      console.error('Failed to update OTP secret:', error);
      toast.error('Failed to update OTP secret');
    }
  };

  const handleDeleteSecret = async (secretId: number) => {
    if (!confirm('Are you sure you want to delete this OTP secret?')) return;
    
    try {
      await apiClient.deleteOTPSecret(secretId);
      setSecrets(secrets.filter(s => s.id !== secretId));
      toast.success('OTP secret deleted successfully!');
    } catch (error) {
      console.error('Failed to delete OTP secret:', error);
      toast.error('Failed to delete OTP secret');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const maskSecret = (secret: string | undefined) => {
    if (!secret || secret.length <= 8) return '••••••••';
    const start = secret.substring(0, 4);
    const end = secret.substring(secret.length - 4);
    const middle = '•'.repeat(secret.length - 8);
    return `${start}${middle}${end}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">OTP Secrets</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your OTP secrets for two-factor authentication
            {user?.is_guest && (
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Guest Mode
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary btn-md"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Secret
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0 rounded-md p-3 bg-blue-100">
                <Key className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Secrets</dt>
                  <dd className="text-lg font-medium text-gray-900">{secrets?.length || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0 rounded-md p-3 bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {secrets?.filter(s => s.is_active).length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0 rounded-md p-3 bg-purple-100">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">TOTP</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {secrets?.filter(s => s.otp_type === 'TOTP').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0 rounded-md p-3 bg-orange-100">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">HOTP</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {secrets?.filter(s => s.otp_type === 'HOTP').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secrets List */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Your OTP Secrets</h3>
          <button
            onClick={fetchSecrets}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        <div className="card-content">
          {!secrets || secrets.length === 0 ? (
            <div className="text-center py-12">
              <Key className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No OTP secrets</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first OTP secret.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="btn-primary btn-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Secret
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {secrets && secrets.map((secret) => (
                <div key={secret.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          {secret.otp_type === 'TOTP' ? (
                            <Clock className="h-5 w-5 text-primary-600" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-primary-600" />
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {secret.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {secret.otp_type} • {secret.algorithm} • {secret.digits} digits
                          {secret.issuer && ` • ${secret.issuer}`}
                        </p>
                        <div className="mt-1 flex items-center space-x-2">
                          <span className="text-xs text-gray-500">Secret:</span>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {showSecret === secret.id ? secret.secret_key : maskSecret(secret.secret_key)}
                          </code>
                          <button
                            onClick={() => setShowSecret(showSecret === secret.id ? null : secret.id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {showSecret === secret.id ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </button>
                          <button
                            onClick={() => copyToClipboard(secret.secret_key)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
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
                      <button
                        onClick={() => setGeneratingSecret(secret)}
                        className="text-green-400 hover:text-green-600"
                        title="Generate OTP"
                      >
                        <Play className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setShowQR(showQR === secret.id ? null : secret.id)}
                        className="text-gray-400 hover:text-gray-600"
                        title="Show QR Code"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditingSecret(secret)}
                        className="text-gray-400 hover:text-gray-600"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteSecret(secret.id)}
                        className="text-red-400 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* QR Code Display */}
                  {showQR === secret.id && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">QR Code for {secret.name}</p>
                        <div className="inline-block p-2 bg-white rounded border">
                          {/* QR Code would be displayed here */}
                          <div className="w-32 h-32 bg-gray-200 rounded flex items-center justify-center">
                            <QrCode className="h-8 w-8 text-gray-400" />
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Scan this QR code with your authenticator app
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Guest User Notice */}
      {user?.is_guest && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-purple-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-purple-800">Guest Mode</h3>
              <div className="mt-2 text-sm text-purple-700">
                <p>
                  You're using the app as a guest. Your OTP secrets are temporary and will be lost when you log out.
                  Consider creating a regular account to save your secrets permanently.
                </p>
              </div>
              <div className="mt-4">
                <Link
                  href="/auth/register"
                  className="text-sm font-medium text-purple-600 hover:text-purple-500"
                >
                  Create a permanent account →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OTP Secret Form */}
      <OTPSecretForm
        secret={editingSecret}
        onSubmit={editingSecret ? 
          (data) => handleUpdateSecret(editingSecret.id, data) : 
          handleCreateSecret
        }
        onCancel={() => {
          setShowCreateForm(false);
          setEditingSecret(null);
        }}
        isOpen={showCreateForm || !!editingSecret}
      />

      {/* OTP Generator */}
      {generatingSecret && (
        <OTPGenerator
          secret={generatingSecret}
          onClose={() => setGeneratingSecret(null)}
        />
      )}
    </div>
  );
}

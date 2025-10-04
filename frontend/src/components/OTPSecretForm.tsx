/**
 * OTP Secret creation and editing form component
 */

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { OTPSecret, OTPSecretFormData } from '@/types';
import { X, Key, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface OTPSecretFormProps {
  secret?: OTPSecret | null;
  onSubmit: (data: OTPSecretFormData) => Promise<void>;
  onCancel: () => void;
  isOpen: boolean;
}

export default function OTPSecretForm({ secret, onSubmit, onCancel, isOpen }: OTPSecretFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<OTPSecretFormData>({
    defaultValues: {
      name: secret?.name || '',
      otp_type: secret?.otp_type || 'TOTP',
      algorithm: secret?.algorithm || 'SHA1',
      digits: secret?.digits || 6,
      period: secret?.period || 30,
      counter: secret?.counter || 0,
      issuer: secret?.issuer || '',
    }
  });

  const otpType = watch('otp_type');

  const handleFormSubmit = async (data: OTPSecretFormData) => {
    try {
      setIsSubmitting(true);
      await onSubmit(data);
      reset();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Key className="h-5 w-5 text-primary-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                {secret ? 'Edit OTP Secret' : 'Create OTP Secret'}
              </h3>
            </div>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            {/* Basic Fields */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Name *
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="e.g., My Bank Account"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="otp_type" className="block text-sm font-medium text-gray-700">
                OTP Type *
              </label>
              <div className="mt-1 space-y-2">
                <label className="flex items-center">
                  <input
                    {...register('otp_type')}
                    type="radio"
                    value="TOTP"
                    className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <Clock className="h-4 w-4 text-blue-500 mr-2" />
                    <span className="text-sm text-gray-700">TOTP (Time-based)</span>
                  </div>
                </label>
                <label className="flex items-center">
                  <input
                    {...register('otp_type')}
                    type="radio"
                    value="HOTP"
                    className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300"
                  />
                  <div className="ml-3 flex items-center">
                    <AlertCircle className="h-4 w-4 text-orange-500 mr-2" />
                    <span className="text-sm text-gray-700">HOTP (Counter-based)</span>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="issuer" className="block text-sm font-medium text-gray-700">
                Issuer (Optional)
              </label>
              <input
                {...register('issuer')}
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="e.g., My Bank"
              />
            </div>

            {/* Advanced Settings Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                {showAdvanced ? 'Hide' : 'Show'} Advanced Settings
              </button>
            </div>

            {/* Advanced Settings */}
            {showAdvanced && (
              <div className="space-y-4 border-t pt-4">
                <div>
                  <label htmlFor="algorithm" className="block text-sm font-medium text-gray-700">
                    Algorithm
                  </label>
                  <select
                    {...register('algorithm')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  >
                    <option value="SHA1">SHA1</option>
                    <option value="SHA256">SHA256</option>
                    <option value="SHA512">SHA512</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="digits" className="block text-sm font-medium text-gray-700">
                    Digits
                  </label>
                  <select
                    {...register('digits', { valueAsNumber: true })}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  >
                    <option value={6}>6 digits</option>
                    <option value={7}>7 digits</option>
                    <option value={8}>8 digits</option>
                  </select>
                </div>

                {otpType === 'TOTP' && (
                  <div>
                    <label htmlFor="period" className="block text-sm font-medium text-gray-700">
                      Period (seconds)
                    </label>
                    <input
                      {...register('period', { valueAsNumber: true })}
                      type="number"
                      min="15"
                      max="300"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>
                )}

                {otpType === 'HOTP' && (
                  <div>
                    <label htmlFor="counter" className="block text-sm font-medium text-gray-700">
                      Initial Counter
                    </label>
                    <input
                      {...register('counter', { valueAsNumber: true })}
                      type="number"
                      min="0"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : (secret ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

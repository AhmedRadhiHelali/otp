/**
 * OTP utility functions
 */

import { formatDistanceToNow, format } from 'date-fns';

/**
 * Format OTP code with spaces for better readability
 */
export function formatOTPCode(code: string): string {
  if (code.length <= 6) {
    return code;
  }
  return code.replace(/(.{3})/g, '$1 ').trim();
}

/**
 * Format time remaining for TOTP
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return 'Expired';
  return `${seconds}s`;
}

/**
 * Get OTP type display name
 */
export function getOTPTypeDisplayName(type: 'TOTP' | 'HOTP'): string {
  return type === 'TOTP' ? 'Time-based OTP' : 'Counter-based OTP';
}

/**
 * Get algorithm display name
 */
export function getAlgorithmDisplayName(algorithm: 'SHA1' | 'SHA256' | 'SHA512'): string {
  const names = {
    SHA1: 'SHA-1',
    SHA256: 'SHA-256',
    SHA512: 'SHA-512',
  };
  return names[algorithm];
}

/**
 * Format relative time
 */
export function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return 'Unknown time';
  }
}

/**
 * Format absolute time
 */
export function formatAbsoluteTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return format(date, 'PPpp');
  } catch {
    return 'Unknown time';
  }
}

/**
 * Validate OTP code format
 */
export function validateOTPCode(code: string): boolean {
  return /^\d{6,8}$/.test(code);
}

/**
 * Generate a random secret key (for display purposes)
 */
export function generateRandomSecret(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Mask secret key for display
 */
export function maskSecretKey(secret: string): string {
  if (secret.length <= 8) {
    return '••••••••';
  }
  const start = secret.substring(0, 4);
  const end = secret.substring(secret.length - 4);
  const middle = '•'.repeat(secret.length - 8);
  return `${start}${middle}${end}`;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}


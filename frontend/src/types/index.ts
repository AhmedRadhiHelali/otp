/**
 * TypeScript type definitions for the OTP Microservice frontend
 */

export interface User {
  id: number;
  email?: string;  // Made optional for guest users
  username: string;
  full_name?: string;
  is_active: boolean;
  is_admin: boolean;
  is_guest: boolean;  // New field for guest users
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface OTPSecret {
  id: number;
  user_id: number;
  name: string;
  secret_key: string;
  otp_type: 'TOTP' | 'HOTP';
  algorithm: 'SHA1' | 'SHA256' | 'SHA512';
  digits: number;
  period?: number;
  counter?: number;
  issuer?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OTPSecretWithQR extends OTPSecret {
  qr_code_data: string;
}

export interface OTPValidationAttempt {
  id: number;
  secret_id: number;
  otp_code: string;
  is_valid: boolean;
  ip_address?: string;
  timestamp: string;
  failure_reason?: string;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email?: string;  // Made optional for guest users
  username: string;
  full_name?: string;
  password?: string;  // Made optional for guest users
  is_guest?: boolean;  // New field for guest users
}

export interface GuestLoginRequest {
  username: string;
  full_name?: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface OTPGenerateRequest {
  secret_id: number;
}

export interface OTPGenerateResponse {
  otp_code: string;
  secret_name: string;
  expires_at?: string;
  remaining_seconds?: number;
}

export interface OTPValidateRequest {
  secret_id: number;
  otp_code: string;
}

export interface OTPValidateResponse {
  is_valid: boolean;
  secret_name: string;
  message: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

// Form types
export interface LoginFormData {
  username: string;
  password: string;  // No length restrictions
}

export interface RegisterFormData {
  email: string;
  username: string;
  full_name: string;
  password: string;  // No length restrictions
  confirmPassword: string;
}

export interface OTPSecretFormData {
  name: string;
  otp_type: 'TOTP' | 'HOTP';
  algorithm: 'SHA1' | 'SHA256' | 'SHA512';
  digits: number;
  period?: number;
  counter?: number;
  issuer?: string;
}

export interface ProfileFormData {
  email: string;
  username: string;
  full_name: string;
  password?: string;
  confirmPassword?: string;
}

// Component props
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface InputProps {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  className?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// Auth context
export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: LoginFormData) => Promise<void>;
  register: (data: RegisterFormData) => Promise<void>;
  loginAsGuest: (username: string, fullName?: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<string>;
}

// API error
export interface ApiError {
  message: string;
  status: number;
  details?: any;
}


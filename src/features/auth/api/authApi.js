import { apiClient } from '../../../lib/axios'

/**
 * Auth API client mapped directly to /api/v1/auth/* Swagger endpoints.
 */
export const authApi = {
  /** Step 1: Create account (sends 6-digit verification code to email). */
  async signup(payload) {
    const { data } = await apiClient.post('/api/v1/auth/signup', payload)
    return data
  },

  /** Step 2: Verify email with 6-digit code; returns short-lived setupToken. */
  async verifyEmail(payload) {
    const { data } = await apiClient.post('/api/v1/auth/email/verify', payload)
    return data
  },

  /** Resend email verification code (respects backend cooldown). */
  async resendEmailCode(payload) {
    const { data } = await apiClient.post('/api/v1/auth/email/resend', payload)
    return data
  },

  /** Step 3: Set initial password using short-lived setupToken. */
  async setPassword(payload, setupToken) {
    const { data } = await apiClient.post('/api/v1/auth/password/set', payload, {
      headers: {
        Authorization: `Bearer ${setupToken}`,
      },
    })
    return data
  },

  /** Login with email, password, and rememberMe flag. */
  async login(payload) {
    const { data } = await apiClient.post('/api/v1/auth/login', payload)
    return data
  },

  /** Fetch current authenticated user and onboarding state. */
  async getMe() {
    const { data } = await apiClient.get('/api/v1/auth/me')
    return data
  },

  /** Revoke active access tokens across devices. */
  async logout() {
    const { data } = await apiClient.post('/api/v1/auth/logout')
    return data
  },

  /** Send password reset code to email. */
  async forgotPassword(payload) {
    const { data } = await apiClient.post('/api/v1/auth/password/forgot', payload)
    return data
  },

  /** Verify 6-digit password reset code. */
  async verifyResetCode(payload) {
    const { data } = await apiClient.post(
      '/api/v1/auth/password/verify-code',
      payload,
    )
    return data
  },

  /** Complete password reset after code verification. */
  async resetPassword(payload) {
    const { data } = await apiClient.post('/api/v1/auth/password/reset', payload)
    return data
  },
}

import { apiClient } from '../../../lib/axios'

/**
 * KYC & Onboarding API client mapped to /api/v1/kyc/* Swagger endpoints.
 */
export const kycApi = {
  /** Supported countries with dial code, currency, and allowed ID methods. */
  async getCountries() {
    const { data } = await apiClient.get('/api/v1/kyc/countries')
    return data
  },

  /** Per-step KYC progress, attempts remaining, and currentStep. */
  async getStatus() {
    const { data } = await apiClient.get('/api/v1/kyc/status')
    return data
  },

  /** Step 1: Save country and mobile phone number. */
  async updateProfile(payload) {
    const { data } = await apiClient.put('/api/v1/kyc/profile', payload)
    return data
  },

  /** Step 2 (Nigeria): Verify 11-digit BVN or NIN. */
  async verifyNigeria(payload) {
    const { data } = await apiClient.post('/api/v1/kyc/identity/nigeria', payload)
    return data
  },

  /** Step 2 (International): Upload passport or driver's license images. */
  async verifyInternational({ documentType, front, back }) {
    const formData = new FormData()
    formData.append('documentType', documentType)
    formData.append('front', front)
    if (back) {
      formData.append('back', back)
    }

    const { data } = await apiClient.post(
      '/api/v1/kyc/identity/international',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    )
    return data
  },

  /** Step 3: Submit selfie image for biometric liveness verification. */
  async verifyLiveness(selfieBlobOrFile) {
    const formData = new FormData()
    formData.append('selfie', selfieBlobOrFile, selfieBlobOrFile.name || 'selfie.jpg')

    const { data } = await apiClient.post('/api/v1/kyc/liveness', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

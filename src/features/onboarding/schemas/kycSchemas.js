import { z } from 'zod'

export const MAX_KYC_FILE_BYTES = 2 * 1024 * 1024
export const ACCEPTED_KYC_IMAGE_TYPES = ['image/jpeg', 'image/png']

export const kycProfileSchema = z.object({
  countryCode: z.string().min(2, 'Select a country'),
  phoneNumber: z
    .string()
    .trim()
    .min(7, 'Enter a valid mobile phone number')
    .max(20, 'Phone number is too long')
    .regex(/^[0-9\s\-()+]+$/, 'Enter digits only'),
})

export const nigeriaIdentitySchema = z.object({
  method: z.enum(['bvn', 'nin']),
  idNumber: z
    .string()
    .trim()
    .regex(/^\d{11}$/, 'Enter a valid 11-digit number'),
})

/**
 * Validates PNG/JPG image files under 2MB before uploading to KYC endpoints.
 */
export function validateKycImageFile(file) {
  if (!file) {
    return 'Please select an image file'
  }
  if (!ACCEPTED_KYC_IMAGE_TYPES.includes(file.type)) {
    return 'Only PNG or JPG images are supported'
  }
  if (file.size > MAX_KYC_FILE_BYTES) {
    return 'File must be 2MB or smaller'
  }
  return ''
}

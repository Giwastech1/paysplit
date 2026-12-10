import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { kycApi } from '../api/kycApi'
import { kycProfileSchema } from '../schemas/kycSchemas'
import styles from './KycSteps.module.css'

/**
 * KYC Step 1: Country & mobile phone number ("Profile Basics").
 */
export function ProfileBasicsStep({
  countries = [],
  isLoadingCountries = false,
  initialCountryCode = 'NG',
  initialPhone = '',
  onSuccess,
}) {
  const [formError, setFormError] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(kycProfileSchema),
    defaultValues: {
      countryCode: initialCountryCode || 'NG',
      phoneNumber: initialPhone || '',
    },
  })

  const selectedCode = useWatch({
    control,
    name: 'countryCode',
    defaultValue: initialCountryCode || 'NG',
  })

  const selectedCountry =
    countries.find((item) => item.code === selectedCode) || countries[0]

  const profileMutation = useMutation({
    mutationFn: kycApi.updateProfile,
    onSuccess: (data, variables) => {
      toast.success('Profile basics saved.')
      onSuccess(data, variables)
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        'Could not save your profile details.',
      )
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    profileMutation.mutate(values)
  }

  return (
    <div className={styles.stepWrap}>
      <div className={styles.header}>
        <h2 className={styles.title}>Profile Basics</h2>
        <p className={styles.subtitle}>
          Select your operating region and default currency for salary
          processing.
        </p>
      </div>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.field}>
          <label htmlFor="kyc-country" className={styles.label}>
            Country
          </label>
          <div className={styles.selectWrap}>
            <select
              id="kyc-country"
              className={styles.select}
              disabled={isLoadingCountries}
              aria-invalid={errors.countryCode ? 'true' : undefined}
              {...register('countryCode')}
            >
              {countries.length === 0 ? (
                <option value="NG">Nigeria</option>
              ) : (
                countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))
              )}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
          {errors.countryCode && (
            <p className={styles.fieldError} role="alert">
              {errors.countryCode.message}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="kyc-phone" className={styles.label}>
            Mobile Phone Number
          </label>
          <div
            className={`${styles.phoneGroup} ${
              errors.phoneNumber ? styles.phoneGroupError : ''
            }`.trim()}
          >
            <span className={styles.dialCode} aria-hidden="true">
              {selectedCountry?.dialCode || '+234'}
            </span>
            <input
              id="kyc-phone"
              type="tel"
              autoComplete="tel-national"
              placeholder="803 456 7890"
              className={styles.phoneInput}
              aria-invalid={errors.phoneNumber ? 'true' : undefined}
              {...register('phoneNumber')}
            />
          </div>
          {errors.phoneNumber && (
            <p className={styles.fieldError} role="alert">
              {errors.phoneNumber.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={profileMutation.isPending}
        >
          Continue
        </Button>
      </form>
    </div>
  )
}

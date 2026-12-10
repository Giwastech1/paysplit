import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Input } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { koboToNaira, nairaToKobo } from '../../../utils/currency'
import { setupApi } from '../api/setupApi'
import { incomeSetupSchema } from '../schemas/setupSchemas'
import styles from './SetupChecklistModal.module.css'

function formatOrdinal(day) {
  if (day >= 11 && day <= 13) return `${day}th`
  const last = day % 10
  if (last === 1) return `${day}st`
  if (last === 2) return `${day}nd`
  if (last === 3) return `${day}rd`
  return `${day}th`
}

const PAYDAY_OPTIONS = Array.from({ length: 31 }, (_, i) => i + 1)

/**
 * Setup Step 1: Salary Income Source (employer, monthly salary, payday).
 */
export function IncomeSetupStep({ initialIncome, onSkip, onSuccess }) {
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(incomeSetupSchema),
    defaultValues: {
      employerName: initialIncome?.employerName || '',
      monthlyAmountNaira: initialIncome?.monthlyAmount
        ? String(koboToNaira(initialIncome.monthlyAmount))
        : '',
      paydayDay: initialIncome?.paydayDay || 28,
    },
  })

  const incomeMutation = useMutation({
    mutationFn: setupApi.upsertIncome,
    onSuccess: (data) => {
      toast.success('Salary income source saved.')
      onSuccess(data)
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not save income details.')
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    incomeMutation.mutate({
      employerName: values.employerName,
      monthlyAmount: nairaToKobo(values.monthlyAmountNaira),
      paydayDay: values.paydayDay,
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h3 className={styles.sectionTitle}>Salary Income Source</h3>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <Input
        label="Employer"
        placeholder="Talent Nation"
        error={errors.employerName?.message}
        {...register('employerName')}
      />

      <div className={styles.twoColumn}>
        <Input
          label="Monthly Salary Amount"
          inputMode="decimal"
          placeholder="₦850,000"
          error={errors.monthlyAmountNaira?.message}
          {...register('monthlyAmountNaira')}
        />

        <div className={styles.field}>
          <label htmlFor="setup-payday" className={styles.label}>
            Expected Payday Day of Month
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-payday"
              className={styles.select}
              {...register('paydayDay')}
            >
              {PAYDAY_OPTIONS.map((day) => (
                <option key={day} value={day}>
                  {formatOrdinal(day)}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
          {errors.paydayDay && (
            <p className={styles.fieldError} role="alert">
              {errors.paydayDay.message}
            </p>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={onSkip}>
          Skip
        </Button>
        <Button type="submit" fullWidth isLoading={incomeMutation.isPending}>
          Next
        </Button>
      </div>
    </form>
  )
}

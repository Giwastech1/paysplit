import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, ChevronDown, Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Input } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { setupApi } from '../api/setupApi'
import { beneficiarySetupSchema } from '../schemas/setupSchemas'
import styles from './SetupChecklistModal.module.css'

/**
 * Setup Step 3: Create First Recipient/Beneficiary with live NUBAN account name lookup.
 */
export function BeneficiarySetupStep({
  banks = [],
  categories = [],
  onBack,
  onSuccess,
}) {
  const [formError, setFormError] = useState('')
  const [resolvedName, setResolvedName] = useState('')
  const [resolveError, setResolveError] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(beneficiarySetupSchema),
    defaultValues: {
      bankCode: banks[0]?.code || '',
      accountNumber: '',
      categoryId: categories[0]?.id || '',
      narration: '',
    },
  })

  const bankCode = useWatch({ control, name: 'bankCode', defaultValue: '' })
  const accountNumber = useWatch({
    control,
    name: 'accountNumber',
    defaultValue: '',
  })

  const resolveMutation = useMutation({
    mutationFn: setupApi.resolveAccount,
    onSuccess: (data) => {
      setResolvedName(data?.accountName || '')
      setResolveError('')
    },
    onError: (error) => {
      setResolvedName('')
      setResolveError(
        getApiErrorMessage(error, 'Could not resolve account name.'),
      )
    },
  })

  const { mutate: resolveAccount } = resolveMutation

  useEffect(() => {
    const clean = (accountNumber || '').trim()
    if (!bankCode || !/^\d{10}$/.test(clean)) {
      return
    }
    resolveAccount({ bankCode, accountNumber: clean })
  }, [bankCode, accountNumber, resolveAccount])

  const createMutation = useMutation({
    mutationFn: setupApi.createBeneficiary,
    onSuccess: (beneficiary) => {
      toast.success('Beneficiary added!')
      onSuccess(beneficiary)
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not add beneficiary.')
      setFormError(message)
      toast.error(message)
    },
  })

  const isTenDigits = /^\d{10}$/.test((accountNumber || '').trim())

  const onSubmit = (values) => {
    setFormError('')
    const payload = {
      bankCode: values.bankCode,
      accountNumber: values.accountNumber.trim(),
      categoryId: values.categoryId,
      ...(values.narration ? { narration: values.narration } : {}),
    }
    createMutation.mutate(payload)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h3 className={styles.sectionTitle}>Create First Recipient/Beneficiary</h3>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor="setup-bank" className={styles.label}>
          Bank Name *
        </label>
        <div className={styles.selectWrap}>
          <select
            id="setup-bank"
            className={styles.select}
            {...register('bankCode')}
          >
            {banks.length === 0 && <option value="">Loading banks...</option>}
            {banks.map((bank) => (
              <option key={bank.code} value={bank.code}>
                {bank.name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
        </div>
        {errors.bankCode && (
          <p className={styles.fieldError} role="alert">
            {errors.bankCode.message}
          </p>
        )}
      </div>

      <div className={styles.twoColumn}>
        <div className={styles.field}>
          <Input
            label="Account Number (10 Digits)"
            inputMode="numeric"
            maxLength={10}
            placeholder="e.g 1234567890"
            error={errors.accountNumber?.message}
            {...register('accountNumber', {
              onChange: () => {
                if (resolvedName) setResolvedName('')
                if (resolveError) setResolveError('')
              },
            })}
          />
          {resolveMutation.isPending && isTenDigits && (
            <span className={styles.resolvedPending}>
              <Loader2 size={13} className={styles.spinner} aria-hidden="true" />
              Resolving account name...
            </span>
          )}
          {!resolveMutation.isPending && resolvedName && isTenDigits && (
            <span className={styles.resolvedOk}>
              <span>{resolvedName}</span>
              <CheckCircle2 size={14} aria-hidden="true" />
            </span>
          )}
          {!resolveMutation.isPending && resolveError && isTenDigits && (
            <p className={styles.fieldError} role="alert">
              {resolveError}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="setup-beneficiary-category" className={styles.label}>
            Select Category
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-beneficiary-category"
              className={styles.select}
              {...register('categoryId')}
            >
              {categories.length === 0 && <option value="">Loading...</option>}
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
          {errors.categoryId && (
            <p className={styles.fieldError} role="alert">
              {errors.categoryId.message}
            </p>
          )}
        </div>
      </div>

      <Input
        label="Payment Narration / Reference Note (optional)"
        placeholder="e.g., payment for rent"
        error={errors.narration?.message}
        {...register('narration')}
      />

      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={onBack}>
          Go Back
        </Button>
        <Button type="submit" fullWidth isLoading={createMutation.isPending}>
          Create Split Rule
        </Button>
      </div>
    </form>
  )
}

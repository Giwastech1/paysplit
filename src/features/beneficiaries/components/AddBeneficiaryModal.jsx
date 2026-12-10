import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, ChevronDown, Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { setupApi } from '../../onboarding/api/setupApi'
import { beneficiarySetupSchema } from '../../onboarding/schemas/setupSchemas'
import { beneficiariesApi } from '../api/beneficiariesApi'
import styles from '../../wallets/components/DestinationModal.module.css'

/**
 * Add Recipient/Beneficiary modal matching Figma.
 */
export function AddBeneficiaryModal({ onClose }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [submitIntent, setSubmitIntent] = useState('save')
  const [formError, setFormError] = useState('')
  const [resolvedName, setResolvedName] = useState('')
  const [resolveError, setResolveError] = useState('')

  const banksQuery = useQuery({
    queryKey: ['banks'],
    queryFn: setupApi.getBanks,
    staleTime: 1000 * 60 * 60 * 24,
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: setupApi.getCategories,
    staleTime: 1000 * 60 * 60,
  })

  const banks = Array.isArray(banksQuery.data)
    ? banksQuery.data
    : banksQuery.data?.banks || []
  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : categoriesQuery.data?.categories || []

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
    if (!bankCode || !/^\d{10}$/.test(clean)) return
    resolveAccount({ bankCode, accountNumber: clean })
  }, [bankCode, accountNumber, resolveAccount])

  const createMutation = useMutation({
    mutationFn: beneficiariesApi.create,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
      toast.success('Beneficiary added!')
      if (submitIntent === 'create_rule') {
        onClose()
        navigate('/split-rules', {
          state: { createForBeneficiaryId: created?.id },
        })
        return
      }
      onClose()
    },
    onError: (error) => {
      const msg = getApiErrorMessage(error, 'Could not add beneficiary.')
      setFormError(msg)
      toast.error(msg)
    },
  })

  const isTenDigits = /^\d{10}$/.test((accountNumber || '').trim())

  const onSubmit = (values) => {
    setFormError('')
    createMutation.mutate({
      bankCode: values.bankCode,
      accountNumber: values.accountNumber.trim(),
      categoryId: values.categoryId,
      ...(values.narration ? { narration: values.narration } : {}),
    })
  }

  return (
    <Modal titleId="add-beneficiary-title" maxWidth="540px" onClose={onClose}>
      <h2 id="add-beneficiary-title" className={styles.title}>
        Add Recipient/Beneficiary
      </h2>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.field}>
          <label htmlFor="dest-bank" className={styles.label}>
            Bank Name *
          </label>
          <div className={styles.selectWrap}>
            <select
              id="dest-bank"
              className={styles.select}
              {...register('bankCode')}
            >
              {banks.length === 0 && <option value="">Loading banks...</option>}
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className={styles.selectIcon} aria-hidden="true" />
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
            <label htmlFor="dest-category" className={styles.label}>
              Select Category
            </label>
            <div className={styles.selectWrap}>
              <select
                id="dest-category"
                className={styles.select}
                {...register('categoryId')}
              >
                {categories.length === 0 && <option value="">Loading...</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className={styles.selectIcon} aria-hidden="true" />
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
          <Button
            type="submit"
            variant="secondary"
            fullWidth
            isLoading={createMutation.isPending && submitIntent === 'save'}
            onClick={() => setSubmitIntent('save')}
          >
            Save
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={
              createMutation.isPending && submitIntent === 'create_rule'
            }
            onClick={() => setSubmitIntent('create_rule')}
          >
            Create Rule
          </Button>
        </div>
      </form>
    </Modal>
  )
}

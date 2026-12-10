import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown, Send, Wallet } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Input } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo, nairaToKobo } from '../../../utils/currency'
import { setupApi } from '../api/setupApi'
import { splitRuleSetupSchema } from '../schemas/setupSchemas'
import styles from './SetupChecklistModal.module.css'

const PRIORITIES = Array.from({ length: 10 }, (_, i) => i + 1)

/**
 * Setup Step 4: Create First Split Rule (wallet or beneficiary, fixed or percentage).
 */
export function SplitRuleSetupStep({
  wallets = [],
  beneficiaries = [],
  onBack,
  onComplete,
}) {
  const [formError, setFormError] = useState('')

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(splitRuleSetupSchema),
    defaultValues: {
      name: '',
      priority: 1,
      destinationType: wallets.length > 0 ? 'wallet' : 'beneficiary',
      walletId: wallets[0]?.id || '',
      beneficiaryId: beneficiaries[0]?.id || '',
      method: 'fixed',
      valueInput: '',
    },
  })

  const destinationType = useWatch({
    control,
    name: 'destinationType',
    defaultValue: 'wallet',
  })
  const method = useWatch({
    control,
    name: 'method',
    defaultValue: 'fixed',
  })

  const ruleMutation = useMutation({
    mutationFn: setupApi.createSplitRule,
    onSuccess: () => {
      toast.success('Split rule activated! Setup complete.')
      onComplete()
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not create split rule.')
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    const numericVal =
      values.method === 'fixed'
        ? nairaToKobo(values.valueInput)
        : Number.parseFloat(String(values.valueInput).replace(/[^0-9.]/g, ''))

    const payload = {
      name: values.name,
      priority: values.priority,
      destinationType: values.destinationType,
      method: values.method,
      value: numericVal,
      status: 'active',
      ...(values.destinationType === 'wallet'
        ? { walletId: values.walletId }
        : { beneficiaryId: values.beneficiaryId }),
    }

    ruleMutation.mutate(payload)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h3 className={styles.sectionTitle}>Create First Split Rule</h3>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <div className={styles.twoColumn}>
        <Input
          label="Rule Name *"
          placeholder="e.g Payment for gbese"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className={styles.field}>
          <label htmlFor="setup-rule-priority" className={styles.label}>
            Priority
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-rule-priority"
              className={styles.select}
              {...register('priority')}
            >
              {PRIORITIES.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>Destination Type *</span>
        <div className={styles.radioGrid} role="radiogroup" aria-label="Destination type">
          <button
            type="button"
            role="radio"
            aria-checked={destinationType === 'wallet'}
            className={`${styles.radioCard} ${
              destinationType === 'wallet' ? styles.radioCardActive : ''
            }`.trim()}
            onClick={() =>
              setValue('destinationType', 'wallet', { shouldValidate: true })
            }
          >
            <div className={styles.radioCardLeft}>
              <Wallet size={16} className={styles.radioIcon} aria-hidden="true" />
              <div className={styles.radioCopy}>
                <span className={styles.radioTitle}>Move to Wallet</span>
                <span className={styles.radioSub}>Internal target savings vault</span>
              </div>
            </div>
            <span
              className={`${styles.radioDot} ${
                destinationType === 'wallet' ? styles.radioDotActive : ''
              }`.trim()}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={destinationType === 'beneficiary'}
            className={`${styles.radioCard} ${
              destinationType === 'beneficiary' ? styles.radioCardActive : ''
            }`.trim()}
            onClick={() =>
              setValue('destinationType', 'beneficiary', { shouldValidate: true })
            }
          >
            <div className={styles.radioCardLeft}>
              <Send size={16} className={styles.radioIcon} aria-hidden="true" />
              <div className={styles.radioCopy}>
                <span className={styles.radioTitle}>Send to Beneficiary</span>
                <span className={styles.radioSub}>External bank payout</span>
              </div>
            </div>
            <span
              className={`${styles.radioDot} ${
                destinationType === 'beneficiary' ? styles.radioDotActive : ''
              }`.trim()}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {destinationType === 'wallet' ? (
        <div className={styles.field}>
          <label htmlFor="setup-rule-wallet" className={styles.label}>
            Select Wallet
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-rule-wallet"
              className={styles.select}
              {...register('walletId')}
            >
              {wallets.length === 0 && (
                <option value="">No wallets yet — go back to create one</option>
              )}
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} (current bal: {formatNairaFromKobo(w.balance || 0)})
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
          {errors.walletId && (
            <p className={styles.fieldError} role="alert">
              {errors.walletId.message}
            </p>
          )}
        </div>
      ) : (
        <div className={styles.field}>
          <label htmlFor="setup-rule-beneficiary" className={styles.label}>
            Select Beneficiary
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-rule-beneficiary"
              className={styles.select}
              {...register('beneficiaryId')}
            >
              {beneficiaries.length === 0 && (
                <option value="">No beneficiaries yet — go back to add one</option>
              )}
              {beneficiaries.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.accountName || b.name} — {b.bankName}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
          {errors.beneficiaryId && (
            <p className={styles.fieldError} role="alert">
              {errors.beneficiaryId.message}
            </p>
          )}
        </div>
      )}

      <div className={styles.field}>
        <span className={styles.label}>Allocation Method &amp; Value *</span>
        <div className={styles.segmented}>
          <button
            type="button"
            className={`${styles.segmentBtn} ${
              method === 'fixed' ? styles.segmentBtnActive : ''
            }`.trim()}
            onClick={() => setValue('method', 'fixed', { shouldValidate: true })}
          >
            Fix Amount (₦)
          </button>
          <button
            type="button"
            className={`${styles.segmentBtn} ${
              method === 'percentage' ? styles.segmentBtnActive : ''
            }`.trim()}
            onClick={() =>
              setValue('method', 'percentage', { shouldValidate: true })
            }
          >
            Percentage (%)
          </button>
        </div>

        <Input
          inputMode="decimal"
          placeholder={method === 'fixed' ? 'e.g ₦50,000' : 'e.g 10'}
          error={errors.valueInput?.message}
          {...register('valueInput')}
        />
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={onBack}>
          Go Back
        </Button>
        <Button type="submit" fullWidth isLoading={ruleMutation.isPending}>
          Complete Setup &amp; Launch Dashboard
        </Button>
      </div>
    </form>
  )
}

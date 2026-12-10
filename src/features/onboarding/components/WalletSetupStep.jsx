import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Checkbox, Input } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { nairaToKobo } from '../../../utils/currency'
import { setupApi } from '../api/setupApi'
import { walletSetupSchema } from '../schemas/setupSchemas'
import styles from './SetupChecklistModal.module.css'

const FALLBACK_COLORS = [
  { key: 'green', label: 'Green', hex: '#16A34A' },
  { key: 'blue', label: 'Blue', hex: '#33A7F5' },
  { key: 'purple', label: 'Purple', hex: '#7C3AED' },
  { key: 'orange', label: 'Orange', hex: '#EA580C' },
  { key: 'teal', label: 'Teal', hex: '#0D9488' },
  { key: 'pink', label: 'Pink', hex: '#DB2777' },
  { key: 'yellow', label: 'Yellow', hex: '#CA8A04' },
  { key: 'red', label: 'Red', hex: '#DC2626' },
]

function normalizeColorOption(item) {
  if (typeof item === 'string') {
    const match = FALLBACK_COLORS.find((c) => c.key === item.toLowerCase())
    return (
      match || {
        key: item,
        label: item.charAt(0).toUpperCase() + item.slice(1),
        hex: '#33A7F5',
      }
    )
  }
  const key = item.key || item.value || item.name || 'green'
  const fallback = FALLBACK_COLORS.find((c) => c.key === key)
  return {
    key,
    label: item.label || item.name || fallback?.label || key,
    hex: item.hex || item.color || fallback?.hex || '#16A34A',
  }
}

/**
 * Setup Step 2: Create First Wallet (savings vault, target, accent colour).
 */
export function WalletSetupStep({
  categories = [],
  accentColors = [],
  onBack,
  onSuccess,
}) {
  const [formError, setFormError] = useState('')
  const colorOptions =
    accentColors.length > 0
      ? accentColors.map(normalizeColorOption)
      : FALLBACK_COLORS

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(walletSetupSchema),
    defaultValues: {
      name: '',
      categoryId: categories[0]?.id || '',
      noTarget: false,
      targetAmountNaira: '',
      accentColor: colorOptions[0]?.key || 'green',
    },
  })

  const noTarget = useWatch({ control, name: 'noTarget', defaultValue: false })
  const selectedColorKey = useWatch({
    control,
    name: 'accentColor',
    defaultValue: colorOptions[0]?.key || 'green',
  })

  const selectedSwatch =
    colorOptions.find((c) => c.key === selectedColorKey)?.hex || '#16A34A'

  const walletMutation = useMutation({
    mutationFn: setupApi.createWallet,
    onSuccess: (wallet) => {
      toast.success('Wallet created!')
      onSuccess(wallet)
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not create wallet.')
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    const payload = {
      name: values.name,
      categoryId: values.categoryId,
      accentColor: values.accentColor,
      targetAmount: values.noTarget
        ? null
        : nairaToKobo(values.targetAmountNaira),
    }
    walletMutation.mutate(payload)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <h3 className={styles.sectionTitle}>Create First Wallet</h3>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <div className={styles.twoColumn}>
        <Input
          label="Wallet Name *"
          placeholder="e.g Children school fees"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className={styles.field}>
          <label htmlFor="setup-wallet-category" className={styles.label}>
            Select Category
          </label>
          <div className={styles.selectWrap}>
            <select
              id="setup-wallet-category"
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

      <div className={styles.twoColumn}>
        <div className={styles.field}>
          <Input
            label="Budget Target Amount (₦)"
            inputMode="decimal"
            placeholder="e.g ₦1,500,000"
            disabled={noTarget}
            error={errors.targetAmountNaira?.message}
            {...register('targetAmountNaira')}
          />
          <Checkbox label="No Targeted Amount" {...register('noTarget')} />
        </div>

        <div className={styles.field}>
          <label htmlFor="setup-wallet-color" className={styles.label}>
            Accent Color
          </label>
          <div className={styles.selectWrap}>
            <span
              className={styles.swatch}
              style={{ backgroundColor: selectedSwatch }}
              aria-hidden="true"
            />
            <select
              id="setup-wallet-color"
              className={`${styles.select} ${styles.selectWithSwatch}`}
              {...register('accentColor')}
            >
              {colorOptions.map((color) => (
                <option key={color.key} value={color.key}>
                  {color.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className={styles.selectIcon} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={onBack}>
          Go Back
        </Button>
        <Button type="submit" fullWidth isLoading={walletMutation.isPending}>
          Next
        </Button>
      </div>
    </form>
  )
}

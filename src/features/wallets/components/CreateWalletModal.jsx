import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Checkbox, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { koboToNaira, nairaToKobo } from '../../../utils/currency'
import { setupApi } from '../../onboarding/api/setupApi'
import { walletSetupSchema } from '../../onboarding/schemas/setupSchemas'
import { walletsApi } from '../api/walletsApi'
import styles from './DestinationModal.module.css'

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

function normalizeColor(item) {
  if (typeof item === 'string') {
    const found = FALLBACK_COLORS.find((c) => c.key === item.toLowerCase())
    return (
      found || {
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
 * Create / Edit Wallet modal matching Figma "Create New Wallet".
 */
export function CreateWalletModal({ wallet = null, onClose }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEditing = Boolean(wallet?.id)
  const [submitIntent, setSubmitIntent] = useState('save')
  const [formError, setFormError] = useState('')

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: setupApi.getCategories,
    staleTime: 1000 * 60 * 60,
  })

  const colorsQuery = useQuery({
    queryKey: ['wallets', 'accent-colors'],
    queryFn: setupApi.getWalletAccentColors,
    staleTime: 1000 * 60 * 60,
  })

  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : categoriesQuery.data?.categories || []
  const rawColors = Array.isArray(colorsQuery.data)
    ? colorsQuery.data
    : colorsQuery.data?.colors || []
  const colorOptions =
    rawColors.length > 0 ? rawColors.map(normalizeColor) : FALLBACK_COLORS

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(walletSetupSchema),
    defaultValues: {
      name: wallet?.name || '',
      categoryId: wallet?.categoryId || wallet?.category?.id || categories[0]?.id || '',
      noTarget: wallet ? !wallet.targetAmount : false,
      targetAmountNaira: wallet?.targetAmount
        ? String(koboToNaira(wallet.targetAmount))
        : '',
      accentColor: wallet?.accentColor || colorOptions[0]?.key || 'green',
    },
  })

  const noTarget = useWatch({ control, name: 'noTarget', defaultValue: false })
  const selectedColorKey = useWatch({
    control,
    name: 'accentColor',
    defaultValue: wallet?.accentColor || 'green',
  })
  const swatchHex =
    colorOptions.find((c) => c.key === selectedColorKey)?.hex || '#16A34A'

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditing
        ? walletsApi.update(wallet.id, payload)
        : walletsApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(isEditing ? 'Wallet updated.' : 'Wallet created!')
      if (submitIntent === 'create_rule') {
        onClose()
        navigate('/split-rules', {
          state: { createForWalletId: saved?.id || wallet?.id },
        })
        return
      }
      onClose()
    },
    onError: (error) => {
      const msg = getApiErrorMessage(error, 'Could not save wallet.')
      setFormError(msg)
      toast.error(msg)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    mutation.mutate({
      name: values.name,
      categoryId: values.categoryId,
      accentColor: values.accentColor,
      targetAmount: values.noTarget
        ? null
        : nairaToKobo(values.targetAmountNaira),
    })
  }

  return (
    <Modal titleId="wallet-modal-title" maxWidth="540px" onClose={onClose}>
      <h2 id="wallet-modal-title" className={styles.title}>
        {isEditing ? 'Edit Wallet' : 'Create New Wallet'}
      </h2>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.twoColumn}>
          <Input
            label="Wallet Name *"
            placeholder="e.g Children school fees"
            error={errors.name?.message}
            {...register('name')}
          />

          <div className={styles.field}>
            <label htmlFor="wallet-category" className={styles.label}>
              Select Category
            </label>
            <div className={styles.selectWrap}>
              <select
                id="wallet-category"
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
              <ChevronDown size={15} className={styles.selectIcon} aria-hidden="true" />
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
            <label htmlFor="wallet-accent" className={styles.label}>
              Accent Color
            </label>
            <div className={styles.selectWrap}>
              <span
                className={styles.swatch}
                style={{ backgroundColor: swatchHex }}
                aria-hidden="true"
              />
              <select
                id="wallet-accent"
                className={`${styles.select} ${styles.selectWithSwatch}`}
                {...register('accentColor')}
              >
                {colorOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className={styles.selectIcon} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            type="submit"
            variant="secondary"
            fullWidth
            isLoading={mutation.isPending && submitIntent === 'save'}
            onClick={() => setSubmitIntent('save')}
          >
            Save
          </Button>
          {!isEditing && (
            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={mutation.isPending && submitIntent === 'create_rule'}
              onClick={() => setSubmitIntent('create_rule')}
            >
              Create Rule
            </Button>
          )}
        </div>
      </form>
    </Modal>
  )
}

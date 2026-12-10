import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { FileImage, Trash2, UploadCloud } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Input } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { kycApi } from '../api/kycApi'
import {
  nigeriaIdentitySchema,
  validateKycImageFile,
} from '../schemas/kycSchemas'
import styles from './KycSteps.module.css'

function FileDropZone({ label, file, onSelect, onClear, error }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = (candidate) => {
    if (!candidate) return
    const validationError = validateKycImageFile(candidate)
    if (validationError) {
      toast.error(validationError)
      onSelect(null, validationError)
      return
    }
    onSelect(candidate, '')
  }

  return (
    <div className={styles.field}>
      {label && <span className={styles.label}>{label}</span>}

      {file ? (
        <div className={styles.uploadedFile}>
          <div className={styles.uploadedMeta}>
            <FileImage size={18} className={styles.uploadIcon} aria-hidden="true" />
            <div>
              <p className={styles.fileName}>{file.name}</p>
              <p className={styles.fileSize}>
                {(file.size / 1024).toFixed(0)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            className={styles.removeFileBtn}
            onClick={onClear}
            aria-label={`Remove ${file.name}`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          className={`${styles.dropZone} ${
            dragging ? styles.dropZoneDragging : ''
          } ${error ? styles.dropZoneError : ''}`.trim()}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            handleFile(event.dataTransfer.files?.[0])
          }}
        >
          <UploadCloud size={22} className={styles.uploadIcon} aria-hidden="true" />
          <p className={styles.dropText}>
            <strong>Click to upload</strong> or drag and drop
          </p>
          <p className={styles.dropHint}>PNG, JPG (up to 2MB)</p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {error && (
        <p className={styles.fieldError} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * KYC Step 2: Nigeria (BVN / NIN) or International (Passport / Driver's Licence).
 */
export function IdentityVerificationStep({
  defaultRegion = 'nigeria',
  attemptsRemaining,
  onSuccess,
}) {
  const [region, setRegion] = useState(
    defaultRegion === 'international' ? 'international' : 'nigeria',
  )
  const [intlDocType, setIntlDocType] = useState('passport')
  const [frontFile, setFrontFile] = useState(null)
  const [frontError, setFrontError] = useState('')
  const [backFile, setBackFile] = useState(null)
  const [backError, setBackError] = useState('')
  const [formError, setFormError] = useState('')

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(nigeriaIdentitySchema),
    defaultValues: {
      method: 'bvn',
      idNumber: '',
    },
  })

  const ngMethod = useWatch({
    control,
    name: 'method',
    defaultValue: 'bvn',
  })

  const nigeriaMutation = useMutation({
    mutationFn: kycApi.verifyNigeria,
    onSuccess: (data) => {
      toast.success('Identity verified! Proceed to biometric liveness.')
      onSuccess(data)
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        'Could not verify identity number.',
      )
      setFormError(message)
      toast.error(message)
    },
  })

  const internationalMutation = useMutation({
    mutationFn: kycApi.verifyInternational,
    onSuccess: (data) => {
      toast.success('Document accepted! Proceed to biometric liveness.')
      onSuccess(data)
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        'Could not verify uploaded document.',
      )
      setFormError(message)
      toast.error(message)
    },
  })

  const handleNigeriaSubmit = (values) => {
    setFormError('')
    nigeriaMutation.mutate(values)
  }

  const handleInternationalSubmit = (event) => {
    event.preventDefault()
    setFormError('')
    if (!frontFile) {
      setFrontError('Please upload the front image of your document')
      return
    }
    internationalMutation.mutate({
      documentType: intlDocType,
      front: frontFile,
      back: intlDocType === 'drivers_license' ? backFile : undefined,
    })
  }

  return (
    <div className={styles.stepWrap}>
      <div className={styles.header}>
        <h2 className={styles.title}>Select Verification Region</h2>
        <p className={styles.subtitle}>
          Provide government identification credentials corresponding to your
          country.
        </p>
      </div>

      {typeof attemptsRemaining === 'number' && (
        <p className={styles.attemptsNote}>
          Verification attempts remaining today: <strong>{attemptsRemaining}</strong>
        </p>
      )}

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <div className={styles.regionGrid} role="radiogroup" aria-label="Verification region">
        <button
          type="button"
          role="radio"
          aria-checked={region === 'nigeria'}
          className={`${styles.regionCard} ${
            region === 'nigeria' ? styles.regionCardActive : ''
          }`.trim()}
          onClick={() => {
            setRegion('nigeria')
            setFormError('')
          }}
        >
          <div className={styles.regionCopy}>
            <span className={styles.regionTitle}>Nigeria Identity</span>
            <span className={styles.regionSub}>BVN + NIN</span>
          </div>
          <span
            className={`${styles.radioDot} ${
              region === 'nigeria' ? styles.radioDotActive : ''
            }`.trim()}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={region === 'international'}
          className={`${styles.regionCard} ${
            region === 'international' ? styles.regionCardActive : ''
          }`.trim()}
          onClick={() => {
            setRegion('international')
            setFormError('')
          }}
        >
          <div className={styles.regionCopy}>
            <span className={styles.regionTitle}>International ID</span>
            <span className={styles.regionSub}>Passport / Driver&apos;s License</span>
          </div>
          <span
            className={`${styles.radioDot} ${
              region === 'international' ? styles.radioDotActive : ''
            }`.trim()}
            aria-hidden="true"
          />
        </button>
      </div>

      {region === 'nigeria' ? (
        <form
          className={styles.form}
          onSubmit={handleSubmit(handleNigeriaSubmit)}
          noValidate
        >
          <div className={styles.field}>
            <span className={styles.label}>
              Select Identity Verification Method *
            </span>
            <div className={styles.segmented}>
              <button
                type="button"
                className={`${styles.segmentBtn} ${
                  ngMethod === 'bvn' ? styles.segmentBtnActive : ''
                }`.trim()}
                onClick={() => setValue('method', 'bvn', { shouldValidate: true })}
              >
                Bank Verification Number (BVN)
              </button>
              <button
                type="button"
                className={`${styles.segmentBtn} ${
                  ngMethod === 'nin' ? styles.segmentBtnActive : ''
                }`.trim()}
                onClick={() => setValue('method', 'nin', { shouldValidate: true })}
              >
                National ID (NIN)
              </button>
            </div>
          </div>

          <Input
            label={ngMethod === 'bvn' ? 'BVN Number' : 'NIN Number'}
            inputMode="numeric"
            maxLength={11}
            placeholder="e.g., 22234918239"
            error={errors.idNumber?.message}
            {...register('idNumber')}
          />

          <p className={styles.securityNote}>
            {ngMethod === 'bvn'
              ? 'Dial *565*0# on your registered mobile number to check BVN. '
              : 'Dial *346# on your registered mobile number to check NIN. '}
            Your identifier is strictly encrypted and transmitted via secure TLS
            to the approved verification provider. It is never logged in
            plaintext.
          </p>

          <Button
            type="submit"
            fullWidth
            isLoading={nigeriaMutation.isPending}
          >
            {ngMethod === 'bvn' ? 'Verify BVN' : 'Verify NIN'}
          </Button>
        </form>
      ) : (
        <form className={styles.form} onSubmit={handleInternationalSubmit} noValidate>
          <div className={styles.field}>
            <span className={styles.label}>
              Select Identity Verification Method *
            </span>
            <div className={styles.segmented}>
              <button
                type="button"
                className={`${styles.segmentBtn} ${
                  intlDocType === 'passport' ? styles.segmentBtnActive : ''
                }`.trim()}
                onClick={() => {
                  setIntlDocType('passport')
                  setBackFile(null)
                  setBackError('')
                }}
              >
                Passport
              </button>
              <button
                type="button"
                className={`${styles.segmentBtn} ${
                  intlDocType === 'drivers_license' ? styles.segmentBtnActive : ''
                }`.trim()}
                onClick={() => setIntlDocType('drivers_license')}
              >
                Driver&apos;s Licence
              </button>
            </div>
          </div>

          <FileDropZone
            label={
              intlDocType === 'drivers_license'
                ? 'Front of Driver’s Licence'
                : 'Passport Photo Page'
            }
            file={frontFile}
            error={frontError}
            onSelect={(file, err) => {
              setFrontFile(file)
              setFrontError(err)
            }}
            onClear={() => {
              setFrontFile(null)
              setFrontError('')
            }}
          />

          {intlDocType === 'drivers_license' && (
            <FileDropZone
              label="Back of Driver’s Licence (optional)"
              file={backFile}
              error={backError}
              onSelect={(file, err) => {
                setBackFile(file)
                setBackError(err)
              }}
              onClear={() => {
                setBackFile(null)
                setBackError('')
              }}
            />
          )}

          <Button
            type="submit"
            fullWidth
            isLoading={internationalMutation.isPending}
          >
            Submit for verification
          </Button>
        </form>
      )}
    </div>
  )
}

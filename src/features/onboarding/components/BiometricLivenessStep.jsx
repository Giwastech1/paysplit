import { useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Camera, RefreshCw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { kycApi } from '../api/kycApi'
import { validateKycImageFile } from '../schemas/kycSchemas'
import styles from './KycSteps.module.css'

/**
 * KYC Step 3: Biometric liveness selfie capture ("Take shot") with photo upload fallback.
 */
export function BiometricLivenessStep({ onApproved }) {
  const videoRef = useRef(null)
  const fileInputRef = useRef(null)
  const streamRef = useRef(null)

  const [cameraSession, setCameraSession] = useState(0)
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [formError, setFormError] = useState('')

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    if (selectedFile) return undefined

    let cancelled = false

    async function initCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraError(
            'Camera access is unavailable in this browser. Upload a clear selfie instead.',
          )
        }
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 640 },
          },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        if (!cancelled) {
          setCameraReady(true)
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Camera permission denied or unavailable. You can upload a clear selfie photo below.',
          )
        }
      }
    }

    initCamera()

    return () => {
      cancelled = true
      stopCamera()
    }
  }, [cameraSession, selectedFile])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const livenessMutation = useMutation({
    mutationFn: kycApi.verifyLiveness,
    onSuccess: (data) => {
      stopCamera()
      onApproved(data)
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        'Liveness verification failed. Ensure good lighting and try again.',
      )
      setFormError(message)
      toast.error(message)
    },
  })

  const handleTakeShot = () => {
    setFormError('')

    if (selectedFile) {
      livenessMutation.mutate(selectedFile)
      return
    }

    const video = videoRef.current
    if (!video || !cameraReady) {
      fileInputRef.current?.click()
      return
    }

    const size = Math.min(video.videoWidth || 480, video.videoHeight || 480)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sx = ((video.videoWidth || size) - size) / 2
    const sy = ((video.videoHeight || size) - size) / 2
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size)

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error('Could not capture photo. Please try again.')
          return
        }
        const url = URL.createObjectURL(blob)
        setPreviewUrl(url)
        setSelectedFile(blob)
        livenessMutation.mutate(blob)
      },
      'image/jpeg',
      0.92,
    )
  }

  const handleFallbackFile = (file) => {
    if (!file) return
    const err = validateKycImageFile(file)
    if (err) {
      toast.error(err)
      return
    }
    setFormError('')
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleRetake = () => {
    setSelectedFile(null)
    setPreviewUrl('')
    setFormError('')
    setCameraError('')
    setCameraReady(false)
    setCameraSession((prev) => prev + 1)
  }

  return (
    <div className={styles.stepWrap}>
      <div className={styles.header}>
        <h2 className={styles.title}>Biometric Liveness Verification</h2>
        <p className={styles.subtitle}>
          Ensure you are in good lighting. Look directly into the camera frame.
        </p>
      </div>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <div className={styles.cameraStage}>
        <div
          className={`${styles.cameraOval} ${
            cameraReady || previewUrl ? styles.cameraOvalReady : ''
          }`.trim()}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Captured selfie preview"
              className={styles.cameraMedia}
            />
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className={`${styles.cameraMedia} ${styles.cameraMirror} ${
                  cameraReady ? '' : styles.hidden
                }`.trim()}
              />
              {!cameraReady && (
                <div className={styles.cameraPlaceholder}>
                  <Camera size={30} aria-hidden="true" />
                  <span>
                    {cameraError ? 'Camera unavailable' : 'Starting camera...'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <p className={styles.ovalCaption}>Position your face inside the oval</p>

      {cameraError && (
        <p className={styles.cameraFallbackNote}>{cameraError}</p>
      )}

      <div className={styles.livenessActions}>
        <Button
          type="button"
          fullWidth
          isLoading={livenessMutation.isPending}
          onClick={handleTakeShot}
        >
          {selectedFile ? 'Submit shot' : 'Take shot'}
        </Button>

        <div className={styles.livenessSecondary}>
          {previewUrl && (
            <button
              type="button"
              className={styles.textActionBtn}
              onClick={handleRetake}
              disabled={livenessMutation.isPending}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Retake photo</span>
            </button>
          )}
          <button
            type="button"
            className={styles.textActionBtn}
            onClick={() => fileInputRef.current?.click()}
            disabled={livenessMutation.isPending}
          >
            <Upload size={14} aria-hidden="true" />
            <span>Upload selfie instead</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        capture="user"
        className="sr-only"
        onChange={(event) => {
          handleFallbackFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}

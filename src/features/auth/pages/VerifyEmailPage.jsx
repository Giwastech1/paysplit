import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Modal, OtpInput } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { authApi } from '../api/authApi'
import { AuthModalHeader } from '../components/AuthModalHeader'
import styles from '../components/AuthModal.module.css'
import { verifyCodeSchema } from '../schemas/authSchemas'
import {
  getPendingSignup,
  saveSetupToken,
} from '../utils/authFlowStorage'

/**
 * Step 2 email verification modal matching Figma "Please check your email".
 */
export function VerifyEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const pending = getPendingSignup()
  const email = location.state?.email || pending?.email || ''

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const verifyMutation = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: (data) => {
      const setupToken = data?.setupToken || data?.token
      if (setupToken) {
        saveSetupToken(setupToken)
      }
      toast.success('Email verified! Now set your password.')
      navigate('/set-password', {
        replace: true,
        state: {
          email,
          firstName: location.state?.firstName || pending?.firstName,
          setupToken,
        },
      })
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Invalid or expired code.')
      setCodeError(message)
      toast.error(message)
    },
  })

  const resendMutation = useMutation({
    mutationFn: authApi.resendEmailCode,
    onSuccess: (data) => {
      const nextWait = Number(data?.resendAvailableInSeconds)
      setCooldown(Number.isFinite(nextWait) && nextWait > 0 ? nextWait : 60)
      toast.success(data?.message || 'A new verification code has been sent.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not resend verification code.'))
    },
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const parsed = verifyCodeSchema.safeParse({ code })
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message || 'Enter the 6-digit code')
      return
    }
    setCodeError('')
    verifyMutation.mutate({ email, code: parsed.data.code })
  }

  if (!email) {
    return (
      <Modal titleId="verify-missing-title" onClose={() => navigate('/')}>
        <AuthModalHeader
          titleId="verify-missing-title"
          title="Verification session expired"
          subtitle="Start by creating your account or signing in again."
        />
        <Link to="/signup">
          <Button fullWidth>Go to Sign Up</Button>
        </Link>
      </Modal>
    )
  }

  return (
    <Modal titleId="verify-email-title" onClose={() => navigate('/')}>
      <AuthModalHeader
        titleId="verify-email-title"
        title="Please check your email"
        subtitle={
          <>
            We&apos;ve sent a code to{' '}
            <span className={styles.highlightText}>{email}</span>
          </>
        }
      />

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <OtpInput
          value={code}
          onChange={(nextValue) => {
            setCode(nextValue)
            if (codeError) setCodeError('')
          }}
          error={codeError}
          disabled={verifyMutation.isPending}
          autoFocus
        />

        <p className={styles.resendRow}>
          Didn&apos;t get a code?{' '}
          <button
            type="button"
            className={styles.inlineButton}
            disabled={cooldown > 0 || resendMutation.isPending}
            onClick={() => resendMutation.mutate({ email })}
          >
            {cooldown > 0
              ? `Resend in ${cooldown}s`
              : resendMutation.isPending
                ? 'Sending...'
                : 'Click to resend'}
          </button>
        </p>

        <Button
          type="submit"
          fullWidth
          isLoading={verifyMutation.isPending}
        >
          Verify email
        </Button>
      </form>
    </Modal>
  )
}

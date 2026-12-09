import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Button,
  Input,
  Modal,
  OtpInput,
  PasswordInput,
} from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { authApi } from '../api/authApi'
import { AuthModalHeader } from '../components/AuthModalHeader'
import { PasswordRequirements } from '../components/PasswordRequirements'
import styles from '../components/AuthModal.module.css'
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyCodeSchema,
} from '../schemas/authSchemas'
import {
  clearResetEmail,
  getResetEmail,
  saveResetEmail,
} from '../utils/authFlowStorage'

/**
 * 3-step password recovery modal: request code -> verify code -> set new password.
 */
export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('request')
  const [email, setEmail] = useState(() => getResetEmail() || '')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [formError, setFormError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const requestForm = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email },
  })

  const resetForm = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  const newPasswordValue = useWatch({
    control: resetForm.control,
    name: 'newPassword',
    defaultValue: '',
  })

  const forgotMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (_data, variables) => {
      saveResetEmail(variables.email)
      setEmail(variables.email)
      setCooldown(60)
      setFormError('')
      setStep('verify')
      toast.success('If an account exists, a reset code has been sent.')
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not send reset code.')
      setFormError(message)
      toast.error(message)
    },
  })

  const verifyCodeMutation = useMutation({
    mutationFn: authApi.verifyResetCode,
    onSuccess: () => {
      setCodeError('')
      setFormError('')
      setStep('reset')
      toast.success('Code verified. Set your new password.')
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Invalid or expired reset code.')
      setCodeError(message)
      toast.error(message)
    },
  })

  const resetMutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      clearResetEmail()
      toast.success('Password reset successful. Please sign in.')
      navigate('/login', { replace: true })
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not reset password.')
      setFormError(message)
      toast.error(message)
    },
  })

  const handleVerifySubmit = (event) => {
    event.preventDefault()
    const parsed = verifyCodeSchema.safeParse({ code })
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message || 'Enter the 6-digit code')
      return
    }
    setCodeError('')
    verifyCodeMutation.mutate({ email, code: parsed.data.code })
  }

  return (
    <Modal titleId="forgot-password-title" onClose={() => navigate('/')}>
      {step === 'request' && (
        <>
          <AuthModalHeader
            titleId="forgot-password-title"
            title="Forgot password?"
            subtitle="Enter your account email and we'll send a 6-digit reset code"
          />

          {formError && (
            <div className={styles.errorBanner} role="alert">
              {formError}
            </div>
          )}

          <form
            className={styles.form}
            onSubmit={requestForm.handleSubmit((values) =>
              forgotMutation.mutate(values),
            )}
            noValidate
          >
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              error={requestForm.formState.errors.email?.message}
              {...requestForm.register('email')}
            />

            <Button
              type="submit"
              fullWidth
              isLoading={forgotMutation.isPending}
            >
              Send reset code
            </Button>
          </form>

          <p className={styles.footer}>
            Remember your password?
            <Link to="/login" className={styles.footerLink}>
              Sign In
            </Link>
          </p>
        </>
      )}

      {step === 'verify' && (
        <>
          <AuthModalHeader
            titleId="forgot-password-title"
            title="Enter reset code"
            subtitle={
              <>
                We&apos;ve sent a 6-digit code to{' '}
                <span className={styles.highlightText}>{email}</span>
              </>
            }
          />

          <form className={styles.form} onSubmit={handleVerifySubmit} noValidate>
            <OtpInput
              value={code}
              onChange={(nextValue) => {
                setCode(nextValue)
                if (codeError) setCodeError('')
              }}
              error={codeError}
              disabled={verifyCodeMutation.isPending}
              autoFocus
            />

            <p className={styles.resendRow}>
              Didn&apos;t get a code?{' '}
              <button
                type="button"
                className={styles.inlineButton}
                disabled={cooldown > 0 || forgotMutation.isPending}
                onClick={() => forgotMutation.mutate({ email })}
              >
                {cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : forgotMutation.isPending
                    ? 'Sending...'
                    : 'Click to resend'}
              </button>
            </p>

            <Button
              type="submit"
              fullWidth
              isLoading={verifyCodeMutation.isPending}
            >
              Verify code
            </Button>
          </form>

          <p className={styles.footer}>
            <button
              type="button"
              className={styles.inlineButton}
              onClick={() => setStep('request')}
            >
              Use a different email
            </button>
          </p>
        </>
      )}

      {step === 'reset' && (
        <>
          <AuthModalHeader
            titleId="forgot-password-title"
            title="Set a new password"
            subtitle="Choose a strong password for your PaySplit account"
          />

          {formError && (
            <div className={styles.errorBanner} role="alert">
              {formError}
            </div>
          )}

          <form
            className={styles.form}
            onSubmit={resetForm.handleSubmit((values) => {
              setFormError('')
              resetMutation.mutate({
                email,
                newPassword: values.newPassword,
              })
            })}
            noValidate
          >
            <PasswordInput
              label="New Password"
              autoComplete="new-password"
              placeholder="••••••••"
              error={resetForm.formState.errors.newPassword?.message}
              {...resetForm.register('newPassword')}
            />

            <PasswordRequirements password={newPasswordValue} />

            <PasswordInput
              label="Confirm New Password"
              autoComplete="new-password"
              placeholder="••••••••"
              error={resetForm.formState.errors.confirmPassword?.message}
              {...resetForm.register('confirmPassword')}
            />

            <Button
              type="submit"
              fullWidth
              isLoading={resetMutation.isPending}
            >
              Reset password
            </Button>
          </form>
        </>
      )}
    </Modal>
  )
}

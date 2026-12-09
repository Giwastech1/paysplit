import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Button,
  Checkbox,
  Input,
  Modal,
  PasswordInput,
} from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../lib/axios'
import { authApi } from '../api/authApi'
import { AuthModalHeader } from '../components/AuthModalHeader'
import styles from '../components/AuthModal.module.css'
import { loginSchema } from '../schemas/authSchemas'
import { savePendingSignup } from '../utils/authFlowStorage'

/**
 * Login modal matching the Figma "Welcome back!" screen.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const { establishSession } = useAuth()
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data, variables) => {
      establishSession(data, variables.rememberMe)
      toast.success('Welcome back!')
      navigate('/dashboard', { replace: true })
    },
    onError: (error, variables) => {
      const code = error?.response?.data?.code
      if (code === 'ACCOUNT_SETUP_INCOMPLETE') {
        savePendingSignup({ email: variables.email })
        toast.info('Please verify your email to finish creating your account.')
        navigate('/verify-email', { state: { email: variables.email } })
        return
      }
      const message = getApiErrorMessage(error, 'Invalid email or password.')
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    loginMutation.mutate(values)
  }

  return (
    <Modal titleId="login-modal-title" onClose={() => navigate('/')}>
      <AuthModalHeader
        titleId="login-modal-title"
        title="Welcome back!"
        subtitle="Please enter your details, to login to your account"
      />

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className={styles.optionsRow}>
          <Checkbox label="Remember for 30 days" {...register('rememberMe')} />
          <Link to="/forgot-password" className={styles.primaryLink}>
            Forgot password
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={loginMutation.isPending}
        >
          Confirm
        </Button>
      </form>

      <p className={styles.footer}>
        Don&apos;t have an account?
        <Link to="/signup" className={styles.footerLink}>
          Create One
        </Link>
      </p>
    </Modal>
  )
}

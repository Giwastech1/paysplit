import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Modal, PasswordInput } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../lib/axios'
import { authApi } from '../api/authApi'
import { AuthModalHeader } from '../components/AuthModalHeader'
import { PasswordRequirements } from '../components/PasswordRequirements'
import styles from '../components/AuthModal.module.css'
import { setPasswordSchema } from '../schemas/authSchemas'
import {
  clearSignupFlowStorage,
  getSetupToken,
} from '../utils/authFlowStorage'

/**
 * Step 3 registration modal: sets password using the verified setupToken.
 */
export function SetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { establishSession } = useAuth()
  const [formError, setFormError] = useState('')

  const setupToken = location.state?.setupToken || getSetupToken() || ''

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' })

  const setPasswordMutation = useMutation({
    mutationFn: (payload) => authApi.setPassword(payload, setupToken),
    onSuccess: (data) => {
      establishSession(data, false)
      clearSignupFlowStorage()
      toast.success('Account setup complete!')
      navigate('/welcome', {
        replace: true,
        state: {
          firstName: data?.user?.firstName || location.state?.firstName,
        },
      })
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not set password.')
      setFormError(message)
      toast.error(message)
    },
  })

  if (!setupToken) {
    return (
      <Modal titleId="set-password-expired" onClose={() => navigate('/')}>
        <AuthModalHeader
          titleId="set-password-expired"
          title="Setup session expired"
          subtitle="Please verify your email again to continue creating your password."
        />
        <Link to="/signup">
          <Button fullWidth>Back to Sign Up</Button>
        </Link>
      </Modal>
    )
  }

  const onSubmit = (values) => {
    setFormError('')
    setPasswordMutation.mutate(values)
  }

  return (
    <Modal titleId="set-password-title" onClose={() => navigate('/')}>
      <AuthModalHeader
        titleId="set-password-title"
        title="Create a password"
        subtitle="Secure your PaySplit account with a strong password"
      />

      {formError && (
        <div className={styles.errorBanner} role="alert">
          {formError}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordRequirements password={passwordValue} />

        <PasswordInput
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={setPasswordMutation.isPending}
        >
          Confirm
        </Button>
      </form>
    </Modal>
  )
}

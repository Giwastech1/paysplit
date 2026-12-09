import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { authApi } from '../api/authApi'
import { AuthModalHeader } from '../components/AuthModalHeader'
import styles from '../components/AuthModal.module.css'
import { signupSchema } from '../schemas/authSchemas'
import { savePendingSignup } from '../utils/authFlowStorage'

/**
 * Step 1 registration modal matching the Figma "Create an account" screen.
 */
export function SignupPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  })

  const signupMutation = useMutation({
    mutationFn: authApi.signup,
    onSuccess: (_data, variables) => {
      savePendingSignup({
        email: variables.email,
        firstName: variables.firstName,
      })
      toast.success('Verification code sent to your email.')
      navigate('/verify-email', {
        state: {
          email: variables.email,
          firstName: variables.firstName,
        },
      })
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not create account.')
      setFormError(message)
      toast.error(message)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    signupMutation.mutate(values)
  }

  return (
    <Modal titleId="signup-modal-title" onClose={() => navigate('/')}>
      <AuthModalHeader
        titleId="signup-modal-title"
        title="Create an account"
        subtitle="Enter your email to create account"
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
        <div className={styles.twoColumn}>
          <Input
            label="First Name"
            autoComplete="given-name"
            placeholder="Enter first name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />

          <Input
            label="Last Name"
            autoComplete="family-name"
            placeholder="Enter last name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button
          type="submit"
          fullWidth
          isLoading={signupMutation.isPending}
        >
          Confirm
        </Button>
      </form>

      <p className={styles.footer}>
        Already have an account?
        <Link to="/login" className={styles.footerLink}>
          Sign In
        </Link>
      </p>
    </Modal>
  )
}

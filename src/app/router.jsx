import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AuthLayout } from '../components/layout/AuthLayout'
import { AuthPlaceholderPage } from '../features/auth/pages/AuthPlaceholderPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { SignupPage } from '../features/auth/pages/SignupPage'
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'signup',
        element: <SignupPage />,
      },
      {
        path: 'verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: 'set-password',
        element: (
          <AuthPlaceholderPage
            title="Create your password"
            subtitle="Step 2C will wire password creation after email verification."
          />
        ),
      },
      {
        path: 'forgot-password',
        element: (
          <AuthPlaceholderPage
            title="Reset your password"
            subtitle="Step 2C will wire forgot & reset password here."
          />
        ),
      },
      {
        path: 'welcome',
        element: (
          <AuthPlaceholderPage
            title="Welcome to PaySplit"
            subtitle="Step 2C will wire the KYC / Dashboard handoff modal here."
          />
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

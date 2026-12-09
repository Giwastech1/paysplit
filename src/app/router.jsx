import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AuthLayout } from '../components/layout/AuthLayout'
import { AuthPlaceholderPage } from '../features/auth/pages/AuthPlaceholderPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <AuthPlaceholderPage
            title="Welcome back!"
            subtitle="Stage 2 will wire the real Login form here."
          />
        ),
      },
      {
        path: 'signup',
        element: (
          <AuthPlaceholderPage
            title="Create an account"
            subtitle="Stage 2 will wire the real Sign Up form here."
          />
        ),
      },
      {
        path: 'verify-email',
        element: (
          <AuthPlaceholderPage
            title="Please check your email"
            subtitle="Stage 2 will wire the 6-digit email verification form here."
          />
        ),
      },
      {
        path: 'set-password',
        element: (
          <AuthPlaceholderPage
            title="Create your password"
            subtitle="Stage 2 will wire password creation after email verification."
          />
        ),
      },
      {
        path: 'forgot-password',
        element: (
          <AuthPlaceholderPage
            title="Reset your password"
            subtitle="Stage 2 will wire forgot & reset password here."
          />
        ),
      },
      {
        path: 'welcome',
        element: (
          <AuthPlaceholderPage
            title="Welcome to PaySplit"
            subtitle="Stage 2 will wire the KYC / Dashboard handoff modal here."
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

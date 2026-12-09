import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { AuthLayout } from '../components/layout/AuthLayout'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from '../components/shared/RouteGuards'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { SetPasswordPage } from '../features/auth/pages/SetPasswordPage'
import { SignupPage } from '../features/auth/pages/SignupPage'
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage'
import { WelcomePage } from '../features/auth/pages/WelcomePage'
import { DashboardStubPage } from '../features/dashboard/pages/DashboardStubPage'
import { KycStubPage } from '../features/onboarding/pages/KycStubPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
          { path: 'verify-email', element: <VerifyEmailPage /> },
          { path: 'set-password', element: <SetPasswordPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [{ path: 'welcome', element: <WelcomePage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/dashboard', element: <DashboardStubPage /> },
          { path: '/onboarding/kyc', element: <KycStubPage /> },
          { path: '/transactions', element: <DashboardStubPage /> },
          { path: '/wallets', element: <DashboardStubPage /> },
          { path: '/split-rules', element: <DashboardStubPage /> },
          { path: '/notifications', element: <DashboardStubPage /> },
          { path: '/settings', element: <DashboardStubPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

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
import { BeneficiaryDetailPage } from '../features/beneficiaries/pages/BeneficiaryDetailPage'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage'
import { KycPage } from '../features/onboarding/pages/KycPage'
import { ProfileSettingsPage } from '../features/settings/pages/ProfileSettingsPage'
import { SplitRulesPage } from '../features/splitRules/pages/SplitRulesPage'
import { TransactionsPage } from '../features/transactions/pages/TransactionsPage'
import { DestinationsPage } from '../features/wallets/pages/DestinationsPage'
import { WalletDetailPage } from '../features/wallets/pages/WalletDetailPage'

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
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/onboarding/kyc', element: <KycPage /> },
          { path: '/transactions', element: <TransactionsPage /> },
          {
            path: '/wallets',
            element: <DestinationsPage defaultTab="wallets" />,
          },
          { path: '/wallets/:id', element: <WalletDetailPage /> },
          {
            path: '/beneficiaries',
            element: <DestinationsPage defaultTab="beneficiaries" />,
          },
          { path: '/beneficiaries/:id', element: <BeneficiaryDetailPage /> },
          { path: '/split-rules', element: <SplitRulesPage /> },
          { path: '/notifications', element: <DashboardPage /> },
          { path: '/settings', element: <ProfileSettingsPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

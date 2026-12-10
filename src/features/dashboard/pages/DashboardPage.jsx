import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../lib/axios'
import { setupApi } from '../../onboarding/api/setupApi'
import { SetupChecklistModal } from '../../onboarding/components/SetupChecklistModal'
import { dashboardApi } from '../api/dashboardApi'
import { AccountDetailsModal } from '../components/AccountDetailsModal'
import { CashFlowChart } from '../components/CashFlowChart'
import { DashboardHero } from '../components/DashboardHero'
import { OnboardingBanner } from '../components/OnboardingBanner'
import { RecentActivityCard } from '../components/RecentActivityCard'
import { SalaryPartitionCard } from '../components/SalaryPartitionCard'
import { StatCardsGrid } from '../components/StatCardsGrid'
import { WalletsSummaryCard } from '../components/WalletsSummaryCard'
import styles from './DashboardPage.module.css'

function formatIsoDate(date) {
  return date.toISOString().slice(0, 10)
}

function buildRangeParams(range) {
  if (range === '9m') return {}
  const days = range === '30d' ? 30 : 60
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - days)
  return {
    from: formatIsoDate(from),
    to: formatIsoDate(to),
  }
}

/**
 * Main PaySplit Dashboard matching the Figma design and real backend endpoints.
 */
export function DashboardPage() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const { user, onboarding } = useAuth()

  const [setupOpen, setSetupOpen] = useState(() =>
    Boolean(location.state?.openSetupChecklist),
  )
  const [setupInitialStep, setSetupInitialStep] = useState(1)
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [cashFlowRange, setCashFlowRange] = useState('9m')
  const [txType, setTxType] = useState('all')
  const [txSearch, setTxSearch] = useState('')

  const summaryQuery = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: dashboardApi.getSummary,
  })

  const cashFlowParams = useMemo(
    () => buildRangeParams(cashFlowRange),
    [cashFlowRange],
  )

  const cashFlowQuery = useQuery({
    queryKey: ['dashboard', 'cash-flow', cashFlowRange],
    queryFn: () => dashboardApi.getCashFlow(cashFlowParams),
  })

  const salaryAccountQuery = useQuery({
    queryKey: ['salary-account'],
    queryFn: dashboardApi.getSalaryAccount,
  })

  const progressQuery = useQuery({
    queryKey: ['setup', 'progress'],
    queryFn: setupApi.getProgress,
  })

  const walletsQuery = useQuery({
    queryKey: ['wallets'],
    queryFn: setupApi.getWallets,
  })

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'latest'],
    queryFn: dashboardApi.getLatestNotifications,
  })

  const transactionsQuery = useQuery({
    queryKey: ['transactions', 'recent', txType, txSearch],
    queryFn: () =>
      dashboardApi.getRecentTransactions({
        type: txType,
        ...(txSearch.trim() ? { search: txSearch.trim() } : {}),
      }),
  })

  const exportMutation = useMutation({
    mutationFn: () => dashboardApi.exportTransactionsCsv(),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `paysplit-statement-${formatIsoDate(new Date())}.csv`
      anchor.click()
      URL.revokeObjectURL(url)
      toast.success('Statement exported.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not export statement.'))
    },
  })

  const runNowMutation = useMutation({
    mutationFn: dashboardApi.runSplitNow,
    onSuccess: (data) => {
      toast.success(data?.message || 'Salary split run initiated!')
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['salary-account'] })
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not run salary split.'))
    },
  })

  const openSetupAt = (stepNumber = 1) => {
    setSetupInitialStep(stepNumber)
    setSetupOpen(true)
  }

  const summary = summaryQuery.data
  const salaryAccount = salaryAccountQuery.data
  const wallets = Array.isArray(walletsQuery.data)
    ? walletsQuery.data
    : walletsQuery.data?.wallets || []

  const transactionsRaw = transactionsQuery.data
  const transactions = Array.isArray(transactionsRaw)
    ? transactionsRaw
    : transactionsRaw?.items || transactionsRaw?.transactions || []
  const totalTxCount =
    transactionsRaw?.total ?? transactionsRaw?.meta?.total ?? transactions.length

  const notificationsRaw = notificationsQuery.data
  const notificationsList = Array.isArray(notificationsRaw)
    ? notificationsRaw
    : notificationsRaw?.items || notificationsRaw?.notifications || []
  const latestNotification = notificationsList[0] || null

  const kycApproved = Boolean(
    summary?.onboarding?.kycApproved ||
      onboarding?.kycApproved ||
      String(summary?.onboarding?.kycStatus || onboarding?.kycStatus || '').toLowerCase() ===
        'approved',
  )

  const hasActiveRules =
    Number(
      summary?.splitAllocation?.activeRulesCount ??
        summary?.splitAllocation?.rulesCount ??
        0,
    ) > 0

  if (summaryQuery.isLoading) {
    return (
      <div className={styles.loadingState} role="status">
        <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
        <p>Loading your dashboard...</p>
      </div>
    )
  }

  if (summaryQuery.isError) {
    return (
      <div className={styles.errorState} role="alert">
        <p className={styles.errorText}>
          {getApiErrorMessage(
            summaryQuery.error,
            'Could not load dashboard summary.',
          )}
        </p>
        <Button variant="secondary" onClick={() => summaryQuery.refetch()}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <DashboardHero
        firstName={user?.firstName || 'there'}
        latestNotification={latestNotification}
        hasActiveRules={hasActiveRules}
        isExporting={exportMutation.isPending}
        isRunningSplit={runNowMutation.isPending}
        onExport={() => exportMutation.mutate()}
        onRunNow={() => runNowMutation.mutate()}
        onCreateWallet={() => openSetupAt(2)}
      />

      <div className={styles.metricsSection}>
        <OnboardingBanner
          kycApproved={kycApproved}
          progressData={progressQuery.data}
          onOpenSetupChecklist={() => openSetupAt(1)}
        />

        <StatCardsGrid
          summary={summary}
          salaryAccount={salaryAccount}
          user={user}
          onOpenAccountDetails={() => setAccountModalOpen(true)}
        />
      </div>

      <div className={styles.dashboardPanels}>
        <section className={styles.middleRow}>
          <CashFlowChart
            cashFlowData={cashFlowQuery.data}
            range={cashFlowRange}
            onRangeChange={setCashFlowRange}
          />
          <SalaryPartitionCard summary={summary} />
        </section>

        <section className={styles.bottomRow}>
          <RecentActivityCard
            transactions={transactions}
            totalCount={totalTxCount}
            isLoading={transactionsQuery.isLoading}
            typeFilter={txType}
            searchQuery={txSearch}
            onTypeChange={setTxType}
            onSearchChange={setTxSearch}
          />
          <WalletsSummaryCard
            wallets={wallets}
            onCreateWallet={() => openSetupAt(2)}
          />
        </section>
      </div>

      {setupOpen && (
        <SetupChecklistModal
          initialStep={setupInitialStep}
          onClose={() => setSetupOpen(false)}
        />
      )}

      {accountModalOpen && (
        <AccountDetailsModal
          user={user}
          salaryAccount={salaryAccount}
          onClose={() => setAccountModalOpen(false)}
        />
      )}
    </div>
  )
}

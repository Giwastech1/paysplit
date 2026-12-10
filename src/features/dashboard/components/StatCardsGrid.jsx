import { ChevronRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './StatCardsGrid.module.css'

function formatShortDate(dateValue) {
  if (!dateValue) return '-'
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return String(dateValue)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

/**
 * 4 KPI cards matching the Figma Dashboard summary row.
 */
export function StatCardsGrid({
  summary = null,
  salaryAccount = null,
  user = null,
  onOpenAccountDetails,
}) {
  const [balanceHidden, setBalanceHidden] = useState(false)

  const balanceKobo =
    salaryAccount?.balance ??
    summary?.salaryAccount?.balance ??
    summary?.balance ??
    0

  const primaryAccount =
    salaryAccount?.accounts?.[0] ||
    salaryAccount?.fundingAccounts?.[0] ||
    salaryAccount

  const accountNumber = primaryAccount?.accountNumber
  const maskedAccount = accountNumber
    ? `****${accountNumber.slice(-4)} ${user?.firstName || ''} ${user?.lastName || ''}`.trim()
    : '**** No Account'

  const splitTotal =
    summary?.splitAllocation?.total ??
    summary?.splitAllocation?.amount ??
    0
  const activeRulesCount = Number(
    summary?.splitAllocation?.activeRulesCount ??
      summary?.splitAllocation?.rulesCount ??
      0,
  )
  const salaryPercent = Number(
    summary?.splitAllocation?.percentOfSalary ??
      summary?.splitAllocation?.percentage ??
      0,
  )

  const walletsTotal =
    summary?.walletsTotal?.total ??
    summary?.walletsTotal?.balance ??
    0
  const activeWalletsCount = Number(
    summary?.walletsTotal?.activeWalletsCount ??
      summary?.walletsTotal?.count ??
      0,
  )
  const goalPercent = Number(
    summary?.walletsTotal?.targetProgressPercent ??
      summary?.walletsTotal?.goalPercent ??
      0,
  )

  const nextRunDate =
    summary?.nextSplitRun?.date ??
    summary?.nextSplitRun?.nextRunDate ??
    null
  const nextRunStatus =
    summary?.nextSplitRun?.status || (nextRunDate ? 'Scheduled' : 'Unavailable')
  const isScheduled = Boolean(nextRunDate)

  return (
    <section className={styles.grid} aria-label="Account summary metrics">
      {/* 1. Salary Account Balance (borderless hero metric matching Figma) */}
      <article className={`${styles.card} ${styles.cardPrimary}`}>
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>Salary Account Balance</span>
          <button
            type="button"
            className={styles.eyeBtn}
            onClick={() => setBalanceHidden((prev) => !prev)}
            aria-label={balanceHidden ? 'Show balance' : 'Hide balance'}
          >
            {balanceHidden ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        <p className={`${styles.bigValue} tabular-nums`}>
          {balanceHidden ? '₦••••••' : formatNairaFromKobo(balanceKobo)}
        </p>

        <div className={styles.cardFooter}>
          <span className={styles.mutedMeta}>{maskedAccount}</span>
          <button
            type="button"
            className={styles.textLink}
            onClick={onOpenAccountDetails}
          >
            View Account Details
          </button>
        </div>
      </article>

      {/* 2. Split Allocation */}
      <article className={styles.card}>
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>Split Allocation</span>
          <Link to="/split-rules" className={styles.arrowLink} aria-label="View split rules">
            <ChevronRight size={15} />
          </Link>
        </div>

        <p className={`${styles.metricValue} tabular-nums`}>
          {formatNairaFromKobo(splitTotal)}
        </p>

        <div className={styles.cardFooter}>
          <span className={styles.mutedMeta}>
            {activeRulesCount > 0
              ? `${activeRulesCount} active ${activeRulesCount === 1 ? 'rule' : 'rules'}`
              : 'No split rules'}
          </span>
          <span className={styles.positiveMeta}>{salaryPercent}% of Salary</span>
        </div>
      </article>

      {/* 3. Total in Wallets */}
      <article className={styles.card}>
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>Total in Wallets</span>
          <Link to="/wallets" className={styles.arrowLink} aria-label="View wallets">
            <ChevronRight size={15} />
          </Link>
        </div>

        <p className={`${styles.metricValue} tabular-nums`}>
          {formatNairaFromKobo(walletsTotal)}
        </p>

        <div className={styles.cardFooter}>
          <span className={styles.mutedMeta}>
            {activeWalletsCount > 0
              ? `${activeWalletsCount} active ${activeWalletsCount === 1 ? 'wallet' : 'wallets'}`
              : 'No wallets created'}
          </span>
          <span className={styles.mutedMeta}>{goalPercent}% of Target Goal</span>
        </div>
      </article>

      {/* 4. Expected Next Split Run */}
      <article className={styles.card}>
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>Expected Next Split Run</span>
          <Link to="/split-rules" className={styles.arrowLink} aria-label="Manage schedule">
            <ChevronRight size={15} />
          </Link>
        </div>

        <p className={`${styles.metricValue} tabular-nums`}>
          {formatShortDate(nextRunDate)}
        </p>

        <div className={styles.cardFooter}>
          <span className={styles.mutedMeta}>Split Status</span>
          <span
            className={`${styles.statusPill} ${
              isScheduled ? styles.statusActive : styles.statusUnavailable
            }`.trim()}
          >
            {nextRunStatus}
          </span>
        </div>
      </article>
    </section>
  )
}

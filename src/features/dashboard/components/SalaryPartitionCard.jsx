import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './SalaryPartitionCard.module.css'

/**
 * "Salary Partition" SVG donut card showing remaining salary, wallets, and beneficiaries.
 */
export function SalaryPartitionCard({ summary = null }) {
  const partition = summary?.partition || {}
  const walletsAmount = Number(partition.wallets ?? partition.walletsAmount ?? 0)
  const beneficiariesAmount = Number(
    partition.beneficiaries ?? partition.beneficiariesAmount ?? 0,
  )
  const remainingAmount = Number(
    partition.remaining ?? partition.salaryRemaining ?? 0,
  )

  const total = walletsAmount + beneficiariesAmount + remainingAmount
  const radius = 56
  const circumference = 2 * Math.PI * radius

  const walletPct = total > 0 ? walletsAmount / total : 0
  const beneficiaryPct = total > 0 ? beneficiariesAmount / total : 0

  const walletLen = walletPct * circumference
  const beneficiaryLen = beneficiaryPct * circumference
  const remainingPercent =
    total > 0 ? Math.round((remainingAmount / total) * 100) : 0

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Salary Partition</h2>
        <Link to="/split-rules" className={styles.editLink}>
          <span>See rules</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.donutWrap}>
        <svg width="144" height="144" viewBox="0 0 144 144" aria-hidden="true">
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke="#EAECF0"
            strokeWidth="12"
          />
          {walletLen > 0 && (
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#33A7F5"
              strokeWidth="12"
              strokeDasharray={`${walletLen} ${circumference}`}
              transform="rotate(-90 72 72)"
            />
          )}
          {beneficiaryLen > 0 && (
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#101828"
              strokeWidth="12"
              strokeDasharray={`${beneficiaryLen} ${circumference}`}
              strokeDashoffset={-walletLen}
              transform="rotate(-90 72 72)"
            />
          )}
        </svg>

        <div className={styles.donutCenter}>
          <span className={styles.centerLabel}>Salary Remaining</span>
          <strong className={`${styles.centerValue} tabular-nums`}>
            {formatNairaFromKobo(remainingAmount)}
          </strong>
          {total > 0 && (
            <span className={styles.leftPercent}>{remainingPercent}% Left</span>
          )}
        </div>
      </div>

      <div className={styles.breakdown}>
        <Link to="/wallets" className={styles.breakdownItem}>
          <div>
            <p className={`${styles.breakdownValue} tabular-nums`}>
              {formatNairaFromKobo(walletsAmount)}
            </p>
            <p className={styles.breakdownLabel}>
              <span className={`${styles.dot} ${styles.dotWallet}`} /> Wallets
            </p>
          </div>
          <ChevronRight size={14} className={styles.chevron} aria-hidden="true" />
        </Link>

        <Link to="/split-rules" className={styles.breakdownItem}>
          <div>
            <p className={`${styles.breakdownValue} tabular-nums`}>
              {formatNairaFromKobo(beneficiariesAmount)}
            </p>
            <p className={styles.breakdownLabel}>
              <span className={`${styles.dot} ${styles.dotBeneficiary}`} /> Beneficiaries
            </p>
          </div>
          <ChevronRight size={14} className={styles.chevron} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

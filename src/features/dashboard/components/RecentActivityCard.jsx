import { ChevronRight, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './RecentActivityCard.module.css'

const TABS = [
  { key: 'all', label: 'All Transactions' },
  { key: 'wallet', label: 'Wallets' },
  { key: 'beneficiary', label: 'Beneficiaries' },
]

const STATUS_CLASS = {
  success: 'statusSuccess',
  completed: 'statusSuccess',
  pending: 'statusPending',
  processing: 'statusPending',
  failed: 'statusFailed',
  reversed: 'statusNeutral',
}

function formatDate(dateVal) {
  if (!dateVal) return '-'
  const d = new Date(dateVal)
  if (Number.isNaN(d.getTime())) return String(dateVal)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

/**
 * "Recent Activity & Splits" table card matching Figma.
 */
export function RecentActivityCard({
  transactions = [],
  totalCount = 0,
  isLoading = false,
  typeFilter = 'all',
  searchQuery = '',
  onTypeChange,
  onSearchChange,
}) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Recent Activity &amp; Splits</h2>

        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <Search size={13} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search"
              aria-label="Search recent activity"
              className={styles.searchInput}
            />
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Activity filter">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={typeFilter === tab.key}
                className={`${styles.tab} ${
                  typeFilter === tab.key ? styles.tabActive : ''
                }`.trim()}
                onClick={() => onTypeChange(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.emptyBox}>
          <p className={styles.emptyDesc}>Loading recent activity...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className={styles.emptyBox}>
          <p className={styles.emptyTitle}>No activity yet</p>
          <p className={styles.emptyDesc}>Activities will be displayed here.</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Destination / Rule</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th className={styles.alignRight}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const statusKey = String(tx.status || 'pending').toLowerCase()
                const badgeClass =
                  styles[STATUS_CLASS[statusKey] || 'statusNeutral']
                const amountVal = tx.signedAmount ?? tx.amount ?? 0
                const isNegative = amountVal < 0

                return (
                  <tr key={tx.id || tx.reference}>
                    <td className={styles.destCell}>
                      {tx.destinationName || tx.ruleName || tx.title || 'Transfer'}
                    </td>
                    <td className={styles.mutedCell}>
                      {tx.categoryName || tx.category || tx.type || '-'}
                    </td>
                    <td className={styles.mutedCell}>
                      {formatDate(tx.createdAt || tx.date)}
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${badgeClass}`}>
                        {statusKey}
                      </span>
                    </td>
                    <td className={`${styles.amountCell} tabular-nums`}>
                      {isNegative ? '-' : ''}
                      {formatNairaFromKobo(Math.abs(amountVal))}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.footer}>
        <span className={styles.footerCount}>
          Showing {transactions.length} of {totalCount || transactions.length}{' '}
          activity entries
        </span>
        <Link to="/transactions" className={styles.viewAllLink}>
          <span>View Full Ledger</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo } from '../../../utils/currency'
import { TransactionDetailsModal } from '../../transactions/components/TransactionDetailsModal'
import { walletsApi } from '../api/walletsApi'
import styles from './DestinationsTabs.module.css'

const ACCENT_TINTS = {
  green: { bg: '#ECFDF3', iconBg: '#16A34A' },
  blue: { bg: '#EFF8FF', iconBg: '#33A7F5' },
  purple: { bg: '#F4F3FF', iconBg: '#7C3AED' },
  orange: { bg: '#FFF7ED', iconBg: '#EA580C' },
  teal: { bg: '#F0FDFA', iconBg: '#0D9488' },
  pink: { bg: '#FDF2F8', iconBg: '#DB2777' },
  yellow: { bg: '#FEFCE8', iconBg: '#CA8A04' },
  red: { bg: '#FEF2F2', iconBg: '#DC2626' },
}

const DIRECTION_TABS = [
  { key: 'all', label: 'All' },
  { key: 'in', label: 'Money in' },
  { key: 'out', label: 'Money out' },
]

function formatShortDate(val) {
  if (!val) return '-'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

function formatDateTime(val) {
  if (!val) return '-'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return String(val)
  const datePart = formatShortDate(val)
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d)
  return `${datePart} | ${timePart}`
}

/**
 * Wallets cards grid + "All Wallet Activity" ledger inside Destinations.
 */
export function WalletsTab({ onCreateWallet }) {
  const [page, setPage] = useState(1)
  const [direction, setDirection] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedTx, setSelectedTx] = useState(null)

  const walletsQuery = useQuery({
    queryKey: ['wallets'],
    queryFn: walletsApi.list,
  })

  const activityQuery = useQuery({
    queryKey: ['wallets', 'activity', page, direction, search],
    queryFn: () =>
      walletsApi.getActivity({
        page,
        limit: 10,
        direction,
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
  })

  const wallets = Array.isArray(walletsQuery.data)
    ? walletsQuery.data
    : walletsQuery.data?.wallets || []

  const activityRaw = activityQuery.data
  const activityItems = Array.isArray(activityRaw)
    ? activityRaw
    : activityRaw?.items || activityRaw?.transactions || []
  const totalActivity = Number(
    activityRaw?.total ?? activityRaw?.meta?.total ?? activityItems.length,
  )
  const totalPages = Math.max(
    1,
    Number(
      activityRaw?.totalPages ??
        activityRaw?.meta?.totalPages ??
        Math.ceil(totalActivity / 10),
    ),
  )

  return (
    <div className={styles.tabContent}>
      {walletsQuery.isLoading ? (
        <div className={styles.stateBox} role="status">
          <Loader2 size={22} className={styles.spinner} aria-hidden="true" />
          <p>Loading wallets...</p>
        </div>
      ) : walletsQuery.isError ? (
        <div className={styles.stateBox} role="alert">
          <p className={styles.errorText}>
            {getApiErrorMessage(walletsQuery.error, 'Could not load wallets.')}
          </p>
          <Button variant="secondary" size="sm" onClick={() => walletsQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : wallets.length === 0 ? (
        <div className={styles.emptyWallets}>
          <p className={styles.emptyTitle}>No wallets yet</p>
          <p className={styles.emptyDesc}>
            Create your first savings wallet to automatically allocate part of your salary.
          </p>
          <Button variant="primary" size="sm" onClick={onCreateWallet}>
            Create Wallet
          </Button>
        </div>
      ) : (
        <div className={styles.walletGrid}>
          {wallets.map((wallet) => {
            const colorKey = String(wallet.accentColor || 'blue').toLowerCase()
            const tint = ACCENT_TINTS[colorKey] || ACCENT_TINTS.blue
            const balance = Number(wallet.balance ?? 0)
            const target = Number(wallet.targetAmount ?? 0)
            const pct =
              wallet.progressPercent ??
              (target > 0 ? Math.min(100, Math.round((balance / target) * 100)) : 0)

            return (
              <article
                key={wallet.id}
                className={styles.walletCard}
                style={{ backgroundColor: tint.bg }}
              >
                <div className={styles.walletTop}>
                  <div className={styles.walletIdentity}>
                    <span
                      className={styles.walletIcon}
                      style={{ backgroundColor: tint.iconBg }}
                      aria-hidden="true"
                    >
                      <Wallet size={16} />
                    </span>
                    <div>
                      <h3 className={styles.walletName}>{wallet.name}</h3>
                      <p className={styles.walletCategory}>
                        {wallet.category?.name || wallet.categoryName || 'Savings'}
                      </p>
                    </div>
                  </div>

                  <strong className={`${styles.walletBalance} tabular-nums`}>
                    {formatNairaFromKobo(balance)}
                  </strong>
                </div>

                <div className={styles.progressSection}>
                  <div className={styles.progressMeta}>
                    <span>
                      {target > 0
                        ? `Target: ${formatNairaFromKobo(target)}`
                        : 'No target set'}
                    </span>
                    {target > 0 && <strong className="tabular-nums">{pct}%</strong>}
                  </div>
                  {target > 0 && (
                    <div className={styles.progressTrack} aria-hidden="true">
                      <div
                        className={styles.progressFill}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className={styles.walletFooter}>
                  <span className={styles.createdMeta}>
                    Created: {formatShortDate(wallet.createdAt)}
                  </span>
                  <Link to={`/wallets/${wallet.id}`} className={styles.viewLink}>
                    <span>View wallet</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* All Wallet Activity */}
      <section className={styles.tableSection} aria-label="All Wallet Activity">
        <div className={styles.toolbar}>
          <h2 className={styles.sectionTitle}>All Wallet Activity</h2>

          <div className={styles.controls}>
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Search"
                aria-label="Search wallet activity"
                className={styles.searchInput}
              />
            </div>

            <div className={styles.tabs} role="tablist" aria-label="Activity direction">
              {DIRECTION_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={direction === tab.key}
                  className={`${styles.tab} ${
                    direction === tab.key ? styles.tabActive : ''
                  }`.trim()}
                  onClick={() => {
                    setDirection(tab.key)
                    setPage(1)
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activityQuery.isLoading ? (
          <div className={styles.stateBox} role="status">
            <Loader2 size={22} className={styles.spinner} aria-hidden="true" />
            <p>Loading wallet activity...</p>
          </div>
        ) : activityItems.length === 0 ? (
          <div className={styles.stateBox}>
            <p className={styles.emptyTitle}>No wallet activity yet</p>
            <p className={styles.emptyDesc}>
              Allocations and wallet movements will appear here.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Destination</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className={styles.alignRight}>Amount</th>
                  <th className={styles.actionCol}>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {activityItems.map((item) => {
                  const amountVal = Number(item.signedAmount ?? item.amount ?? 0)
                  const isIn = String(item.direction || '').toLowerCase() === 'in' || amountVal > 0
                  const statusKey = String(item.status || 'pending').toLowerCase()

                  return (
                    <tr
                      key={item.id || item.reference}
                      className={styles.clickableRow}
                      onClick={() => setSelectedTx(item)}
                    >
                      <td className={`${styles.mutedCell} tabular-nums`}>
                        {item.reference || item.id || '-'}
                      </td>
                      <td>
                        <div className={styles.destWrap}>
                          <span
                            className={`${styles.destBadge} ${
                              isIn ? styles.destIn : styles.destOut
                            }`}
                            aria-hidden="true"
                          >
                            {isIn ? (
                              <ArrowDownLeft size={12} />
                            ) : (
                              <ArrowUpRight size={12} />
                            )}
                          </span>
                          <span className={styles.strongCell}>
                            {item.walletName ||
                              item.destinationName ||
                              item.title ||
                              'Wallet'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.categoryPill}>
                          {item.categoryName || item.category || 'Savings'}
                        </span>
                      </td>
                      <td className={styles.mutedCell}>
                        {formatDateTime(item.createdAt || item.date)}
                      </td>
                      <td>
                        <span
                          className={`${styles.statusPill} ${
                            statusKey === 'success' || statusKey === 'completed'
                              ? styles.statusSuccess
                              : statusKey === 'failed'
                                ? styles.statusFailed
                                : styles.statusPending
                          }`}
                        >
                          {statusKey}
                        </span>
                      </td>
                      <td
                        className={`${styles.alignRight} ${
                          isIn ? styles.amountIn : styles.amountWallet
                        } tabular-nums`}
                      >
                        {amountVal < 0 ? '-' : ''}
                        {formatNairaFromKobo(Math.abs(amountVal))}
                      </td>
                      <td className={styles.actionCol}>
                        <ChevronRight size={15} className={styles.mutedCell} />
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
            Showing {activityItems.length} of {totalActivity} activity entries
          </span>
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageArrow}
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={15} />
              </button>
              <span className={styles.pageNumActive}>{page}</span>
              <button
                type="button"
                className={styles.pageArrow}
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </section>

      {selectedTx && (
        <TransactionDetailsModal
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  )
}

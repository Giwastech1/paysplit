import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Upload,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo } from '../../../utils/currency'
import { transactionsApi } from '../api/transactionsApi'
import { TransactionDetailsModal } from '../components/TransactionDetailsModal'
import styles from './TransactionsPage.module.css'

const TYPE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'wallet', label: 'Wallet' },
  { key: 'beneficiary', label: 'Beneficiary' },
]

const STATUS_CLASS = {
  success: 'statusSuccess',
  completed: 'statusSuccess',
  pending: 'statusPending',
  processing: 'statusPending',
  failed: 'statusFailed',
  reversed: 'statusNeutral',
}

function formatDateTime(dateVal) {
  if (!dateVal) return '-'
  const d = new Date(dateVal)
  if (Number.isNaN(d.getTime())) return String(dateVal)
  const datePart = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d)
  return `${datePart} | ${timePart}`
}

function getDestinationVisual(tx) {
  const type = String(tx.destinationType || tx.type || '').toLowerCase()
  const signed = Number(tx.signedAmount ?? tx.amount ?? 0)
  if (type === 'salary' || signed > 0) {
    return {
      Icon: ArrowDownLeft,
      iconClass: 'destIconIn',
      amountClass: 'amountIn',
    }
  }
  if (type === 'wallet') {
    return {
      Icon: Wallet,
      iconClass: 'destIconWallet',
      amountClass: 'amountWallet',
    }
  }
  return {
    Icon: ArrowUpRight,
    iconClass: 'destIconOut',
    amountClass: 'amountOut',
  }
}

/**
 * Transactions & Splits History page matching Figma.
 */
export function TransactionsPage() {
  const [page, setPage] = useState(1)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTx, setSelectedTx] = useState(null)

  const limit = 10
  const filterParams = {
    type: typeFilter,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
  }

  const listQuery = useQuery({
    queryKey: ['transactions', 'list', page, limit, filterParams],
    queryFn: () =>
      transactionsApi.list({
        page,
        limit,
        ...filterParams,
      }),
  })

  const exportMutation = useMutation({
    mutationFn: () => transactionsApi.exportCsv(filterParams),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `paysplit-transactions-${new Date().toISOString().slice(0, 10)}.csv`
      anchor.click()
      URL.revokeObjectURL(url)
      toast.success('Statement CSV exported.')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not export statement CSV.'))
    },
  })

  const raw = listQuery.data
  const items = Array.isArray(raw)
    ? raw
    : raw?.items || raw?.transactions || []
  const total = Number(raw?.total ?? raw?.meta?.total ?? items.length)
  const totalPages = Math.max(
    1,
    Number(raw?.totalPages ?? raw?.meta?.totalPages ?? Math.ceil(total / limit)),
  )

  const visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.max(5, page + 2),
  )

  return (
    <div className={styles.page}>
      <div className={styles.topHeader}>
        <div>
          <h1 className={styles.pageTitle}>Transactions</h1>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/dashboard" className={styles.breadcrumbLink}>
              Dashboard
            </Link>
            <span aria-hidden="true">/</span>
            <span>Transactions</span>
          </nav>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Upload size={15} aria-hidden="true" />}
          isLoading={exportMutation.isPending}
          onClick={() => exportMutation.mutate()}
        >
          Export Statement CSV
        </Button>
      </div>

      <section className={styles.panelShell} aria-label="Transaction history">
        <div className={styles.card}>
          <div className={styles.toolbar}>
            <h2 className={styles.cardTitle}>Transaction &amp; Splits History</h2>

            <div className={styles.controls}>
              <div className={styles.searchWrap}>
                <Search size={14} className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value)
                    setPage(1)
                  }}
                  placeholder="Search"
                  aria-label="Search transactions"
                  className={styles.searchInput}
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value)
                  setPage(1)
                }}
                className={styles.statusSelect}
              >
                <option value="">All Statuses</option>
                <option value="success">Success</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="reversed">Reversed</option>
              </select>

              <div className={styles.tabs} role="tablist" aria-label="Transaction type">
                {TYPE_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={typeFilter === tab.key}
                    className={`${styles.tab} ${
                      typeFilter === tab.key ? styles.tabActive : ''
                    }`.trim()}
                    onClick={() => {
                      setTypeFilter(tab.key)
                      setPage(1)
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {listQuery.isLoading ? (
            <div className={styles.stateBox} role="status">
              <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
              <p>Loading transactions...</p>
            </div>
          ) : listQuery.isError ? (
            <div className={styles.stateBox} role="alert">
              <p className={styles.errorText}>
                {getApiErrorMessage(
                  listQuery.error,
                  'Could not load transactions.',
                )}
              </p>
              <Button variant="secondary" size="sm" onClick={() => listQuery.refetch()}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.stateBox}>
              <p className={styles.emptyTitle}>No transactions found</p>
              <p className={styles.emptyDesc}>
                Try adjusting your search or filters, or wait for your next salary split.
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
                      <span className="sr-only">View details</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((tx) => {
                    const statusKey = String(tx.status || 'pending').toLowerCase()
                    const statusClass =
                      styles[STATUS_CLASS[statusKey] || 'statusNeutral']
                    const amountVal = Number(tx.signedAmount ?? tx.amount ?? 0)
                    const isNegative = amountVal < 0
                    const { Icon, iconClass, amountClass } =
                      getDestinationVisual(tx)

                    return (
                      <tr
                        key={tx.id || tx.reference}
                        className={styles.clickableRow}
                        onClick={() => setSelectedTx(tx)}
                      >
                        <td className={`${styles.refCell} tabular-nums`}>
                          {tx.reference || tx.id || '-'}
                        </td>
                        <td>
                          <div className={styles.destWrap}>
                            <span
                              className={`${styles.destIcon} ${styles[iconClass]}`}
                              aria-hidden="true"
                            >
                              <Icon size={13} />
                            </span>
                            <span className={styles.destText}>
                              {tx.destinationName ||
                                tx.ruleName ||
                                tx.title ||
                                'Transfer'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={styles.categoryPill}>
                            {tx.categoryName || tx.category || tx.type || 'General'}
                          </span>
                        </td>
                        <td className={styles.mutedCell}>
                          {formatDateTime(tx.createdAt || tx.date)}
                        </td>
                        <td>
                          <span className={`${styles.statusBadge} ${statusClass}`}>
                            {statusKey}
                          </span>
                        </td>
                        <td
                          className={`${styles.amountCell} ${styles[amountClass]} tabular-nums`}
                        >
                          {isNegative ? '-' : ''}
                          {formatNairaFromKobo(Math.abs(amountVal))}
                        </td>
                        <td className={styles.actionCol}>
                          <button
                            type="button"
                            className={styles.rowChevronBtn}
                            aria-label={`View receipt for ${tx.reference || 'transaction'}`}
                            onClick={(event) => {
                              event.stopPropagation()
                              setSelectedTx(tx)
                            }}
                          >
                            <ChevronRight size={15} />
                          </button>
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
              Showing {items.length} of {total} activity entries
            </span>

            {totalPages > 1 && (
              <nav className={styles.pagination} aria-label="Pagination">
                <button
                  type="button"
                  className={styles.pageArrow}
                  disabled={page <= 1}
                  aria-label="Previous page"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={15} />
                </button>

                {visiblePages.map((pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    className={`${styles.pageNum} ${
                      pNum === page ? styles.pageNumActive : ''
                    }`.trim()}
                    aria-current={pNum === page ? 'page' : undefined}
                    onClick={() => setPage(pNum)}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  type="button"
                  className={styles.pageArrow}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={15} />
                </button>
              </nav>
            )}
          </div>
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

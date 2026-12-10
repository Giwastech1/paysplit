import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo, nairaToKobo } from '../../../utils/currency'
import { TransactionDetailsModal } from '../../transactions/components/TransactionDetailsModal'
import { walletsApi } from '../api/walletsApi'
import { CreateWalletModal } from '../components/CreateWalletModal'
import styles from './DestinationDetail.module.css'

const HISTORY_TABS = [
  { key: 'all', label: 'All' },
  { key: 'allocated', label: 'Allocated' },
  { key: 'moved', label: 'Moved' },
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

function formatRuleValue(rule) {
  if (!rule) return 'No rule linked'
  if (rule.method === 'percentage') return `${rule.value}%`
  return formatNairaFromKobo(rule.value ?? 0)
}

/**
 * Wallet Detail screen matching Figma ("Dec Trip Fund" detail view).
 */
export function WalletDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editOpen, setEditOpen] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveAmountNaira, setMoveAmountNaira] = useState('')
  const [moveError, setMoveError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTx, setSelectedTx] = useState(null)

  const detailQuery = useQuery({
    queryKey: ['wallets', 'detail', id],
    queryFn: () => walletsApi.getById(id),
    enabled: Boolean(id),
  })

  const txQuery = useQuery({
    queryKey: ['wallets', 'transactions', id, page, filter, search],
    queryFn: () =>
      walletsApi.getTransactions(id, {
        page,
        limit: 10,
        filter,
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
    enabled: Boolean(id),
  })

  const moveMutation = useMutation({
    mutationFn: (kobo) => walletsApi.moveFunds(id, kobo),
    onSuccess: () => {
      toast.success('Funds moved back to your salary account.')
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
      queryClient.invalidateQueries({ queryKey: ['salary-account'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setMoveOpen(false)
      setMoveAmountNaira('')
    },
    onError: (error) => {
      const msg = getApiErrorMessage(error, 'Could not move funds.')
      setMoveError(msg)
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => walletsApi.remove(id),
    onSuccess: () => {
      toast.success('Wallet deleted.')
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
      queryClient.invalidateQueries({ queryKey: ['split-rules'] })
      navigate('/wallets', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Only empty wallets can be deleted.'))
      setDeleteOpen(false)
    },
  })

  const wallet = detailQuery.data?.wallet || detailQuery.data || {}
  const linkedRule = wallet.linkedRule || detailQuery.data?.linkedRule || null
  const balance = Number(wallet.availableBalance ?? wallet.balance ?? 0)
  const totalAllocated = Number(wallet.totalAllocated ?? 0)
  const totalMovedBack = Number(wallet.totalMovedBack ?? 0)
  const target = Number(wallet.targetAmount ?? 0)
  const progressPct =
    wallet.progressPercent ??
    (target > 0 ? Math.min(100, Math.round((balance / target) * 100)) : 0)

  const txRaw = txQuery.data
  const txItems = Array.isArray(txRaw)
    ? txRaw
    : txRaw?.items || txRaw?.transactions || []
  const totalTx = Number(txRaw?.total ?? txRaw?.meta?.total ?? txItems.length)
  const totalPages = Math.max(
    1,
    Number(txRaw?.totalPages ?? txRaw?.meta?.totalPages ?? Math.ceil(totalTx / 10)),
  )

  const handleMoveSubmit = (event) => {
    event.preventDefault()
    const kobo = nairaToKobo(moveAmountNaira)
    if (!kobo || kobo <= 0) {
      setMoveError('Enter a valid amount to move')
      return
    }
    if (kobo > balance) {
      setMoveError('Amount exceeds available wallet balance')
      return
    }
    setMoveError('')
    moveMutation.mutate(kobo)
  }

  return (
    <div className={styles.page}>
      <div className={styles.topHeader}>
        <div>
          <h1 className={styles.pageTitle}>Destinations</h1>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/dashboard" className={styles.breadcrumbLink}>
              Dashboard
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/wallets" className={styles.breadcrumbLink}>
              Destinations
            </Link>
            <span aria-hidden="true">/</span>
            <span>{wallet.name || 'Wallet'}</span>
          </nav>
        </div>
      </div>

      <section className={styles.panelShell}>
        {detailQuery.isLoading ? (
          <div className={styles.stateBox} role="status">
            <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
            <p>Loading wallet details...</p>
          </div>
        ) : detailQuery.isError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.errorText}>
              {getApiErrorMessage(detailQuery.error, 'Could not load wallet.')}
            </p>
            <Button variant="secondary" size="sm" onClick={() => detailQuery.refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.detailHeader}>
              <Link to="/wallets" className={styles.backTitle}>
                <ArrowLeft size={18} aria-hidden="true" />
                <span>{wallet.name}</span>
              </Link>

              <div className={styles.headerActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Pencil size={14} aria-hidden="true" />}
                  onClick={() => setEditOpen(true)}
                >
                  Edit Wallet
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<ArrowRightLeft size={14} aria-hidden="true" />}
                  onClick={() => setMoveOpen(true)}
                  disabled={balance <= 0}
                >
                  Move
                </Button>
                {balance === 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 size={14} aria-hidden="true" />}
                    onClick={() => setDeleteOpen(true)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>

            <div className={styles.metricsRow}>
              <article className={styles.metricCard}>
                <span className={styles.metricLabel}>Available Balance</span>
                <strong className={`${styles.metricValue} tabular-nums`}>
                  {formatNairaFromKobo(balance)}
                </strong>
                <span className={styles.metricSub}>Available in wallet</span>
              </article>

              <article className={styles.metricCard}>
                <span className={styles.metricLabel}>Total Allocated</span>
                <strong className={`${styles.metricValue} tabular-nums`}>
                  {formatNairaFromKobo(totalAllocated)}
                </strong>
                <span className={styles.metricSub}>Cumulative salary split</span>
              </article>

              <article className={styles.metricCard}>
                <span className={styles.metricLabel}>Total Moved back</span>
                <strong className={`${styles.metricValue} tabular-nums`}>
                  {formatNairaFromKobo(totalMovedBack)}
                </strong>
                <span className={styles.metricSub}>Transferred to main salary</span>
              </article>

              <article className={styles.metricCard}>
                <span className={styles.metricLabel}>Goal Progress Target</span>
                <div className={styles.goalRow}>
                  <span className={styles.metricSub}>
                    {target > 0
                      ? `Target: ${formatNairaFromKobo(target)}`
                      : 'No target set'}
                  </span>
                  {target > 0 && (
                    <strong className="tabular-nums">{progressPct}%</strong>
                  )}
                </div>
                {target > 0 && (
                  <div className={styles.progressTrack} aria-hidden="true">
                    <div
                      className={styles.progressFill}
                      style={{ width: `${Math.min(100, progressPct)}%` }}
                    />
                  </div>
                )}
              </article>
            </div>

            <section className={styles.linkedRuleSection} aria-label="Linked Rule">
              <h2 className={styles.sectionHeading}>Linked Rule</h2>
              <div className={styles.linkedRuleCard}>
                <div>
                  <span className={styles.metricSub}>Allocation Method/Value</span>
                  <p className={`${styles.ruleValue} tabular-nums`}>
                    {formatRuleValue(linkedRule)}
                  </p>
                </div>

                <div className={styles.linkedRuleRight}>
                  {linkedRule?.updatedAt && (
                    <span className={styles.metricSub}>
                      Last Modified: {formatShortDate(linkedRule.updatedAt)}
                    </span>
                  )}
                  <Link to="/split-rules">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<RefreshCw size={13} aria-hidden="true" />}
                    >
                      Reconfigure Rule
                    </Button>
                  </Link>
                </div>
              </div>
            </section>

            <section className={styles.historySection} aria-label="Wallet Transaction History">
              <div className={styles.toolbar}>
                <h2 className={styles.sectionHeading}>Wallet Transaction History</h2>

                <div className={styles.controls}>
                  <div className={styles.searchWrap}>
                    <Search size={14} className={styles.searchIcon} aria-hidden="true" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value)
                        setPage(1)
                      }}
                      placeholder="Search"
                      aria-label="Search wallet history"
                      className={styles.searchInput}
                    />
                  </div>

                  <div className={styles.tabs} role="tablist">
                    {HISTORY_TABS.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={filter === t.key}
                        className={`${styles.tab} ${
                          filter === t.key ? styles.tabActive : ''
                        }`.trim()}
                        onClick={() => {
                          setFilter(t.key)
                          setPage(1)
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {txQuery.isLoading ? (
                <div className={styles.stateBox} role="status">
                  <Loader2 size={20} className={styles.spinner} aria-hidden="true" />
                  <p>Loading wallet history...</p>
                </div>
              ) : txItems.length === 0 ? (
                <div className={styles.stateBox}>
                  <p className={styles.emptyTitle}>No transactions yet</p>
                  <p className={styles.metricSub}>
                    Allocations and moves for this wallet will appear here.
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
                      </tr>
                    </thead>
                    <tbody>
                      {txItems.map((tx) => {
                        const amountVal = Number(tx.signedAmount ?? tx.amount ?? 0)
                        const statusKey = String(tx.status || 'pending').toLowerCase()
                        return (
                          <tr
                            key={tx.id || tx.reference}
                            className={styles.clickableRow}
                            onClick={() => setSelectedTx(tx)}
                          >
                            <td className="tabular-nums">{tx.reference || tx.id || '-'}</td>
                            <td className={styles.strongCell}>
                              {tx.destinationName || wallet.name}
                            </td>
                            <td>
                              <span className={styles.categoryPill}>
                                {tx.categoryName || wallet.category?.name || 'Savings'}
                              </span>
                            </td>
                            <td className={styles.metricSub}>
                              {formatShortDate(tx.createdAt || tx.date)}
                            </td>
                            <td>
                              <span
                                className={`${styles.statusPill} ${
                                  statusKey === 'success' || statusKey === 'completed'
                                    ? styles.statusSuccess
                                    : styles.statusPending
                                }`}
                              >
                                {statusKey}
                              </span>
                            </td>
                            <td className={`${styles.alignRight} tabular-nums`}>
                              {amountVal < 0 ? '-' : ''}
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
                <span className={styles.metricSub}>
                  Showing {txItems.length} of {totalTx} activity entries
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
          </>
        )}
      </section>

      {editOpen && (
        <CreateWalletModal wallet={wallet} onClose={() => setEditOpen(false)} />
      )}

      {moveOpen && (
        <Modal
          titleId="move-wallet-title"
          maxWidth="420px"
          onClose={() => setMoveOpen(false)}
        >
          <h2 id="move-wallet-title" className={styles.modalTitle}>
            Move funds to salary account
          </h2>
          <p className={styles.metricSub}>
            Available in <strong>{wallet.name}</strong>:{' '}
            <strong className="tabular-nums">{formatNairaFromKobo(balance)}</strong>
          </p>
          <form className={styles.modalForm} onSubmit={handleMoveSubmit} noValidate>
            <Input
              label="Amount (₦)"
              inputMode="decimal"
              placeholder="e.g 50,000"
              value={moveAmountNaira}
              onChange={(e) => {
                setMoveAmountNaira(e.target.value)
                if (moveError) setMoveError('')
              }}
              error={moveError}
            />
            <div className={styles.modalActions}>
              <Button variant="secondary" fullWidth onClick={() => setMoveOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" fullWidth isLoading={moveMutation.isPending}>
                Move Funds
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteOpen && (
        <Modal
          titleId="delete-wallet-title"
          maxWidth="420px"
          onClose={() => setDeleteOpen(false)}
        >
          <h2 id="delete-wallet-title" className={styles.modalTitle}>
            Delete {wallet.name}?
          </h2>
          <p className={styles.metricSub}>
            Deleting this empty wallet will also remove its linked split rule.
          </p>
          <div className={styles.modalActions}>
            <Button variant="secondary" fullWidth onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              fullWidth
              isLoading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              Delete Wallet
            </Button>
          </div>
        </Modal>
      )}

      {selectedTx && (
        <TransactionDetailsModal
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  )
}

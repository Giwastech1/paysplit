import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo } from '../../../utils/currency'
import { TransactionDetailsModal } from '../../transactions/components/TransactionDetailsModal'
import { beneficiariesApi } from '../api/beneficiariesApi'
import styles from '../../wallets/pages/DestinationDetail.module.css'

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
 * Beneficiary Detail screen matching Figma ("Funke Adebayo" detail view).
 */
export function BeneficiaryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [copied, setCopied] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTx, setSelectedTx] = useState(null)

  const detailQuery = useQuery({
    queryKey: ['beneficiaries', 'detail', id],
    queryFn: () => beneficiariesApi.getById(id),
    enabled: Boolean(id),
  })

  const txQuery = useQuery({
    queryKey: ['beneficiaries', 'transactions', id, page, search],
    queryFn: () =>
      beneficiariesApi.getTransactions(id, {
        page,
        limit: 10,
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
    enabled: Boolean(id),
  })

  const toggleStatusMutation = useMutation({
    mutationFn: (nextStatus) =>
      beneficiariesApi.update(id, { status: nextStatus }),
    onSuccess: (_data, nextStatus) => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
      toast.success(
        nextStatus === 'paused' ? 'Beneficiary paused.' : 'Beneficiary resumed.',
      )
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not update status.'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => beneficiariesApi.remove(id),
    onSuccess: () => {
      toast.success('Beneficiary deleted.')
      queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
      queryClient.invalidateQueries({ queryKey: ['split-rules'] })
      navigate('/beneficiaries', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not delete beneficiary.'))
      setDeleteOpen(false)
    },
  })

  const beneficiary = detailQuery.data?.beneficiary || detailQuery.data || {}
  const linkedRule =
    beneficiary.linkedRule || detailQuery.data?.linkedRule || null
  const displayName = beneficiary.accountName || beneficiary.name || 'Beneficiary'
  const totalAllocated = Number(beneficiary.totalAllocated ?? 0)
  const isPaused = String(beneficiary.status || '').toLowerCase() === 'paused'

  const txRaw = txQuery.data
  const txItems = Array.isArray(txRaw)
    ? txRaw
    : txRaw?.items || txRaw?.transactions || []
  const totalTx = Number(txRaw?.total ?? txRaw?.meta?.total ?? txItems.length)
  const totalPages = Math.max(
    1,
    Number(txRaw?.totalPages ?? txRaw?.meta?.totalPages ?? Math.ceil(totalTx / 10)),
  )

  const handleCopyAccount = async () => {
    if (!beneficiary.accountNumber) return
    await navigator.clipboard.writeText(beneficiary.accountNumber)
    setCopied(true)
    toast.success('Account number copied!')
    window.setTimeout(() => setCopied(false), 1800)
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
            <Link to="/beneficiaries" className={styles.breadcrumbLink}>
              Destinations
            </Link>
            <span aria-hidden="true">/</span>
            <span>{displayName}</span>
          </nav>
        </div>
      </div>

      <section className={styles.panelShell}>
        {detailQuery.isLoading ? (
          <div className={styles.stateBox} role="status">
            <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
            <p>Loading beneficiary details...</p>
          </div>
        ) : detailQuery.isError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.errorText}>
              {getApiErrorMessage(detailQuery.error, 'Could not load beneficiary.')}
            </p>
            <Button variant="secondary" size="sm" onClick={() => detailQuery.refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.detailHeader}>
              <Link to="/beneficiaries" className={styles.backTitle}>
                <ArrowLeft size={18} aria-hidden="true" />
                <span>{displayName}</span>
              </Link>

              <div className={styles.headerActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={
                    isPaused ? (
                      <PlayCircle size={14} aria-hidden="true" />
                    ) : (
                      <PauseCircle size={14} aria-hidden="true" />
                    )
                  }
                  isLoading={toggleStatusMutation.isPending}
                  onClick={() =>
                    toggleStatusMutation.mutate(isPaused ? 'active' : 'paused')
                  }
                >
                  {isPaused ? 'Resume' : 'Pause'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 size={14} aria-hidden="true" />}
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </Button>
              </div>
            </div>

            <div className={styles.beneficiaryLayout}>
              <aside className={styles.beneficiarySidebar}>
                <article className={styles.metricCard}>
                  <span className={styles.metricLabel}>Total Allocated</span>
                  <strong className={`${styles.metricValue} tabular-nums`}>
                    {formatNairaFromKobo(totalAllocated)}
                  </strong>
                  <span className={styles.metricSub}>Cumulative salary split</span>
                </article>

                <article className={styles.infoCard}>
                  <h2 className={styles.sectionHeading}>Linked Rule</h2>
                  <div>
                    <span className={styles.metricSub}>
                      Allocation Method &amp; Value
                    </span>
                    <p className={`${styles.ruleValue} tabular-nums`}>
                      {formatRuleValue(linkedRule)}
                    </p>
                  </div>
                  <Link to="/split-rules">
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      leftIcon={<RefreshCw size={13} aria-hidden="true" />}
                    >
                      Reconfigure Rule
                    </Button>
                  </Link>
                  {linkedRule?.updatedAt && (
                    <span className={styles.metricSub}>
                      Last Modified: {formatShortDate(linkedRule.updatedAt)}
                    </span>
                  )}
                </article>

                <article className={styles.infoCard}>
                  <div className={styles.accountRow}>
                    <div>
                      <span className={styles.metricSub}>Account Number</span>
                      <strong className={`${styles.accountNum} tabular-nums`}>
                        {beneficiary.accountNumber || '-'}
                      </strong>
                    </div>
                    {beneficiary.accountNumber && (
                      <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={handleCopyAccount}
                        aria-label="Copy account number"
                      >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>

                  <div>
                    <span className={styles.metricSub}>Account Name</span>
                    <p className={styles.infoVal}>{displayName}</p>
                  </div>

                  <div>
                    <span className={styles.metricSub}>Bank Name</span>
                    <p className={styles.infoVal}>{beneficiary.bankName || '-'}</p>
                  </div>

                  <div>
                    <span className={styles.metricSub}>Category</span>
                    <p className={styles.infoVal}>
                      {beneficiary.category?.name || beneficiary.categoryName || '-'}
                    </p>
                  </div>

                  {beneficiary.narration && (
                    <div>
                      <span className={styles.metricSub}>Narration</span>
                      <p className={styles.infoVal}>{beneficiary.narration}</p>
                    </div>
                  )}
                </article>
              </aside>

              <section className={styles.historySection} aria-label="Transfer History">
                <div className={styles.toolbar}>
                  <h2 className={styles.sectionHeading}>Transfer History</h2>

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
                      aria-label="Search transfer history"
                      className={styles.searchInput}
                    />
                  </div>
                </div>

                {txQuery.isLoading ? (
                  <div className={styles.stateBox} role="status">
                    <Loader2 size={20} className={styles.spinner} aria-hidden="true" />
                    <p>Loading transfer history...</p>
                  </div>
                ) : txItems.length === 0 ? (
                  <div className={styles.stateBox}>
                    <p className={styles.emptyTitle}>No transfers yet</p>
                    <p className={styles.metricSub}>
                      Disbursements sent to this recipient will appear here.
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
                                {tx.destinationName || displayName}
                              </td>
                              <td>
                                <span className={styles.categoryPill}>
                                  {tx.categoryName ||
                                    beneficiary.category?.name ||
                                    'Transfer'}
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
                    Showing {txItems.length} of {totalTx} entries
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
            </div>
          </>
        )}
      </section>

      {deleteOpen && (
        <Modal
          titleId="delete-ben-detail-title"
          maxWidth="420px"
          onClose={() => setDeleteOpen(false)}
        >
          <h2 id="delete-ben-detail-title" className={styles.modalTitle}>
            Delete {displayName}?
          </h2>
          <p className={styles.metricSub}>
            Removing this beneficiary will also delete its linked split rule.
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
              Delete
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

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PauseCircle,
  Pencil,
  PlayCircle,
  Search,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { setupApi } from '../../onboarding/api/setupApi'
import { beneficiariesApi } from '../api/beneficiariesApi'
import styles from '../../wallets/components/DestinationsTabs.module.css'

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
]

function maskAccountNumber(num) {
  const s = String(num || '')
  if (s.length <= 4) return s || '-'
  return `*****${s.slice(-4)}`
}

/**
 * Beneficiaries directory table with search, status filter, pause/resume, edit, and delete.
 */
export function BeneficiariesTab({ onAddBeneficiary }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [editCategoryId, setEditCategoryId] = useState('')
  const [editNarration, setEditNarration] = useState('')
  const [deleting, setDeleting] = useState(null)

  const listQuery = useQuery({
    queryKey: ['beneficiaries', 'list', page, statusFilter, search],
    queryFn: () =>
      beneficiariesApi.list({
        page,
        limit: 10,
        status: statusFilter,
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: setupApi.getCategories,
    staleTime: 1000 * 60 * 60,
  })

  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : categoriesQuery.data?.categories || []

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => beneficiariesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
      toast.success('Beneficiary updated.')
      setEditing(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not update beneficiary.'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: beneficiariesApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
      queryClient.invalidateQueries({ queryKey: ['split-rules'] })
      toast.success('Beneficiary deleted.')
      setDeleting(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not delete beneficiary.'))
    },
  })

  const raw = listQuery.data
  const items = Array.isArray(raw)
    ? raw
    : raw?.items || raw?.beneficiaries || []
  const total = Number(raw?.total ?? raw?.meta?.total ?? items.length)
  const totalPages = Math.max(
    1,
    Number(raw?.totalPages ?? raw?.meta?.totalPages ?? Math.ceil(total / 10)),
  )

  const openEditModal = (beneficiary) => {
    setEditing(beneficiary)
    setEditCategoryId(
      beneficiary.categoryId || beneficiary.category?.id || categories[0]?.id || '',
    )
    setEditNarration(beneficiary.narration || '')
  }

  return (
    <div className={styles.tabContent}>
      <section className={styles.tableSection} aria-label="All Beneficiaries">
        <div className={styles.toolbar}>
          <h2 className={styles.sectionTitle}>All Beneficiary</h2>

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
                aria-label="Search beneficiaries"
                className={styles.searchInput}
              />
            </div>

            <div className={styles.tabs} role="tablist" aria-label="Beneficiary status">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.key}
                  className={`${styles.tab} ${
                    statusFilter === tab.key ? styles.tabActive : ''
                  }`.trim()}
                  onClick={() => {
                    setStatusFilter(tab.key)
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
            <Loader2 size={22} className={styles.spinner} aria-hidden="true" />
            <p>Loading beneficiaries...</p>
          </div>
        ) : listQuery.isError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.errorText}>
              {getApiErrorMessage(listQuery.error, 'Could not load beneficiaries.')}
            </p>
            <Button variant="secondary" size="sm" onClick={() => listQuery.refetch()}>
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.stateBox}>
            <p className={styles.emptyTitle}>No beneficiaries yet</p>
            <p className={styles.emptyDesc}>
              Add a recipient bank account to route automated salary payouts.
            </p>
            <Button variant="primary" size="sm" onClick={onAddBeneficiary}>
              Add Beneficiary
            </Button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Recipient / Entity</th>
                  <th>Bank Name</th>
                  <th>Account Number</th>
                  <th>Category</th>
                  <th>Next split</th>
                  <th className={styles.alignRight}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => {
                  const isPaused = String(b.status || '').toLowerCase() === 'paused'

                  return (
                    <tr
                      key={b.id}
                      className={styles.clickableRow}
                      onClick={() => navigate(`/beneficiaries/${b.id}`)}
                    >
                      <td className={styles.strongCell}>
                        {b.accountName || b.name || '-'}
                      </td>
                      <td className={styles.mutedCell}>{b.bankName || '-'}</td>
                      <td className={`${styles.mutedCell} tabular-nums`}>
                        {maskAccountNumber(b.accountNumber || b.maskedAccountNumber)}
                      </td>
                      <td>
                        <span className={styles.categoryPill}>
                          {b.category?.name || b.categoryName || 'General'}
                        </span>
                      </td>
                      <td className={styles.mutedCell}>{b.nextSplitDate || '-'}</td>
                      <td
                        className={styles.alignRight}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.iconActionBtn}
                            title={isPaused ? 'Resume beneficiary' : 'Pause beneficiary'}
                            aria-label={isPaused ? 'Resume beneficiary' : 'Pause beneficiary'}
                            onClick={() =>
                              updateMutation.mutate({
                                id: b.id,
                                payload: { status: isPaused ? 'active' : 'paused' },
                              })
                            }
                          >
                            {isPaused ? (
                              <PlayCircle size={15} />
                            ) : (
                              <PauseCircle size={15} />
                            )}
                          </button>

                          <button
                            type="button"
                            className={styles.iconActionBtn}
                            title="Edit beneficiary"
                            aria-label="Edit beneficiary"
                            onClick={() => openEditModal(b)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className={`${styles.iconActionBtn} ${styles.iconActionDanger}`}
                            title="Delete beneficiary"
                            aria-label="Delete beneficiary"
                            onClick={() => setDeleting(b)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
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

      {editing && (
        <Modal
          titleId="edit-beneficiary-title"
          maxWidth="440px"
          onClose={() => setEditing(null)}
        >
          <h2 id="edit-beneficiary-title" className={styles.modalTitle}>
            Edit Beneficiary
          </h2>
          <form
            className={styles.modalForm}
            onSubmit={(event) => {
              event.preventDefault()
              updateMutation.mutate({
                id: editing.id,
                payload: {
                  categoryId: editCategoryId,
                  narration: editNarration.trim() || null,
                },
              })
            }}
          >
            <div className={styles.modalField}>
              <label htmlFor="edit-ben-category" className={styles.modalLabel}>
                Category
              </label>
              <div className={styles.selectWrap}>
                <select
                  id="edit-ben-category"
                  className={styles.select}
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className={styles.selectIcon} aria-hidden="true" />
              </div>
            </div>

            <Input
              label="Payment Narration (optional)"
              value={editNarration}
              maxLength={100}
              onChange={(e) => setEditNarration(e.target.value)}
            />

            <div className={styles.modalActions}>
              <Button variant="secondary" fullWidth onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" fullWidth isLoading={updateMutation.isPending}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          titleId="delete-beneficiary-title"
          maxWidth="420px"
          onClose={() => setDeleting(null)}
        >
          <div className={styles.confirmBody}>
            <h2 id="delete-beneficiary-title" className={styles.modalTitle}>
              Delete Beneficiary?
            </h2>
            <p className={styles.emptyDesc}>
              Removing <strong>{deleting.accountName || deleting.name}</strong> will
              also delete any split rule linked to them.
            </p>
            <div className={styles.modalActions}>
              <Button variant="secondary" fullWidth onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                isLoading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleting.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

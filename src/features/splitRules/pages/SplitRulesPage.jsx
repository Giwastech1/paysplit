import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ChevronRight,
  Edit2,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { setupApi } from '../../onboarding/api/setupApi'
import { splitRuleSetupSchema } from '../../onboarding/schemas/setupSchemas'
import { splitRulesApi } from '../api/splitRulesApi'
import styles from './SplitRulesPage.module.css'

const RULE_FILTERS = ['All', 'Active', 'Paused']

function asList(value, keys = []) {
  if (Array.isArray(value)) return value
  for (const key of keys) {
    if (Array.isArray(value?.[key])) return value[key]
  }
  if (Array.isArray(value?.data)) return value.data
  return []
}

function amountFromRule(rule, salaryAmount) {
  const value = Number(rule?.value ?? rule?.amount ?? 0)
  const method = String(rule?.method || rule?.allocationMethod || 'fixed').toLowerCase()
  return method === 'percentage' || method === 'percent'
    ? Math.round((salaryAmount * value) / 100)
    : value
}

function formatAmount(value) {
  return `₦${new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 }).format(
    Math.max(0, Number(value) || 0) / 100,
  )}`
}

function getRuleDestination(rule) {
  return (
    rule?.wallet?.name ||
    rule?.beneficiary?.accountName ||
    rule?.destinationName ||
    rule?.walletName ||
    rule?.beneficiaryName ||
    (rule?.destinationType === 'beneficiary' ? 'Beneficiary' : 'Wallet')
  )
}

function formatCreatedAt(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function SplitRuleModal({ rule, wallets, beneficiaries, onClose, onSaved }) {
  const [formError, setFormError] = useState('')
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(splitRuleSetupSchema),
    defaultValues: {
      name: rule?.name || '',
      priority: rule?.priority || 10,
      destinationType: rule?.destinationType || 'wallet',
      walletId: rule?.walletId || rule?.wallet?.id || wallets[0]?.id || '',
      beneficiaryId:
        rule?.beneficiaryId || rule?.beneficiary?.id || beneficiaries[0]?.id || '',
      method:
        ['percentage', 'percent'].includes(String(rule?.method).toLowerCase())
          ? 'percentage'
          : 'fixed',
      valueInput:
        rule?.value != null
          ? String(
              rule.method === 'percentage'
                ? rule.value
                : Number(rule.value) / 100,
            )
          : '',
    },
  })
  const destinationType = useWatch({ control, name: 'destinationType' })
  const method = useWatch({ control, name: 'method' })

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      rule ? splitRulesApi.update(rule.id, payload) : splitRulesApi.create(payload),
    onSuccess: () => {
      toast.success(rule ? 'Split rule updated.' : 'Split rule created.')
      onSaved()
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not save this split rule.')
      setFormError(message)
      toast.error(message)
    },
  })

  const submit = (values) => {
    setFormError('')
    const enteredValue = Number(String(values.valueInput).replace(/[^0-9.]/g, ''))
    const payload = {
      name: values.name,
      priority: Number(values.priority),
      destinationType: values.destinationType,
      method: values.method,
      value:
        values.method === 'fixed'
          ? Math.round(enteredValue * 100)
          : enteredValue,
      status: rule?.status || 'active',
      ...(values.destinationType === 'wallet'
        ? { walletId: values.walletId }
        : { beneficiaryId: values.beneficiaryId }),
    }
    saveMutation.mutate(payload)
  }

  return (
    <Modal
      titleId="split-rule-modal-title"
      maxWidth="800px"
      onClose={onClose}
      className={styles.modalCard}
    >
      <form className={styles.ruleForm} onSubmit={handleSubmit(submit)} noValidate>
        <div className={styles.modalHeading}>
          <h2 id="split-rule-modal-title">
            {rule ? 'Edit Split Rule' : 'Create Split Rule'}
          </h2>
          <p>Configure automatic distribution of incoming funds according to</p>
        </div>

        {formError && <div className={styles.formError} role="alert">{formError}</div>}

        <div className={styles.formTwoCol}>
          <Input
            label="Rule Name *"
            placeholder="e.g Payment for gbese"
            error={errors.name?.message}
            {...register('name')}
          />
          <label className={styles.field}>
            <span className={styles.label}>Priority</span>
            <select className={styles.select} {...register('priority')}>
              {Array.from({ length: 10 }, (_, index) => index + 1).map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Destination Type *</legend>
          <div className={styles.destinationOptions}>
            <button
              type="button"
              className={`${styles.destinationOption} ${destinationType === 'wallet' ? styles.destinationSelected : ''}`}
              onClick={() => setValue('destinationType', 'wallet', { shouldValidate: true })}
            >
              <Wallet size={17} aria-hidden="true" />
              <span><strong>Move to Wallet</strong><small>Internal budget, savings account</small></span>
              <span className={styles.radioMark} />
            </button>
            <button
              type="button"
              className={`${styles.destinationOption} ${destinationType === 'beneficiary' ? styles.destinationSelected : ''}`}
              onClick={() => setValue('destinationType', 'beneficiary', { shouldValidate: true })}
            >
              <span className={styles.beneficiaryIcon} aria-hidden="true">✣</span>
              <span><strong>Send to Beneficiary</strong><small>External bank payout</small></span>
              <span className={styles.radioMark} />
            </button>
          </div>
        </fieldset>

        {destinationType === 'wallet' ? (
          <label className={styles.field}>
            <span className={styles.label}>Select Wallet *</span>
            <select className={styles.select} {...register('walletId')}>
              {wallets.length === 0 && <option value="">No wallets available</option>}
              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {wallet.name} (current bal: {formatAmount(wallet.balance)})
                </option>
              ))}
            </select>
            {errors.walletId && <small className={styles.errorText}>{errors.walletId.message}</small>}
          </label>
        ) : (
          <label className={styles.field}>
            <span className={styles.label}>Select Beneficiary *</span>
            <select className={styles.select} {...register('beneficiaryId')}>
              {beneficiaries.length === 0 && <option value="">No beneficiaries available</option>}
              {beneficiaries.map((beneficiary) => (
                <option key={beneficiary.id} value={beneficiary.id}>
                  {beneficiary.accountName || beneficiary.name} — {beneficiary.bankName}
                </option>
              ))}
            </select>
            {errors.beneficiaryId && <small className={styles.errorText}>{errors.beneficiaryId.message}</small>}
          </label>
        )}

        <div className={styles.field}>
          <span className={styles.label}>Allocation Method &amp; Value *</span>
          <div className={styles.methodTabs}>
            <button
              type="button"
              className={method === 'fixed' ? styles.methodActive : ''}
              onClick={() => setValue('method', 'fixed', { shouldValidate: true })}
            >Fixed Amount (₦)</button>
            <button
              type="button"
              className={method === 'percentage' ? styles.methodActive : ''}
              onClick={() => setValue('method', 'percentage', { shouldValidate: true })}
            >Percentage (%)</button>
          </div>
          <Input
            inputMode="decimal"
            placeholder={method === 'fixed' ? 'e.g ₦30,000' : 'e.g 10'}
            error={errors.valueInput?.message}
            {...register('valueInput')}
          />
        </div>

        <Button type="submit" fullWidth isLoading={saveMutation.isPending}>
          {rule ? 'Save Changes' : 'Activate Split Rule'}
        </Button>
      </form>
    </Modal>
  )
}

export function SplitRulesPage() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [editingRule, setEditingRule] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const rulesQuery = useQuery({ queryKey: ['split-rules'], queryFn: splitRulesApi.list })
  const incomeQuery = useQuery({ queryKey: ['setup', 'income'], queryFn: setupApi.getIncome })
  const walletsQuery = useQuery({ queryKey: ['wallets'], queryFn: setupApi.getWallets })
  const beneficiariesQuery = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: setupApi.getBeneficiaries,
  })

  const rules = asList(rulesQuery.data, ['rules', 'items'])
  const income = incomeQuery.data?.income || incomeQuery.data || {}
  const salaryAmount = Number(income.monthlyAmount ?? income.monthlySalary ?? 0)
  const wallets = asList(walletsQuery.data, ['wallets', 'items'])
  const beneficiaries = asList(beneficiariesQuery.data, ['beneficiaries', 'items'])

  const activeRules = rules.filter((rule) => String(rule.status || 'active').toLowerCase() === 'active')
  const allocatedTotal = activeRules.reduce(
    (total, rule) => total + amountFromRule(rule, salaryAmount),
    0,
  )
  const remainder = Math.max(0, salaryAmount - allocatedTotal)
  const allocationRate = salaryAmount ? Math.min(100, (allocatedTotal / salaryAmount) * 100) : 0

  const visibleRules = useMemo(() => {
    const term = search.trim().toLowerCase()
    return rules.filter((rule) => {
      const status = String(rule.status || 'active').toLowerCase()
      const matchesFilter = filter === 'All' || status === filter.toLowerCase()
      const matchesSearch = !term || `${rule.name} ${getRuleDestination(rule)}`.toLowerCase().includes(term)
      return matchesFilter && matchesSearch
    })
  }, [filter, rules, search])

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => splitRulesApi.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['split-rules'] }),
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not update split rule.')),
  })
  const deleteMutation = useMutation({
    mutationFn: splitRulesApi.remove,
    onSuccess: () => {
      toast.success('Split rule deleted.')
      queryClient.invalidateQueries({ queryKey: ['split-rules'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not delete split rule.')),
  })

  const openCreateModal = () => {
    setEditingRule(null)
    setModalOpen(true)
  }
  const closeModal = () => {
    setModalOpen(false)
    setEditingRule(null)
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Split Rules</h1>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/dashboard">Dashboard</Link><span>/</span><span>Split Rules</span>
          </nav>
        </div>
        <Button size="sm" leftIcon={<Plus size={15} aria-hidden="true" />} onClick={openCreateModal}>
          Add New Rule
        </Button>
      </header>

      <section className={styles.summaryCard} aria-label="Salary allocation summary">
        <div className={styles.summaryTop}>
          <div>
            <span>Monthly Salary Baseline</span>
            <strong>{formatAmount(salaryAmount)}</strong>
          </div>
          <div className={styles.summaryTotals}>
            <div><span>Total Allocated</span><strong>{formatAmount(allocatedTotal)}</strong></div>
            <div><span>Spend Account Remainder</span><strong className={styles.remainder}>{formatAmount(remainder)}</strong></div>
          </div>
        </div>
        <div className={styles.progressLabel}>
          <span>Allocation Progress: <strong>{Math.round(allocationRate)}% of Salary</strong></span>
          <span>{formatAmount(remainder)} unallocated</span>
        </div>
        <div className={styles.allocationBar} role="img" aria-label={`${Math.round(allocationRate)} percent of salary allocated`}>
          {activeRules.map((rule, index) => {
            const width = salaryAmount ? Math.min(100, (amountFromRule(rule, salaryAmount) / salaryAmount) * 100) : 0
            return <span key={rule.id || `${rule.name}-${index}`} style={{ width: `${width}%` }} className={styles[`segment${index % 5}`]} />
          })}
          <span className={styles.remainderSegment} />
        </div>
        <div className={styles.legend}>
          {activeRules.slice(0, 5).map((rule, index) => (
            <span key={rule.id || rule.name}><i className={styles[`legend${index % 5}`]} />{getRuleDestination(rule)}</span>
          ))}
          <span><i className={styles.legendRemainder} />Spend Balance</span>
        </div>
      </section>

      <section className={styles.rulesPanel}>
        <div className={styles.tableToolbar}>
          <h2>All Salary Rules</h2>
          <div className={styles.tableActions}>
            <label className={styles.searchBox}>
              <Search size={14} aria-hidden="true" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" aria-label="Search rules" />
            </label>
            <div className={styles.filters} role="tablist" aria-label="Filter rules">
              {RULE_FILTERS.map((item) => (
                <button key={item} type="button" role="tab" aria-selected={filter === item} className={filter === item ? styles.filterActive : ''} onClick={() => setFilter(item)}>{item}</button>
              ))}
            </div>
          </div>
        </div>

        {rulesQuery.isLoading ? <p className={styles.tableMessage}>Loading split rules…</p> : (
          <div className={styles.tableScroll}>
            <table className={styles.rulesTable}>
              <thead><tr><th><input type="checkbox" aria-label="Select all rules" /></th><th>Rule Name</th><th>Destination</th><th>Method</th><th>Date Created</th><th>Allocated This Month</th><th>Action</th></tr></thead>
              <tbody>
                {visibleRules.map((rule) => {
                  const active = String(rule.status || 'active').toLowerCase() === 'active'
                  const method = String(rule.method || 'fixed').toLowerCase()
                  const value = Number(rule.value ?? rule.amount ?? 0)
                  return (
                    <tr key={rule.id || rule.name}>
                      <td><input type="checkbox" aria-label={`Select ${rule.name}`} /></td>
                      <td className={styles.ruleName}>{rule.name}</td>
                      <td>{getRuleDestination(rule)}</td>
                      <td>{method === 'percentage' || method === 'percent' ? `${value}%` : formatAmount(value)}</td>
                      <td>{formatCreatedAt(rule.createdAt || rule.created_at)}</td>
                      <td className={styles.allocatedCell}>{formatAmount(amountFromRule(rule, salaryAmount))}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <button type="button" aria-label={active ? `Pause ${rule.name}` : `Activate ${rule.name}`} onClick={() => statusMutation.mutate({ id: rule.id, status: active ? 'paused' : 'active' })}>{active ? <Pause size={14} /> : <Play size={14} />}</button>
                          <button type="button" aria-label={`Edit ${rule.name}`} onClick={() => { setEditingRule(rule); setModalOpen(true) }}><Edit2 size={14} /></button>
                          <button type="button" aria-label={`Delete ${rule.name}`} onClick={() => { if (window.confirm(`Delete “${rule.name}”?`)) deleteMutation.mutate(rule.id) }}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {visibleRules.length === 0 && <tr><td colSpan="7" className={styles.emptyState}>{rules.length ? 'No rules match your search or filter.' : 'No split rules yet. Add a rule to allocate your salary automatically.'}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className={styles.tableFooter}>Showing {visibleRules.length} of {rules.length} activity entries <ChevronRight size={14} aria-hidden="true" /></div>
      </section>

      {modalOpen && <SplitRuleModal rule={editingRule} wallets={wallets} beneficiaries={beneficiaries} onClose={closeModal} onSaved={() => { closeModal(); queryClient.invalidateQueries({ queryKey: ['split-rules'] }) }} />}
    </main>
  )
}

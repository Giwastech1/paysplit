import { useQuery } from '@tanstack/react-query'
import { Download, Loader2 } from 'lucide-react'
import { Button, Modal } from '../../../components/ui'
import { getApiErrorMessage } from '../../../lib/axios'
import { formatNairaFromKobo } from '../../../utils/currency'
import { transactionsApi } from '../api/transactionsApi'
import styles from './TransactionDetailsModal.module.css'

const STATUS_CLASS = {
  success: 'statusSuccess',
  completed: 'statusSuccess',
  pending: 'statusPending',
  processing: 'statusPending',
  failed: 'statusFailed',
  reversed: 'statusNeutral',
}

function formatReceiptTimestamp(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const datePart = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)
  return `${datePart} at ${timePart}`
}

function downloadSingleReceiptCsv(tx) {
  const rows = [
    ['Reference', 'Destination', 'Destination Type', 'Category', 'Status', 'Amount (NGN)', 'Timestamp'],
    [
      tx.reference || tx.id || '',
      tx.destinationName || tx.ruleName || tx.title || '',
      tx.destinationType || tx.type || '',
      tx.categoryName || tx.category || '',
      tx.status || '',
      String(Math.abs(tx.signedAmount ?? tx.amount ?? 0) / 100),
      tx.createdAt || tx.date || '',
    ],
  ]
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `paysplit-receipt-${tx.reference || tx.id || 'tx'}.csv`
  anchor.click()
  URL.revokeObjectURL(url)
}

/**
 * Transaction receipt modal matching Figma "Transaction Details".
 */
export function TransactionDetailsModal({
  transaction,
  onClose,
}) {
  const txId = transaction?.id || transaction?.reference

  const detailQuery = useQuery({
    queryKey: ['transactions', 'detail', txId],
    queryFn: () => transactionsApi.getById(txId),
    enabled: Boolean(txId),
  })

  const record = detailQuery.data?.transaction || detailQuery.data || transaction || {}
  const statusKey = String(record.status || 'pending').toLowerCase()
  const statusClass = styles[STATUS_CLASS[statusKey] || 'statusNeutral']
  const amountVal = Math.abs(record.signedAmount ?? record.amount ?? 0)

  const destinationLabel =
    record.destinationName ||
    record.recipientName ||
    record.ruleName ||
    record.title ||
    '-'

  const destinationType =
    record.destinationType ||
    record.type ||
    '-'

  const refCode = record.reference || record.id || '-'

  return (
    <Modal titleId="tx-details-title" maxWidth="440px" onClose={onClose}>
      <div className={styles.header}>
        <h2 id="tx-details-title" className={styles.title}>
          Transaction Details
        </h2>
      </div>

      {detailQuery.isLoading ? (
        <div className={styles.stateBox} role="status">
          <Loader2 size={22} className={styles.spinner} aria-hidden="true" />
          <p>Loading receipt...</p>
        </div>
      ) : detailQuery.isError && !transaction ? (
        <div className={styles.stateBox} role="alert">
          <p className={styles.errorText}>
            {getApiErrorMessage(detailQuery.error, 'Could not load receipt.')}
          </p>
        </div>
      ) : (
        <>
          <div className={styles.amountHero}>
            <span className={styles.amountCaption}>
              {String(destinationType).toLowerCase() === 'salary'
                ? 'Total Credited Amount'
                : 'Total Disbursed Amount'}
            </span>
            <strong className={`${styles.amountValue} tabular-nums`}>
              {formatNairaFromKobo(amountVal)}
            </strong>
            <span className={`${styles.statusBadge} ${statusClass}`}>
              {statusKey}
            </span>
          </div>

          <dl className={styles.metaCard}>
            <div className={styles.metaRow}>
              <dt>Recipient / Destination</dt>
              <dd>{destinationLabel}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Destination Type</dt>
              <dd className={styles.capitalize}>{destinationType}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Timestamp</dt>
              <dd>{formatReceiptTimestamp(record.createdAt || record.date)}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Settlement Reference</dt>
              <dd className="tabular-nums">Ref: {refCode}</dd>
            </div>
            {record.narration && (
              <div className={styles.metaRow}>
                <dt>Narration</dt>
                <dd>{record.narration}</dd>
              </div>
            )}
          </dl>

          <div className={styles.footer}>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download size={14} aria-hidden="true" />}
              onClick={() => downloadSingleReceiptCsv(record)}
            >
              Export
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}

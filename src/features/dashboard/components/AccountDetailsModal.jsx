import { Check, Copy, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Modal } from '../../../components/ui'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './AccountDetailsModal.module.css'

/**
 * Salary account details modal matching Figma's Account Number / Bank Name card.
 */
export function AccountDetailsModal({
  user,
  salaryAccount,
  onClose,
}) {
  const [copied, setCopied] = useState(false)

  const primaryAccount =
    salaryAccount?.accounts?.[0] ||
    salaryAccount?.fundingAccounts?.[0] ||
    salaryAccount

  const accountNumber = primaryAccount?.accountNumber || null
  const accountName =
    primaryAccount?.accountName ||
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
    'PaySplit User'
  const bankName = primaryAccount?.bankName || 'PaySplit Salary Account'
  const status = String(salaryAccount?.status || 'not_issued').toLowerCase()
  const balance = salaryAccount?.balance ?? 0

  const handleCopy = async () => {
    if (!accountNumber) return
    try {
      await navigator.clipboard.writeText(accountNumber)
      setCopied(true)
      toast.success('Account number copied!')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy account number.')
    }
  }

  return (
    <Modal titleId="account-details-title" maxWidth="420px" onClose={onClose}>
      <div className={styles.header}>
        <h2 id="account-details-title" className={styles.title}>
          {accountName}
        </h2>
        <span className={styles.statusBadge}>{status.replace(/_/g, ' ')}</span>
      </div>

      {accountNumber ? (
        <div className={styles.detailsList}>
          <div className={styles.detailItem}>
            <span className={styles.label}>Account Number</span>
            <div className={styles.numberRow}>
              <strong className={`${styles.accountNumber} tabular-nums`}>
                {accountNumber}
              </strong>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopy}
                aria-label="Copy account number"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.label}>Account Name</span>
            <p className={styles.value}>{accountName}</p>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.label}>Bank Name</span>
            <p className={styles.value}>{bankName}</p>
          </div>

          <div className={styles.detailItem}>
            <span className={styles.label}>Available Salary Balance</span>
            <p className={`${styles.value} tabular-nums`}>
              {formatNairaFromKobo(balance)}
            </p>
          </div>
        </div>
      ) : (
        <div className={styles.notIssuedBox}>
          <ShieldAlert size={20} className={styles.warnIcon} aria-hidden="true" />
          <p className={styles.notIssuedText}>
            {status === 'pending'
              ? 'Your dedicated salary account is currently being provisioned. Check back shortly.'
              : 'Your dedicated salary account number will be issued once KYC verification is approved.'}
          </p>
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="secondary" fullWidth onClick={onClose}>
          Close
        </Button>
        <Link to={accountNumber ? '/settings' : '/onboarding/kyc'}>
          <Button variant="primary" fullWidth>
            {accountNumber ? 'View Profile' : 'Complete KYC'}
          </Button>
        </Link>
      </div>
    </Modal>
  )
}

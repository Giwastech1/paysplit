import { ChevronRight, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './WalletsSummaryCard.module.css'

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

/**
 * Dashboard "Wallets" list card with empty state CTA matching Figma.
 */
export function WalletsSummaryCard({ wallets = [], onCreateWallet }) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Wallets</h2>
        <Link to="/wallets" className={styles.moreLink} aria-label="View all wallets">
          <ChevronRight size={15} />
        </Link>
      </div>

      {wallets.length === 0 ? (
        <div className={styles.emptyBox}>
          <p className={styles.emptyTitle}>No wallet yet</p>
          <p className={styles.emptyDesc}>
            You have no wallet to display yet. Create a wallet!
          </p>
          <Button variant="primary" size="sm" onClick={onCreateWallet}>
            Create Wallet
          </Button>
        </div>
      ) : (
        <div className={styles.list}>
          {wallets.slice(0, 4).map((wallet) => {
            const colorKey = String(wallet.accentColor || 'blue').toLowerCase()
            const tint = ACCENT_TINTS[colorKey] || ACCENT_TINTS.blue

            return (
              <Link
                key={wallet.id}
                to="/wallets"
                className={styles.walletRow}
                style={{ backgroundColor: tint.bg }}
              >
                <div className={styles.walletLeft}>
                  <span
                    className={styles.walletIcon}
                    style={{ backgroundColor: tint.iconBg }}
                    aria-hidden="true"
                  >
                    <Wallet size={15} />
                  </span>
                  <div>
                    <p className={styles.walletName}>{wallet.name}</p>
                    <p className={styles.walletCategory}>
                      {wallet.category?.name || wallet.categoryName || 'Savings'}
                    </p>
                  </div>
                </div>
                <strong className={`${styles.walletBalance} tabular-nums`}>
                  {formatNairaFromKobo(wallet.balance ?? 0)}
                </strong>
              </Link>
            )
          })}
        </div>
      )}
    </article>
  )
}

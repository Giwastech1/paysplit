import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { BeneficiariesTab } from '../../beneficiaries/components/BeneficiariesTab'
import { AddBeneficiaryModal } from '../../beneficiaries/components/AddBeneficiaryModal'
import { CreateWalletModal } from '../components/CreateWalletModal'
import { WalletsTab } from '../components/WalletsTab'
import styles from './DestinationsPage.module.css'

/**
 * Destinations page hosting Wallets and Beneficiaries tabs matching Figma.
 */
export function DestinationsPage({ defaultTab = 'wallets' }) {
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [walletModalOpen, setWalletModalOpen] = useState(false)
  const [beneficiaryModalOpen, setBeneficiaryModalOpen] = useState(false)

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
            <span>Destinations</span>
          </nav>
        </div>
      </div>

      <section className={styles.panelShell}>
        <div className={styles.topBar}>
          <div className={styles.tabs} role="tablist" aria-label="Destination type">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wallets'}
              className={`${styles.tab} ${
                activeTab === 'wallets' ? styles.tabActive : ''
              }`.trim()}
              onClick={() => setActiveTab('wallets')}
            >
              Wallets
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'beneficiaries'}
              className={`${styles.tab} ${
                activeTab === 'beneficiaries' ? styles.tabActive : ''
              }`.trim()}
              onClick={() => setActiveTab('beneficiaries')}
            >
              Beneficiary
            </button>
          </div>

          {activeTab === 'wallets' ? (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} aria-hidden="true" />}
              onClick={() => setWalletModalOpen(true)}
            >
              Create Wallet
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} aria-hidden="true" />}
              onClick={() => setBeneficiaryModalOpen(true)}
            >
              Add Beneficiary
            </Button>
          )}
        </div>

        {activeTab === 'wallets' ? (
          <WalletsTab onCreateWallet={() => setWalletModalOpen(true)} />
        ) : (
          <BeneficiariesTab
            onAddBeneficiary={() => setBeneficiaryModalOpen(true)}
          />
        )}
      </section>

      {walletModalOpen && (
        <CreateWalletModal onClose={() => setWalletModalOpen(false)} />
      )}
      {beneficiaryModalOpen && (
        <AddBeneficiaryModal onClose={() => setBeneficiaryModalOpen(false)} />
      )}
    </div>
  )
}

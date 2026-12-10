import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Banknote, Check, SlidersHorizontal, Users, Wallet } from 'lucide-react'
import { Modal } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { setupApi } from '../api/setupApi'
import { BeneficiarySetupStep } from './BeneficiarySetupStep'
import { IncomeSetupStep } from './IncomeSetupStep'
import { SplitRuleSetupStep } from './SplitRuleSetupStep'
import { WalletSetupStep } from './WalletSetupStep'
import styles from './SetupChecklistModal.module.css'

const CHECKLIST_STEPS = [
  { id: 1, title: 'Income', caption: 'Salary Info', Icon: Banknote },
  { id: 2, title: 'Wallets', caption: 'Savings Vault', Icon: Wallet },
  { id: 3, title: 'Recipients', caption: 'Beneficiary', Icon: Users },
  { id: 4, title: 'Rules', caption: 'Split Strategy', Icon: SlidersHorizontal },
]

/**
 * 4-step Setup Checklist modal matching Figma "Configure your Salary Partitions".
 */
export function SetupChecklistModal({ initialStep = 1, onClose }) {
  const queryClient = useQueryClient()
  const { refreshMe } = useAuth()
  const [step, setStep] = useState(initialStep)

  const incomeQuery = useQuery({
    queryKey: ['setup', 'income'],
    queryFn: setupApi.getIncome,
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: setupApi.getCategories,
    staleTime: 1000 * 60 * 60,
  })

  const accentColorsQuery = useQuery({
    queryKey: ['wallets', 'accent-colors'],
    queryFn: setupApi.getWalletAccentColors,
    staleTime: 1000 * 60 * 60,
  })

  const banksQuery = useQuery({
    queryKey: ['banks'],
    queryFn: setupApi.getBanks,
    staleTime: 1000 * 60 * 60 * 24,
  })

  const walletsQuery = useQuery({
    queryKey: ['wallets'],
    queryFn: setupApi.getWallets,
  })

  const beneficiariesQuery = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: setupApi.getBeneficiaries,
  })

  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : categoriesQuery.data?.categories || []
  const accentColors = Array.isArray(accentColorsQuery.data)
    ? accentColorsQuery.data
    : accentColorsQuery.data?.colors || []
  const banks = Array.isArray(banksQuery.data)
    ? banksQuery.data
    : banksQuery.data?.banks || []
  const wallets = Array.isArray(walletsQuery.data)
    ? walletsQuery.data
    : walletsQuery.data?.wallets || []
  const beneficiaries = Array.isArray(beneficiariesQuery.data)
    ? beneficiariesQuery.data
    : beneficiariesQuery.data?.beneficiaries || []

  const handleCompleteAll = () => {
    queryClient.invalidateQueries({ queryKey: ['setup', 'progress'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    refreshMe()
    onClose()
  }

  return (
    <Modal titleId="setup-checklist-title" maxWidth="600px" onClose={onClose}>
      <div className={styles.header}>
        <h2 id="setup-checklist-title" className={styles.title}>
          Configure your Salary Partitions
        </h2>
        <p className={styles.subtitle}>
          Complete 4 steps to activate automated payroll distribution.
        </p>
      </div>

      <ol className={styles.stepper} aria-label="Setup checklist steps">
        {CHECKLIST_STEPS.map(({ id, title, caption, Icon }) => {
          const isDone = step > id
          const isActive = step === id
          return (
            <li
              key={id}
              className={`${styles.stepItem} ${
                isDone ? styles.stepItemDone : ''
              }`.trim()}
            >
              <span
                className={[
                  styles.stepIcon,
                  isDone ? styles.stepIconDone : '',
                  isActive ? styles.stepIconActive : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {isDone ? (
                  <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  <Icon size={15} aria-hidden="true" />
                )}
              </span>
              <span className={styles.stepTitle}>{title}</span>
              <span className={styles.stepCaption}>{caption}</span>
            </li>
          )
        })}
      </ol>

      {step === 1 && (
        <IncomeSetupStep
          initialIncome={incomeQuery.data}
          onSkip={() => setStep(2)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['setup', 'income'] })
            queryClient.invalidateQueries({ queryKey: ['setup', 'progress'] })
            setStep(2)
          }}
        />
      )}

      {step === 2 && (
        <WalletSetupStep
          categories={categories}
          accentColors={accentColors}
          onBack={() => setStep(1)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['wallets'] })
            queryClient.invalidateQueries({ queryKey: ['setup', 'progress'] })
            setStep(3)
          }}
        />
      )}

      {step === 3 && (
        <BeneficiarySetupStep
          banks={banks}
          categories={categories}
          onBack={() => setStep(2)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['beneficiaries'] })
            queryClient.invalidateQueries({ queryKey: ['setup', 'progress'] })
            setStep(4)
          }}
        />
      )}

      {step === 4 && (
        <SplitRuleSetupStep
          wallets={wallets}
          beneficiaries={beneficiaries}
          onBack={() => setStep(3)}
          onComplete={handleCompleteAll}
        />
      )}
    </Modal>
  )
}

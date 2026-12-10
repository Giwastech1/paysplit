import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Modal } from '../../../components/ui'
import styles from './OnboardingBanner.module.css'

/**
 * Onboarding banner + "Complete your account setup" progress modal matching Figma.
 */
export function OnboardingBanner({
  kycApproved = false,
  progressData = null,
  onOpenSetupChecklist,
}) {
  const navigate = useNavigate()
  const [checklistOverviewOpen, setChecklistOverviewOpen] = useState(false)

  const percent = Number(progressData?.progress?.percent ?? (kycApproved ? 50 : 34))
  const checklist = progressData?.setupChecklist || {}
  const allSetupDone = Boolean(
    kycApproved && (percent >= 100 || checklist.allCompleted),
  )

  if (allSetupDone) {
    return null
  }

  const radius = 22
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference

  return (
    <>
      <section className={styles.banner} aria-label="Complete onboarding">
        <div className={styles.left}>
          <span className={styles.iconWrap} aria-hidden="true">
            <ShieldAlert size={18} />
          </span>
          <div className={styles.copy}>
            <h2 className={styles.title}>Complete Onboarding</h2>
            <p className={styles.subtitle}>
              {kycApproved
                ? 'Configure your income, wallets, beneficiaries, and split rules to automate payroll.'
                : 'Verify your account to unlock splitting and get a dedicated account number.'}
            </p>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setChecklistOverviewOpen(true)}
          >
            {percent}% Setup
          </Button>
          <Button
            variant="primary"
            size="sm"
            rightIcon={<ArrowRight size={14} aria-hidden="true" />}
            onClick={() =>
              kycApproved
                ? onOpenSetupChecklist()
                : navigate('/onboarding/kyc')
            }
          >
            Complete Onboarding
          </Button>
        </div>
      </section>

      {checklistOverviewOpen && (
        <Modal
          titleId="account-setup-progress-title"
          maxWidth="440px"
          onClose={() => setChecklistOverviewOpen(false)}
        >
          <div className={styles.modalHeader}>
            <div>
              <h2 id="account-setup-progress-title" className={styles.modalTitle}>
                Complete your account setup
              </h2>
              <p className={styles.modalSubtitle}>
                Verify your account to upgrade to a higher tier and unlock salary
                splitting.
              </p>
            </div>

            <div className={styles.ringWrap} aria-label={`${percent}% complete`}>
              <svg width="56" height="56" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="#EAECF0"
                  strokeWidth="5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="#33A7F5"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 28 28)"
                />
              </svg>
              <span className={`${styles.ringText} tabular-nums`}>
                {percent}%
              </span>
            </div>
          </div>

          <div className={styles.checklist}>
            <div className={styles.checkRow}>
              <div>
                <p className={styles.checkTitle}>Signup Account</p>
                <p className={styles.checkDesc}>Create your PaySplit account</p>
              </div>
              <span className={styles.donePill}>
                <CheckCircle2 size={12} aria-hidden="true" /> Done
              </span>
            </div>

            <div className={styles.checkRow}>
              <div>
                <p className={styles.checkTitle}>Complete KYC</p>
                <p className={styles.checkDesc}>
                  Verify using a government-issued ID
                </p>
              </div>
              {kycApproved ? (
                <span className={styles.donePill}>
                  <CheckCircle2 size={12} aria-hidden="true" /> Done
                </span>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    setChecklistOverviewOpen(false)
                    navigate('/onboarding/kyc')
                  }}
                >
                  Start
                </Button>
              )}
            </div>

            <div className={styles.checkRow}>
              <div>
                <p className={styles.checkTitle}>Setup Checklist</p>
                <p className={styles.checkDesc}>
                  Add salary income and split your first rules
                </p>
              </div>
              {percent >= 100 ? (
                <span className={styles.donePill}>
                  <CheckCircle2 size={12} aria-hidden="true" /> Done
                </span>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    setChecklistOverviewOpen(false)
                    onOpenSetupChecklist()
                  }}
                >
                  Start
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}

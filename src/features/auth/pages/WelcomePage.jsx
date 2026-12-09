import { Check, Star } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Modal } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import styles from './WelcomePage.module.css'

/**
 * Post-signup onboarding modal matching Figma "Welcome to PaySplit, <Name>".
 */
export function WelcomePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const firstName =
    user?.firstName || location.state?.firstName || 'there'

  return (
    <Modal
      titleId="welcome-modal-title"
      showCloseButton={false}
      maxWidth="560px"
    >
      <div className={styles.container}>
        <div className={styles.heroBadgeWrap} aria-hidden="true">
          <div className={styles.rays} />
          <div className={styles.checkCircle}>
            <Check size={34} strokeWidth={3} />
          </div>
        </div>

        <div className={styles.heading}>
          <h2 id="welcome-modal-title" className={styles.title}>
            Welcome to PaySplit, {firstName}
          </h2>
          <p className={styles.subtitle}>
            Your account and security credentials are confirmed. Let&apos;s
            personalise your profile and set up your salary partitions in under
            3 minutes.
          </p>
        </div>

        <div className={styles.stepsGrid}>
          <div className={styles.stepCard}>
            <span className={styles.stepPill}>
              <Star size={11} fill="currentColor" aria-hidden="true" />
              Step 1
            </span>
            <h3 className={styles.stepTitle}>
              Profile &amp; Identity Verification
            </h3>
            <p className={styles.stepDesc}>Biometric liveness</p>
          </div>

          <div className={styles.stepCard}>
            <span className={styles.stepPill}>
              <Star size={11} fill="currentColor" aria-hidden="true" />
              Step 2
            </span>
            <h3 className={styles.stepTitle}>Setup Checklist</h3>
            <p className={styles.stepDesc}>Income, vaults &amp; rules</p>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate('/dashboard', { replace: true })}
          >
            Go to Dashboard
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={() => navigate('/onboarding/kyc', { replace: true })}
          >
            Continue to KYC
          </Button>
        </div>
      </div>
    </Modal>
  )
}

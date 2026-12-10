import { Button, Modal, SuccessBadge } from '../../../components/ui'
import styles from './KycSteps.module.css'

/**
 * Approval confirmation modal matching Figma "Identity Approved".
 */
export function IdentityApprovedModal({ message, onContinue }) {
  return (
    <Modal
      titleId="identity-approved-title"
      showCloseButton={false}
      maxWidth="440px"
    >
      <div className={styles.approvedWrap}>
        <SuccessBadge />
        <div className={styles.approvedCopy}>
          <h2 id="identity-approved-title" className={styles.approvedTitle}>
            Identity Approved
          </h2>
          <p className={styles.approvedSubtitle}>
            {message ||
              'Your identity and liveness check have been authenticated by the provider.'}
          </p>
        </div>

        <Button fullWidth onClick={onContinue}>
          Continue to Setup Checklist
        </Button>
      </div>
    </Modal>
  )
}

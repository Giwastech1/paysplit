import { Check, UserCheck } from 'lucide-react'
import styles from './KycStepper.module.css'

const STEPS = [
  { id: 1, label: 'Profile Basics' },
  { id: 2, label: 'Identity Verification' },
  { id: 3, label: 'Biometrics Liveness' },
]

/**
 * Left gradient KYC progress panel matching Figma Frame 2147224305.
 */
export function KycStepper({ currentStep, completedSteps = {} }) {
  return (
    <aside className={styles.panel} aria-label="KYC progress">
      <div className={styles.illustration} aria-hidden="true">
        <div className={styles.badgeCard}>
          <UserCheck size={28} strokeWidth={1.75} />
        </div>
      </div>

      <ol className={styles.stepList}>
        {STEPS.map((step) => {
          const isCompleted =
            Boolean(completedSteps[step.id]) || currentStep > step.id
          const isActive = currentStep === step.id && !isCompleted

          return (
            <li
              key={step.id}
              className={styles.stepItem}
              aria-current={isActive ? 'step' : undefined}
            >
              <span
                className={[
                  styles.stepIcon,
                  isCompleted ? styles.stepIconDone : '',
                  isActive ? styles.stepIconActive : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <Check size={12} strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span
                className={[
                  styles.stepLabel,
                  isCompleted ? styles.stepLabelDone : '',
                  isActive ? styles.stepLabelActive : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>

      <p className={styles.note}>
        We&apos;ll use this number for verification and messages about your
        account.
      </p>
    </aside>
  )
}

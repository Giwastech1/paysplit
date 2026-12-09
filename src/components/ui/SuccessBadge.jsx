import { Check } from 'lucide-react'
import styles from './SuccessBadge.module.css'

/**
 * Radial blue checkmark badge with starburst halo used on Welcome and Identity Approved modals.
 */
export function SuccessBadge() {
  return (
    <div className={styles.heroBadgeWrap} aria-hidden="true">
      <div className={styles.rays} />
      <div className={styles.checkCircle}>
        <Check size={34} strokeWidth={3} />
      </div>
    </div>
  )
}

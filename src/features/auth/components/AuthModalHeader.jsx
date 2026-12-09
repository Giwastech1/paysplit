import { BrandMark } from '../../../components/ui'
import styles from './AuthModal.module.css'

/**
 * Shared centered header used across PaySplit authentication modals.
 */
export function AuthModalHeader({ titleId, title, subtitle, icon = null }) {
  return (
    <div className={styles.header}>
      {icon || <BrandMark variant="modal" />}
      <div className={styles.headingGroup}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </div>
  )
}

import { CircleSlash2 } from 'lucide-react'
import styles from './BrandMark.module.css'

/**
 * PaySplit brand mark using Lucide's CircleSlash2 icon for navbar and modals.
 */
export function BrandMark({
  variant = 'modal',
  showWordmark = false,
  className = '',
}) {
  const isNavbar = variant === 'navbar'

  return (
    <span className={`${styles.wrapper} ${className}`.trim()}>
      <CircleSlash2
        aria-hidden="true"
        className={`${styles.icon} ${
          isNavbar ? styles.iconNavbar : styles.iconModal
        }`}
      />
      {showWordmark && <span className={styles.wordmark}>Paysplit</span>}
    </span>
  )
}

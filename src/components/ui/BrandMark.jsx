import styles from './BrandMark.module.css'

/**
 * PaySplit geometric brand mark used in the navbar and auth modals.
 */
export function BrandMark({
  variant = 'modal',
  showWordmark = false,
  className = '',
}) {
  const isNavbar = variant === 'navbar'

  return (
    <span className={`${styles.wrapper} ${className}`.trim()}>
      <span
        className={`${styles.badge} ${
          isNavbar ? styles.badgeNavbar : styles.badgeModal
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={styles.icon}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M15.5 4.5L8.5 19.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="8.2" cy="8.2" r="2.1" fill="currentColor" />
          <circle cx="15.8" cy="15.8" r="2.1" fill="currentColor" />
        </svg>
      </span>
      {showWordmark && <span className={styles.wordmark}>Paysplit</span>}
    </span>
  )
}

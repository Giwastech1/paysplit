import { Loader2 } from 'lucide-react'
import styles from './Button.module.css'

/**
 * Reusable action button supporting primary, secondary, and ghost variants.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  isLoading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  ...props
}) {
  const classes = [
    styles.button,
    styles[variant] || styles.primary,
    styles[size] || styles.md,
    fullWidth ? styles.fullWidth : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? (
        <Loader2 className={styles.spinner} size={18} aria-hidden="true" />
      ) : (
        leftIcon && <span className={styles.iconSlot}>{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className={styles.iconSlot}>{rightIcon}</span>
      )}
    </button>
  )
}

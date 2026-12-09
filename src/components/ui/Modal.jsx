import { useEffect } from 'react'
import { X } from 'lucide-react'
import styles from './Modal.module.css'

/**
 * Centered dialog card aligned with the 540px Figma modal shell.
 */
export function Modal({
  children,
  onClose,
  titleId,
  closeLabel = 'Close modal',
  showCloseButton = true,
  maxWidth,
  className = '',
}) {
  useEffect(() => {
    if (!onClose) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className={styles.overlay}
      onClick={(event) => {
        if (onClose && event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={maxWidth ? { maxWidth } : undefined}
        className={`${styles.card} ${className}`.trim()}
      >
        {showCloseButton && onClose && (
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
        {children}
      </div>
    </div>
  )
}

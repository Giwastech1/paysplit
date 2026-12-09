import { forwardRef, useId } from 'react'
import styles from './Input.module.css'

/**
 * Accessible form text input with label, hint, error, and right-slot support.
 */
export const Input = forwardRef(function Input(
  {
    id,
    label,
    hint,
    error,
    rightElement = null,
    className = '',
    containerClassName = '',
    ...props
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id || generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') ||
    undefined

  return (
    <div className={`${styles.field} ${containerClassName}`.trim()}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div className={styles.controlWrapper}>
        <input
          ref={ref}
          id={inputId}
          className={[
            styles.input,
            rightElement ? styles.hasRightElement : '',
            error ? styles.inputError : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {rightElement && (
          <div className={styles.rightSlot}>{rightElement}</div>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
})

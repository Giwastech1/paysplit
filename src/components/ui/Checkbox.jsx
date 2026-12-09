import { forwardRef, useId } from 'react'
import styles from './Checkbox.module.css'

/**
 * Accessible checkbox control with inline label.
 */
export const Checkbox = forwardRef(function Checkbox(
  { id, label, className = '', ...props },
  ref,
) {
  const generatedId = useId()
  const checkboxId = id || generatedId

  return (
    <label htmlFor={checkboxId} className={`${styles.wrapper} ${className}`.trim()}>
      <input
        ref={ref}
        id={checkboxId}
        type="checkbox"
        className={styles.input}
        {...props}
      />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
})

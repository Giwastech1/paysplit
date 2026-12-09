import { Check, Circle } from 'lucide-react'
import styles from './PasswordRequirements.module.css'

const RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'One number', test: (v) => /\d/.test(v) },
  { label: 'One special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

/**
 * Compact live checklist showing backend password complexity requirements.
 */
export function PasswordRequirements({ password = '' }) {
  return (
    <ul className={styles.list} aria-label="Password requirements">
      {RULES.map((rule) => {
        const met = rule.test(password)
        return (
          <li
            key={rule.label}
            className={`${styles.item} ${met ? styles.itemMet : ''}`.trim()}
          >
            {met ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Circle size={11} aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        )
      })}
    </ul>
  )
}

import { useRef } from 'react'
import styles from './OtpInput.module.css'

/**
 * 6-digit verification code input with auto-advance, backspace, arrow keys, and paste.
 */
export function OtpInput({
  length = 6,
  value = '',
  onChange,
  error = '',
  disabled = false,
  autoFocus = false,
}) {
  const inputsRef = useRef([])
  const digits = Array.from({ length }, (_, index) => value[index] || '')

  const focusIndex = (index) => {
    const target = inputsRef.current[index]
    if (target) {
      target.focus()
      target.select()
    }
  }

  const updateAt = (index, char) => {
    const nextDigits = [...digits]
    nextDigits[index] = char
    onChange(nextDigits.join(''))
  }

  const handleChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, '')
    if (!raw) {
      updateAt(index, '')
      return
    }

    // Handle multi-character input (e.g. mobile autofill) into remaining slots
    const chars = raw.slice(0, length - index).split('')
    const nextDigits = [...digits]
    chars.forEach((char, offset) => {
      nextDigits[index + offset] = char
    })
    onChange(nextDigits.join(''))

    const nextIndex = Math.min(index + chars.length, length - 1)
    focusIndex(nextIndex)
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        event.preventDefault()
        updateAt(index, '')
      } else if (index > 0) {
        event.preventDefault()
        updateAt(index - 1, '')
        focusIndex(index - 1)
      }
      return
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusIndex(index - 1)
      return
    }

    if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault()
      focusIndex(index + 1)
    }
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, length)
    if (!pasted) return

    onChange(pasted)
    const focusTarget = Math.min(pasted.length, length - 1)
    focusIndex(focusTarget)
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.grid}
        role="group"
        aria-label={`${length}-digit verification code`}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={length}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            value={digit}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? 'true' : undefined}
            className={`${styles.box} tabular-nums ${
              error ? styles.boxError : ''
            }`.trim()}
          />
        ))}
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

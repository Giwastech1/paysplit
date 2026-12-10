/**
 * Converts a user-entered Naira amount (number or formatted string) to integer kobo.
 */
export function nairaToKobo(nairaValue) {
  const cleaned = String(nairaValue ?? '').replace(/[^0-9.]/g, '')
  const parsed = Number.parseFloat(cleaned)
  if (!Number.isFinite(parsed) || parsed < 0) return 0
  return Math.round(parsed * 100)
}

/**
 * Converts an integer kobo amount from the backend to Naira.
 */
export function koboToNaira(koboValue) {
  const parsed = Number(koboValue)
  if (!Number.isFinite(parsed)) return 0
  return parsed / 100
}

/**
 * Formats an integer kobo value as Nigerian Naira (e.g. ₦850,000).
 */
export function formatNairaFromKobo(koboValue, { showDecimals = false } = {}) {
  const naira = koboToNaira(koboValue)
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(naira)
}

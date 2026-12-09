const PENDING_SIGNUP_KEY = 'paysplit_pending_signup'
const SETUP_TOKEN_KEY = 'paysplit_setup_token'
const RESET_EMAIL_KEY = 'paysplit_reset_email'

export function savePendingSignup(data) {
  sessionStorage.setItem(PENDING_SIGNUP_KEY, JSON.stringify(data))
}

export function getPendingSignup() {
  try {
    const raw = sessionStorage.getItem(PENDING_SIGNUP_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveSetupToken(token) {
  if (!token) return
  sessionStorage.setItem(SETUP_TOKEN_KEY, token)
}

export function getSetupToken() {
  return sessionStorage.getItem(SETUP_TOKEN_KEY)
}

export function clearSignupFlowStorage() {
  sessionStorage.removeItem(PENDING_SIGNUP_KEY)
  sessionStorage.removeItem(SETUP_TOKEN_KEY)
}

export function saveResetEmail(email) {
  if (!email) return
  sessionStorage.setItem(RESET_EMAIL_KEY, email)
}

export function getResetEmail() {
  return sessionStorage.getItem(RESET_EMAIL_KEY)
}

export function clearResetEmail() {
  sessionStorage.removeItem(RESET_EMAIL_KEY)
}

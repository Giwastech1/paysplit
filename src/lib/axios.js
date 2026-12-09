import axios from 'axios'

const TOKEN_STORAGE_KEY = 'paysplit_access_token'
const DEFAULT_API_BASE_URL =
  'https://paysplit-be-dev-14573850302.europe-west1.run.app'

const baseURL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

/**
 * Reads the persisted JWT access token from sessionStorage or localStorage.
 */
export function getAccessToken() {
  return (
    sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
    localStorage.getItem(TOKEN_STORAGE_KEY)
  )
}

/**
 * Stores the JWT access token in localStorage (rememberMe) or sessionStorage.
 */
export function setAccessToken(token, rememberMe = false) {
  clearAccessToken()
  if (!token) return
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(TOKEN_STORAGE_KEY, token)
}

/**
 * Clears any stored JWT access token from browser storage.
 */
export function clearAccessToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
}

/**
 * Central Axios instance for communicating with the PaySplit backend API.
 */
export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/**
 * Extracts a readable error message from an Axios/API error response.
 */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (Array.isArray(data?.message) && data.message.length > 0) {
    return data.message[0]
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }
  return fallback
}

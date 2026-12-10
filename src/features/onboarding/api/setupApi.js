import { apiClient } from '../../../lib/axios'

/**
 * API functions powering the 4-step Setup Checklist ("Configure your Salary Partitions").
 */
export const setupApi = {
  async getProgress() {
    const { data } = await apiClient.get('/api/v1/setup/progress')
    return data
  },

  async getIncome() {
    const { data } = await apiClient.get('/api/v1/setup/income')
    return data
  },

  async upsertIncome(payload) {
    const { data } = await apiClient.put('/api/v1/setup/income', payload)
    return data
  },

  async getCategories() {
    const { data } = await apiClient.get('/api/v1/categories')
    return data
  },

  async getWalletAccentColors() {
    const { data } = await apiClient.get('/api/v1/wallets/accent-colors')
    return data
  },

  async getWallets() {
    const { data } = await apiClient.get('/api/v1/wallets')
    return data
  },

  async createWallet(payload) {
    const { data } = await apiClient.post('/api/v1/wallets', payload)
    return data
  },

  async getBanks() {
    const { data } = await apiClient.get('/api/v1/banks')
    return data
  },

  async resolveAccount(payload) {
    const { data } = await apiClient.post(
      '/api/v1/beneficiaries/resolve',
      payload,
    )
    return data
  },

  async getBeneficiaries() {
    const { data } = await apiClient.get('/api/v1/beneficiaries')
    return data
  },

  async createBeneficiary(payload) {
    const { data } = await apiClient.post('/api/v1/beneficiaries', payload)
    return data
  },

  async createSplitRule(payload) {
    const { data } = await apiClient.post('/api/v1/split-rules', payload)
    return data
  },
}

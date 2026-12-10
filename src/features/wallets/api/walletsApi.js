import { apiClient } from '../../../lib/axios'

/**
 * Wallets API client mapped to /api/v1/wallets/*.
 */
export const walletsApi = {
  async list() {
    const { data } = await apiClient.get('/api/v1/wallets')
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post('/api/v1/wallets', payload)
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/api/v1/wallets/${id}`)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(`/api/v1/wallets/${id}`, payload)
    return data
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/api/v1/wallets/${id}`)
    return data
  },

  async getActivity(params = {}) {
    const { data } = await apiClient.get('/api/v1/wallets/activity', {
      params,
    })
    return data
  },

  async getTransactions(id, params = {}) {
    const { data } = await apiClient.get(`/api/v1/wallets/${id}/transactions`, {
      params,
    })
    return data
  },

  async moveFunds(id, amountKobo) {
    const { data } = await apiClient.post(`/api/v1/wallets/${id}/move`, {
      amount: amountKobo,
    })
    return data
  },
}

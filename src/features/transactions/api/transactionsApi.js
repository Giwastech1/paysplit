import { apiClient } from '../../../lib/axios'

/**
 * Transactions & Receipts API client mapped to /api/v1/transactions/*.
 */
export const transactionsApi = {
  async list(params = {}) {
    const { data } = await apiClient.get('/api/v1/transactions', { params })
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/api/v1/transactions/${id}`)
    return data
  },

  async exportCsv(params = {}) {
    const response = await apiClient.get('/api/v1/transactions/export', {
      params,
      responseType: 'blob',
    })
    return response.data
  },
}

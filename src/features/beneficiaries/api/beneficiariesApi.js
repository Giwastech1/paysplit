import { apiClient } from '../../../lib/axios'

/**
 * Beneficiaries API client mapped to /api/v1/beneficiaries/*.
 */
export const beneficiariesApi = {
  async list(params = {}) {
    const { data } = await apiClient.get('/api/v1/beneficiaries', { params })
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post('/api/v1/beneficiaries', payload)
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/api/v1/beneficiaries/${id}`)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(
      `/api/v1/beneficiaries/${id}`,
      payload,
    )
    return data
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/api/v1/beneficiaries/${id}`)
    return data
  },

  async getTransactions(id, params = {}) {
    const { data } = await apiClient.get(
      `/api/v1/beneficiaries/${id}/transactions`,
      { params },
    )
    return data
  },
}

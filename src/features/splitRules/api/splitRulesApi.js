import { apiClient } from '../../../lib/axios'

/** API operations for salary split rules. */
export const splitRulesApi = {
  async list() {
    const { data } = await apiClient.get('/api/v1/split-rules')
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post('/api/v1/split-rules', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.patch(`/api/v1/split-rules/${id}`, payload)
    return data
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/api/v1/split-rules/${id}`)
    return data
  },
}

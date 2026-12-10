import { apiClient } from '../../../lib/axios'

/**
 * Dashboard API client mapped to /api/v1/dashboard/* and supporting summary endpoints.
 */
export const dashboardApi = {
  async getSummary() {
    const { data } = await apiClient.get('/api/v1/dashboard/summary')
    return data
  },

  async getCashFlow(params = {}) {
    const { data } = await apiClient.get('/api/v1/dashboard/cash-flow', {
      params,
    })
    return data
  },

  async getSalaryAccount() {
    const { data } = await apiClient.get('/api/v1/salary-account')
    return data
  },

  async getRecentTransactions(params = {}) {
    const { data } = await apiClient.get('/api/v1/transactions', {
      params: {
        page: 1,
        limit: 5,
        ...params,
      },
    })
    return data
  },

  async exportTransactionsCsv(params = {}) {
    const response = await apiClient.get('/api/v1/transactions/export', {
      params,
      responseType: 'blob',
    })
    return response.data
  },

  async getLatestNotifications() {
    const { data } = await apiClient.get('/api/v1/notifications', {
      params: { page: 1, limit: 3 },
    })
    return data
  },

  async runSplitNow() {
    const { data } = await apiClient.post('/api/v1/split-runs')
    return data
  },
}

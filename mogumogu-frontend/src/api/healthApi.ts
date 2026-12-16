import api from '@/api/axios'

export const healthApi = {
  /** 健康檢查 */
  checkHealth() {
    const config = {
      timeout: 3000,
      skipGlobalError: true,
    }

    return api.get<{ status: string }>('/actuator/health', config)
  },
}

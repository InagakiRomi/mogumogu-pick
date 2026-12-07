import api from '@/api/axios'

export const healthApi = {
  /** 健康檢查 */
  checkHealth() {
    return api.get('/actuator/health', {
      timeout: 3000,
    })
  },
}

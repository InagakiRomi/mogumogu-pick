import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

// 不需要 JWT 驗證的 API
const publicApis = ['/auth/login', '/auth/register', '/actuator/health']

// 請求攔截器
api.interceptors.request.use((config) => {
  const authStore = useAuthStore()

  // 公開 API 不附帶 JWT
  if (publicApis.includes(config.url ?? '')) {
    config.headers.delete('Authorization')
    return config
  }

  // 加入 Access Token
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`
  }

  return config
})

// 全域錯誤通知
let errorHandler: (message: string) => void = () => {}

export function setErrorHandler(handler: (message: string) => void) {
  errorHandler = handler
}

// 錯誤回應
api.interceptors.response.use(
  // 介於2xx範圍內的狀態碼
  function (response) {
    return response
  },

  // 超出2xx範圍的狀態碼
  function (error) {
    // 由頁面自行處理錯誤（例如提供重新讀取按鈕）
    if (error.config?.skipGlobalError === true) {
      return Promise.reject(error)
    }

    if (error.code === 'ERR_NETWORK') {
      errorHandler('無法連線至伺服器')
    } else if (error.code === 'ECONNABORTED') {
      errorHandler('伺服器回應逾時')
    } else if (error.response?.status >= 500) {
      errorHandler('伺服器發生異常，請稍後再試')
    }

    return Promise.reject(error)
  },
)

export default api

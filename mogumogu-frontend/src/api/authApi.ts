import api from '@/api/axios'
import type { RegisterRequest, LoginRequest, LoginResponse } from '@/types/authType'

export const authApi = {
  /** 使用者註冊 */
  async register(data: RegisterRequest) {
    await api.post('/auth/register', data)
  },

  /** 使用者登入 */
  async login(data: LoginRequest) {
    const response = await api.post<LoginResponse>('/auth/login', data)

    return response.data
  },
}

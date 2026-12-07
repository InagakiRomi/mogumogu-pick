/** 使用者角色 */
export type UserRole = 'SYSTEM_ADMIN' | 'GROUP_ADMIN' | 'USER'

/** 註冊請求 */
export interface RegisterRequest {
  role: UserRole
  username: string
  email: string
  password: string
}

/** 登入請求 */
export interface LoginRequest {
  email: string
  password: string
}

/** 登入回應 */
export interface LoginResponse {
  token: string
  userId: number
  groupId: number
  role: UserRole
}

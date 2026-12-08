import type { UserRole } from './authType'

/** 群組資料 */
export interface GroupResponse {
  groupId: number
  groupName: string
  createdAt: string | null
  updatedAt: string | null
}

/** 群組成員資料 */
export interface GroupMemberResponse {
  userId: number
  displayOrderId: number
  role: UserRole
  username: string
  email: string
  createdAt: string | null
}

/** 修改群組名稱請求 */
export interface UpdateGroupNameRequest {
  groupName: string
}

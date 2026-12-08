import api from '@/api/axios'
import type { GroupResponse, GroupMemberResponse } from '@/types/groupType'
import type { PageResponse } from '@/types/paginationType'

export const groupApi = {
  /** 依群組ID取得群組資料 */
  async getGroupById(groupId: number) {
    const response = await api.get<GroupResponse>(`/groups/${groupId}`)

    return response.data
  },

  /** 取得群組成員清單 */
  async getGroupMembers(groupId: number, page = 0, size = 20) {
    const response = await api.get<PageResponse<GroupMemberResponse>>(
      `/groups/${groupId}/members`,
      {
        params: {
          page,
          size,
        },
      },
    )

    return response.data
  },

  /** 使用者自行建立群組 */
  async createMyGroup(groupName: string) {
    const response = await api.post<GroupResponse>('/groups/me', groupName, {
      headers: {
        'Content-Type': 'text/plain',
      },
    })

    return response.data
  },

  /** 新增群組成員（管理員） */
  async addGroupMember(groupId: number, email: string) {
    const response = await api.post<GroupMemberResponse>(`/groups/${groupId}/members`, null, {
      params: {
        email,
      },
    })

    return response.data
  },

  /** 修改群組（管理員） */
  async updateGroup(groupId: number, groupName: string) {
    const response = await api.patch<GroupResponse>(`/groups/${groupId}`, groupName, {
      headers: {
        'Content-Type': 'text/plain',
      },
    })

    return response.data
  },

  /** 移轉群組管理權（管理員） */
  async transferGroupAdmin(groupAdminUserId: number, transferUserId: number) {
    await api.post<void>(`/groups/${groupAdminUserId}/transfer-admin/${transferUserId}`)
  },

  /** 退出群組或移除群組成員 */
  async leaveGroup(userId: number) {
    await api.post<void>(`/groups/leave/${userId}`)
  },
}

import type { UserRole } from '@/types/authType'

/** 使用者角色名稱 */
export function getRoleName(role: UserRole): string {
  switch (role) {
    case 'SYSTEM_ADMIN':
      return '系統管理員'
    case 'GROUP_ADMIN':
      return '群組管理員'
    case 'USER':
      return '一般使用者'
    default:
      return '未知角色'
  }
}

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import { Icon } from '@iconify/vue'
import Tag from 'primevue/tag'
import type { MenuItem } from 'primevue/menuitem'

import AppTableList from '@/components/common/AppTableList.vue'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
import AppInput from '@/components/common/AppInput.vue'
import AppList from '@/components/common/AppList.vue'
import AppIconMenu from '@/components/common/AppIconMenu.vue'
import MessageDialog from '@/components/common/MessageDialog.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'
import { groupApi } from '@/api/groupApi'
import { useAuthStore } from '@/stores/authStore'
import { formatDateTime } from '@/utils/dateUtils'
import { adminAvatarColor, getRandomAvatarColor } from '@/utils/avatarUtils'
import { getRoleName } from '@/utils/roleUtils'

import type { GroupResponse, GroupMemberResponse } from '@/types/groupType'

// 變數與狀態
const authStore = useAuthStore()
const router = useRouter()

// 錯誤視窗
const { errorVisible, errorMessage, showError } = useErrorDialog()

/** 群組資料 */
const group = ref<GroupResponse | null>(null)

/** 群組資料載入狀態 */
const groupLoading = ref(true)

/** 群組會員清單 */
const members = ref<GroupMemberResponse[]>([])

/** 群組資訊區的成員人數載入狀態 */
const memberCountLoaded = ref(false)

/** 群組頭像最多顯示 10 位成員 */
const MAX_PREVIEW_AVATARS = 10

/** 載入狀態 */
const loading = ref(false)

/** 是否為群組管理員 */
const isGroupAdmin = computed(() => authStore.accessRole === 'GROUP_ADMIN')

/** 分頁狀態：與後端 Pageable 一樣從第 0 頁開始 */
const page = ref(0)
const totalRecords = ref(0)
let latestRequestId = 0

/** 群組管理員固定顯示在第一個，其餘成員使用隨機米色 */
const visibleAvatars = computed(() => {
  const count = Math.min(totalRecords.value, MAX_PREVIEW_AVATARS)

  if (count === 0) return []

  // 先加入群組管理員
  const avatars: { backgroundColor: string; color: string }[] = [adminAvatarColor]

  // 加入其餘成員
  for (let i = 1; i < count; i++) {
    avatars.push(getRandomAvatarColor())
  }

  return avatars
})

// 修改群組名稱表單
const MAX_GROUP_NAME_LENGTH = 32
const renameVisible = ref(false)
const renameLoading = ref(false)
const newGroupName = ref('')
const renameError = ref('')
const successVisible = ref(false)

function openRenameDialog() {
  if (!isGroupAdmin.value || !group.value || groupLoading.value || renameLoading.value) return
  newGroupName.value = group.value.groupName
  renameError.value = ''
  renameVisible.value = true
}

async function handleRenameGroup() {
  if (!isGroupAdmin.value || renameLoading.value) return
  const groupId = authStore.accessGroupId
  const groupName = newGroupName.value.trim()
  renameError.value = ''

  if (!groupName) {
    renameError.value = '請輸入群組名稱'
    return
  }
  if (groupName.length > MAX_GROUP_NAME_LENGTH) {
    renameError.value = `群組名稱最多 ${MAX_GROUP_NAME_LENGTH} 個字`
    return
  }
  if (groupId == null || !group.value) {
    renameError.value = '無法取得群組資料'
    return
  }

  const currentRoute = router.currentRoute.value
  renameLoading.value = true
  try {
    const response = await groupApi.updateGroup(groupId, groupName)
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return

    // API 回傳更新後的群組資料，直接更新畫面
    group.value = response
    renameVisible.value = false
    successVisible.value = true
  } catch (error) {
    if (router.currentRoute.value !== currentRoute || authStore.accessGroupId !== groupId) return
    if (isGlobalError(error)) return
    if (isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          renameError.value = '群組名稱格式不正確'
          return
        case 403:
          renameError.value = '沒有權限修改群組'
          return
        case 404:
          renameError.value = '找不到群組'
          return
      }
    }

    renameError.value = '修改群組名稱失敗，請稍後再試'
  } finally {
    renameLoading.value = false
  }
}

/** 群組選單選項 */
const groupMenuItems = computed<MenuItem[]>(() => [
  ...(isGroupAdmin.value
    ? [
        {
          label: '修改群組名稱',
          icon: 'pi pi-pencil',
          disabled: groupLoading.value || !group.value || renameLoading.value,
          command: openRenameDialog,
        },
        { separator: true },
        { label: '新增群組成員', icon: 'pi pi-user-plus' },
        { label: '移除群組成員', icon: 'pi pi-user-minus' },
        { label: '移轉群組管理權', icon: 'pi pi-shield' },
      ]
    : []),
  { label: '退出群組', icon: 'pi pi-sign-out' },
])

/** 群組會員表格欄位 */
const memberColumns = [
  { field: 'id', header: '編號', nowrap: true },
  { field: 'userId', header: '使用者 ID', nowrap: true },
  { field: 'username', header: '使用者名稱' },
  { field: 'email', header: '電子郵件' },
  { field: 'role', header: '使用者角色' },
  { field: 'createdAt', header: '建立時間', nowrap: true },
] as const

/** 將群組會員資料轉換成共用表格格式 */
const memberItems = computed(() =>
  members.value.map((member) => ({
    id: member.displayOrderId,
    userId: member.userId,
    username: member.username,
    avatarColor: member.role === 'GROUP_ADMIN' ? adminAvatarColor : getRandomAvatarColor(),
    email: member.email,
    role: getRoleName(member.role),
    createdAt: formatDateTime(member.createdAt),
  })),
)

/** 取得群組資料 */
async function loadGroup() {
  const groupId = authStore.accessGroupId

  if (groupId == null) {
    groupLoading.value = false
    return
  }

  const currentRoute = router.currentRoute.value
  groupLoading.value = true

  try {
    const response = await groupApi.getGroupById(groupId)

    // 離開目前頁面後不更新資料
    if (router.currentRoute.value !== currentRoute) return

    group.value = response
  } catch (error) {
    if (router.currentRoute.value !== currentRoute) return
    if (isGlobalError(error)) return

    if (isAxiosError(error) && error.response?.status === 404) {
      showError('找不到群組')
      return
    }

    showError('取得群組資料失敗，請稍後再試')
  } finally {
    groupLoading.value = false
  }
}

/** 取得群組會員清單 */
async function loadGroupMembers(targetPage = page.value) {
  const groupId = authStore.accessGroupId

  if (groupId == null) {
    showError('無法取得群組資料')
    return
  }

  const currentRoute = router.currentRoute.value
  const requestId = ++latestRequestId
  loading.value = true

  try {
    // 呼叫群組會員清單 API
    const response = await groupApi.getGroupMembers(groupId, targetPage)

    // 避免較早的請求覆蓋新的結果
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 取得群組會員清單與分頁狀態
    members.value = response.data
    page.value = response.page
    totalRecords.value = response.total
    memberCountLoaded.value = true
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 已由Axios全域處理的錯誤
    if (isGlobalError(error)) return

    showError('取得群組會員清單失敗，請稍後再試')
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

/** 切換頁碼 */
async function handlePageChange(nextPage: number) {
  if (nextPage === page.value || loading.value) return
  await loadGroupMembers(nextPage)
}

/** 頁面初始化 */
onMounted(async () => {
  await Promise.all([loadGroup(), loadGroupMembers()])
})
</script>

<template>
  <main class="app-list-page">
    <!-- 群組資訊 -->
    <header class="group-header" :aria-busy="groupLoading">
      <div class="group-info">
        <span class="group-label">我的群組</span>
        <h1 class="group-name">
          {{ groupLoading ? '載入中…' : (group?.groupName ?? '無法取得群組名稱') }}
        </h1>

        <div class="group-meta">
          <div v-if="visibleAvatars.length" class="group-member-avatars" aria-hidden="true">
            <span
              v-for="(avatarColor, index) in visibleAvatars"
              :key="index"
              class="group-member-avatar"
              :style="avatarColor"
            >
              <Icon icon="lucide:user-round" />
            </span>
            <span v-if="totalRecords > MAX_PREVIEW_AVATARS" class="group-member-avatar avatar-more">
              <Icon icon="lucide:ellipsis" />
            </span>
          </div>
          <span class="group-member-count">
            {{
              memberCountLoaded
                ? `${totalRecords} 位成員`
                : loading
                  ? '載入成員中…'
                  : '無法取得成員人數'
            }}
          </span>
        </div>
      </div>

      <!-- 群組設定選單 -->
      <AppIconMenu :items="groupMenuItems" />
    </header>

    <!-- 共用清單標題、資料狀態與分頁 -->
    <AppList
      title="群組會員一覽"
      :item-count="memberItems.length"
      :loading="loading"
      count-unit="位會員"
      empty-message="目前尚無群組會員"
      :page="page"
      :total-records="totalRecords"
      @page-change="handlePageChange"
    >
      <AppTableList :items="memberItems" :columns="memberColumns" min-width="760px">
        <!-- 會員頭像與名稱 -->
        <template #cell-username="{ item }">
          <div class="member-info">
            <div class="member-avatar" :style="item.avatarColor">
              <Icon icon="lucide:user-round" class="member-avatar-icon" aria-hidden="true" />
            </div>
            <span class="member-name">{{ item.username }}</span>
          </div>
        </template>

        <!-- 會員角色 -->
        <template #cell-role="{ item }">
          <Tag :value="item.role" class="member-role" />
        </template>
      </AppTableList>
    </AppList>

    <!-- 修改群組名稱 -->
    <AppFormDialog
      v-model:visible="renameVisible"
      title="修改群組名稱"
      submit-label="儲存"
      :loading="renameLoading"
      :error-message="renameError"
      @submit="handleRenameGroup"
    >
      <AppInput
        id="group-name"
        v-model="newGroupName"
        label="群組名稱"
        placeholder="請輸入群組名稱"
        :maxlength="MAX_GROUP_NAME_LENGTH"
        :disabled="renameLoading"
        @update:model-value="renameError = ''"
      />
      <div class="group-name-count">{{ newGroupName.length }} / {{ MAX_GROUP_NAME_LENGTH }}</div>
    </AppFormDialog>

    <MessageDialog v-model:visible="successVisible" type="success" message="群組名稱已修改成功" />

    <!-- 錯誤視窗 -->
    <MessageDialog
      v-model:visible="errorVisible"
      type="error"
      title="發生錯誤"
      :message="errorMessage"
    />
  </main>
</template>

<style scoped>
/* 群組名稱字數提示 */
.group-name-count {
  text-align: right;
  color: var(--brown-color);
  font-size: var(--font-size-body);
}

/* 群組資訊 */
.group-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 12px;
  background-color: var(--light-beige-color);
}

.group-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  min-width: 0;
}

.group-label {
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.group-name {
  margin: 0;
  color: var(--deep-brown-color);
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.group-meta,
.group-member-avatars {
  display: flex;
  align-items: center;
}

.group-meta {
  gap: 0.625rem;
  margin-top: 0.125rem;
  flex-wrap: wrap;
}

.group-member-avatars {
  flex-shrink: 0;
  flex-wrap: nowrap;
  padding-left: 0;
}

.group-member-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: 2px solid var(--light-beige-color);
  border-radius: 50%;
  background-color: var(--deep-beige-color);
  color: var(--brown-color);
}

/* 頭像稍微重疊，後面的頭像蓋在前面 */
.group-member-avatar + .group-member-avatar {
  margin-left: -7px;
}

/* 超過 10 位時顯示省略圖示 */
.avatar-more {
  background-color: var(--deep-beige-color);
  color: var(--brown-color);
}

.group-member-avatar svg {
  width: 15px;
  height: 15px;
}

.group-member-count {
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

@media (max-width: 480px) {
  .group-header {
    padding: 1rem;
    gap: 0.75rem;
  }

  .group-name {
    font-size: var(--font-size-heading);
  }

  .group-member-avatars {
    max-width: 100%;
    flex-wrap: wrap;
    row-gap: 4px;
  }

  .group-member-avatar {
    width: 26px;
    height: 26px;
  }

  .group-member-avatar + .group-member-avatar {
    margin-left: -8px;
  }
}

/* 會員頭像與名稱 */
.member-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.member-avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--deep-beige-color);
  color: var(--brown-color);
}

.member-avatar-icon {
  width: 22px;
  height: 22px;
}

.member-name {
  color: var(--deep-brown-color);
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
}

/* 會員角色 */
.member-role {
  padding: 6px 12px;
  background-color: var(--deep-beige-color);
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  white-space: nowrap;
}
</style>

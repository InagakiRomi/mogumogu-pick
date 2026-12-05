<script setup lang="ts">
import { computed } from 'vue'

import Dialog from 'primevue/dialog'
import Button from 'primevue/button'

type MessageType = 'success' | 'error' | 'warning' | 'info'

interface Props {
  type?: MessageType
  title?: string
  message: string
  buttonLabel?: string
}

// 接收Props並設定預設值
const { type = 'info', title, message, buttonLabel = '確定' } = defineProps<Props>()

// 控制對話框顯示狀態
const visible = defineModel<boolean>('visible', { required: true })

// 不同訊息類型的預設標題
const titles: Record<MessageType, string> = {
  success: '操作成功',
  error: '系統錯誤',
  warning: '注意事項',
  info: '系統通知',
}

// 優先使用自訂標題，否則使用預設標題
const dialogTitle = computed(() => title ?? titles[type])
</script>

<template>
  <Dialog v-model:visible="visible" :header="dialogTitle" modal>
    <p>{{ message }}</p>

    <template #footer>
      <Button :label="buttonLabel" @click="visible = false" />
    </template>
  </Dialog>
</template>

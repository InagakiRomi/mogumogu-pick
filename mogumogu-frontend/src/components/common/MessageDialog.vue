<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import Dialog from 'primevue/dialog'
import AppButton from './AppButton.vue'

type MessageType = 'success' | 'error' | 'warning' | 'info'

interface Props {
  type?: MessageType
  title?: string
  message: string
  buttonLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  buttonLabel: '確定',
})

// 保留原本的 v-model:visible 呼叫方式
const visible = defineModel<boolean>('visible', { required: true })

const titles: Record<MessageType, string> = {
  success: '操作成功',
  error: '系統錯誤',
  warning: '注意事項',
  info: '系統通知',
}

const dialogTitle = computed(() => props.title ?? titles[props.type])
const buttonVariant = computed(() => {
  if (props.type === 'success') return 'green'
  if (props.type === 'error') return 'pink'
  if (props.type === 'info') return 'purple'
  return 'brown'
})

// 依訊息類型使用對應的 Iconify 圖示
const icons: Record<MessageType, string> = {
  success: 'lucide:check',
  error: 'lucide:triangle-alert',
  warning: 'lucide:triangle-alert',
  info: 'lucide:info',
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :showHeader="false"
    :draggable="false"
    :aria-label="dialogTitle"
    :style="{ width: 'min(380px, calc(100vw - 32px))' }"
    :pt="{
      root: {
        style: 'border: none; background: transparent; box-shadow: none; overflow: visible;',
      },
      content: {
        style: 'padding: 0; background: transparent; overflow: visible;',
      },
    }"
  >
    <div class="message-dialog" :class="`message-dialog--${props.type}`">
      <button
        type="button"
        class="message-dialog__close"
        aria-label="關閉視窗"
        @click="visible = false"
      >
        <Icon icon="lucide:x" width="26" height="26" />
      </button>

      <div class="message-dialog__icon" aria-hidden="true">
        <Icon :icon="icons[props.type]" width="32" height="32" />
      </div>

      <h2 class="message-dialog__title">{{ dialogTitle }}</h2>
      <p class="message-dialog__message">{{ props.message }}</p>

      <AppButton
        type="button"
        class="message-dialog__action"
        :variant="buttonVariant"
        :label="props.buttonLabel"
        @click="visible = false"
      />
    </div>
  </Dialog>
</template>

<style scoped>
.message-dialog {
  /* 預設使用咖啡色，依訊息類型覆寫 */
  --dialog-accent: var(--brown-color);
  --dialog-accent-hover: var(--deep-brown-color);

  position: relative;
  box-sizing: border-box;
  width: 100%;
  padding: 34px 28px 28px;
  border-radius: 20px;
  background-color: var(--light-beige-color);
  box-shadow: 0 12px 36px rgb(58 37 25 / 16%);
  text-align: center;
}

.message-dialog--error {
  /* 錯誤訊息統一使用現有粉紅色 */
  --dialog-accent: var(--deep-pink-color);
  --dialog-accent-hover: var(--deep-pink-hover-color);
}

.message-dialog--success {
  --dialog-accent: var(--deep-green-color);
  --dialog-accent-hover: var(--deep-green-hover-color);
}

.message-dialog--info {
  --dialog-accent: var(--deep-purple-color);
  --dialog-accent-hover: var(--deep-purple-hover-color);
}

.message-dialog__close {
  position: absolute;
  top: 12px;
  right: 16px;
  padding: 0 5px;
  border: none;
  background: transparent;
  color: var(--dialog-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.message-dialog__close:hover {
  color: var(--dialog-accent-hover);
}

.message-dialog__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background-color: var(--deep-beige-color);
  color: var(--dialog-accent);
}

.message-dialog--error .message-dialog__icon {
  background-color: var(--light-pink-color);
}

.message-dialog--success .message-dialog__icon {
  background-color: var(--light-green-color);
}

.message-dialog--info .message-dialog__icon {
  background-color: var(--light-purple-color);
}

.message-dialog__title {
  margin: 0 0 12px;
  color: var(--dialog-accent);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

.message-dialog__message {
  margin: 0;
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.7;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.message-dialog__action {
  width: 100%;
  min-height: 44px;
  margin-top: 26px;
}

.message-dialog__action:focus-visible,
.message-dialog__close:focus-visible {
  outline: 2px solid var(--dialog-accent);
  outline-offset: 3px;
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import Dialog from 'primevue/dialog'
import AppButton from './AppButton.vue'

// form版型供AppFormDialog共用；頁面請使用AppFormDialog處理表單。
type DialogType = 'content' | 'form' | 'confirm' | 'success' | 'error' | 'warning' | 'info'
type ButtonVariant = 'brown' | 'green' | 'pink' | 'purple'

const props = withDefaults(
  defineProps<{
    type?: DialogType
    title?: string
    message?: string
    submitLabel?: string
    cancelLabel?: string
    loading?: boolean
    submitDisabled?: boolean
    errorMessage?: string
    closable?: boolean
  }>(),
  {
    type: 'info',
    message: '',
    submitLabel: '確定',
    loading: false,
    submitDisabled: false,
    errorMessage: '',
    closable: true,
  },
)

const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ submit: [] }>()

const titles: Record<DialogType, string> = {
  content: '詳細資料',
  form: '表單',
  confirm: '確認操作',
  success: '操作成功',
  error: '系統錯誤',
  warning: '注意事項',
  info: '系統通知',
}

const icons: Record<DialogType, string> = {
  content: '',
  form: '',
  confirm: 'lucide:circle-help',
  success: 'lucide:check',
  error: 'lucide:triangle-alert',
  warning: 'lucide:triangle-alert',
  info: 'lucide:info',
}

const variants: Record<DialogType, ButtonVariant> = {
  content: 'brown',
  form: 'brown',
  confirm: 'brown',
  success: 'green',
  error: 'pink',
  warning: 'brown',
  info: 'purple',
}

const isContent = computed(() => props.type === 'content')
const isForm = computed(() => props.type === 'form')
const isAction = computed(() => isForm.value || props.type === 'confirm')
const dialogTitle = computed(() => props.title ?? titles[props.type])
const cancelText = computed(() => props.cancelLabel ?? (isAction.value ? '取消' : ''))
const canClose = computed(() => props.closable && !props.loading)

function closeDialog() {
  if (canClose.value) visible.value = false
}

/** 單按鈕通知自動關閉；表單、確認與雙按鈕交由頁面處理 */
function handleSubmit() {
  if (props.loading || props.submitDisabled) return

  if (!isAction.value && !cancelText.value) visible.value = false
  emit('submit')
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :block-scroll="isContent"
    :show-header="false"
    :closable="false"
    :draggable="false"
    :close-on-escape="canClose"
    :dismissable-mask="false"
    :aria-label="dialogTitle"
    :style="{
      width: isContent ? 'min(560px, calc(100vw - 32px))' : isAction ? 'min(440px, calc(100vw - 32px))' : 'min(380px, calc(100vw - 32px))',
    }"
    :pt="{
      root: {
        style: 'border: none; background: transparent; box-shadow: none; overflow: visible;',
      },
      content: { style: 'padding: 0; background: transparent; overflow: visible;' },
    }"
  >
    <form
      class="app-dialog"
      :class="`app-dialog--${props.type}`"
      :aria-busy="loading"
      @submit.prevent="handleSubmit"
    >
      <div v-if="icons[props.type]" class="dialog-icon" aria-hidden="true">
        <Icon :icon="icons[props.type]" width="32" height="32" />
      </div>

      <h2 class="dialog-title">{{ dialogTitle }}</h2>
      <p v-if="message" class="dialog-message">{{ message }}</p>

      <div v-if="$slots.default" class="dialog-fields">
        <slot />
      </div>

      <p v-if="errorMessage" class="dialog-error" role="alert">{{ errorMessage }}</p>

      <div class="dialog-actions" :class="{ 'dialog-actions--double': cancelText }">
        <AppButton
          v-if="cancelText"
          type="button"
          variant="beige"
          :label="cancelText"
          :disabled="!canClose"
          @click="closeDialog"
        />
        <AppButton
          type="submit"
          :variant="variants[props.type]"
          :label="submitLabel"
          :loading="loading"
          :disabled="loading || submitDisabled"
        />
      </div>
    </form>
  </Dialog>
</template>

<style scoped>
.app-dialog {
  --dialog-accent: var(--brown-color);
  --dialog-icon-background: var(--deep-beige-color);

  position: relative;
  box-sizing: border-box;
  width: 100%;
  /* 內容超出視窗高度時，可在彈跳視窗內上下捲動 */
  max-height: 90vh;
  max-height: 90dvh;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  padding: 34px 28px 28px;
  border-radius: 20px;
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
  box-shadow: 0 12px 36px color-mix(in srgb, var(--deep-brown-color) 16%, transparent);
  text-align: center;
}

.app-dialog--form {
  padding-top: 30px;
  text-align: left;
}

/* 詳細資料版型：只捲動內容，標題與關閉按鈕保留在視窗內 */
.app-dialog--content {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-align: left;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.app-dialog--content .dialog-fields {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

.app-dialog--content .dialog-title,
.app-dialog--content .dialog-message,
.app-dialog--content .dialog-error,
.app-dialog--content .dialog-actions {
  flex-shrink: 0;
  font-weight: var(--font-weight-semibold);
}

.app-dialog--content .dialog-actions :deep(.p-button),
.app-dialog--content .dialog-actions :deep(.p-button-label) {
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.app-dialog--error {
  --dialog-accent: var(--deep-pink-color);
  --dialog-icon-background: var(--light-pink-color);
}

.app-dialog--success {
  --dialog-accent: var(--deep-green-color);
  --dialog-icon-background: var(--light-green-color);
}

.app-dialog--info {
  --dialog-accent: var(--deep-purple-color);
  --dialog-icon-background: var(--light-purple-color);
}

.dialog-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background-color: var(--dialog-icon-background);
  color: var(--dialog-accent);
}

.dialog-title {
  margin: 0 24px 12px;
  text-align: center;
  color: var(--dialog-accent);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

.app-dialog--form .dialog-title {
  margin-bottom: 24px;
}

.dialog-message {
  margin: 0;
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.7;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.dialog-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.dialog-message + .dialog-fields {
  margin-top: 16px;
}

.dialog-error {
  margin: 12px 0 0;
  color: var(--deep-pink-hover-color);
  font-size: var(--font-size-body);
  overflow-wrap: anywhere;
}

.dialog-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 26px;
}

.dialog-actions--double {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

@media (max-width: 480px) {
  .app-dialog {
    padding: 28px 20px 20px;
  }
}
</style>

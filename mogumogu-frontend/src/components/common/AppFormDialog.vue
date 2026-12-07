<script setup lang="ts">
import Dialog from 'primevue/dialog'
import AppButton from './AppButton.vue'

withDefaults(
  defineProps<{
    title: string
    submitLabel?: string
    cancelLabel?: string
    loading?: boolean
    submitDisabled?: boolean
    errorMessage?: string
  }>(),
  {
    submitLabel: '確定',
    cancelLabel: '取消',
    loading: false,
    submitDisabled: false,
    errorMessage: '',
  },
)

const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :show-header="false"
    :draggable="false"
    :close-on-escape="!loading"
    :dismissable-mask="false"
    :aria-label="title"
    :style="{ width: 'min(440px, calc(100vw - 32px))' }"
    :pt="{
      root: {
        style: 'border: none; background: transparent; box-shadow: none; overflow: visible;',
      },
      content: { style: 'padding: 0; background: transparent; overflow: visible;' },
    }"
  >
    <form
      class="app-form-dialog"
      :aria-busy="loading"
      @submit.prevent="!loading && !submitDisabled && emit('submit')"
    >
      <button
        type="button"
        class="form-close"
        aria-label="關閉視窗"
        :disabled="loading"
        @click="visible = false"
      >
        &times;
      </button>
      <h2 class="form-title">{{ title }}</h2>
      <div class="form-fields">
        <slot />
      </div>
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <div class="form-actions">
        <AppButton
          type="button"
          variant="beige"
          :label="cancelLabel"
          :disabled="loading"
          @click="visible = false"
        />
        <AppButton
          type="submit"
          variant="brown"
          :label="submitLabel"
          :loading="loading"
          :disabled="loading || submitDisabled"
        />
      </div>
    </form>
  </Dialog>
</template>

<style scoped>
.app-form-dialog {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  padding: 30px 28px 28px;
  border-radius: 20px;
  background: var(--light-beige-color);
  color: var(--deep-brown-color);
  box-shadow: 0 12px 36px rgb(58 37 25 / 16%);
}
.form-close {
  position: absolute;
  top: 12px;
  right: 16px;
  padding: 0 5px;
  border: none;
  background: transparent;
  color: var(--brown-color);
  font-size: 26px;
  line-height: 1.2;
  cursor: pointer;
}
.form-close:disabled {
  opacity: 0.5;
  cursor: default;
}
.form-title {
  margin: 0 24px 24px;
  text-align: center;
  color: var(--brown-color);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}
.form-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.form-error {
  margin: 12px 0 0;
  color: var(--deep-pink-hover-color);
  font-size: var(--font-size-body);
  overflow-wrap: anywhere;
}
.form-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 26px;
}
.form-actions :deep(.primary-button) {
  width: 100%;
  min-height: 44px;
}
.form-close:focus-visible,
.form-actions :deep(.primary-button:focus-visible) {
  outline: 2px solid var(--brown-color);
  outline-offset: 3px;
}
@media (max-width: 480px) {
  .app-form-dialog {
    padding: 28px 20px 20px;
  }
}
</style>

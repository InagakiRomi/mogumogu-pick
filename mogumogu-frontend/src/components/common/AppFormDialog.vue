<script setup lang="ts" generic="T extends Record<string, string | number>">
import AppDialog from './AppDialog.vue'
import AppInput from './AppInput.vue'
import AppSelect from './AppSelect.vue'

type FieldValue = string | number

type BaseField = {
  key: Extract<keyof T, string>
  id: string
  label: string
  placeholder?: string
  requiredMessage?: string
  disabled?: boolean
  help?: string
}

type FormField = BaseField & (
  | {
      type: 'input'
      maxlength?: number
      showCount?: boolean
      pattern?: RegExp
      invalidMessage?: string
    }
  | {
      type: 'select'
      options: { label: string; value: FieldValue }[]
      emptyMessage?: string
      loading?: boolean
    }
)

const props = withDefaults(defineProps<{
  title: string
  fields: FormField[]
  message?: string
  submitLabel?: string
  cancelLabel?: string
  loading?: boolean
  submitDisabled?: boolean
  closable?: boolean
}>(), { closable: true })

const visible = defineModel<boolean>('visible', { required: true })
const form = defineModel<T>({ required: true })
const errorMessage = defineModel<string>('errorMessage', { required: true })
const emit = defineEmits<{ submit: [] }>()

/** 更新欄位資料，清除上一次的錯誤提示 */
function updateField(key: Extract<keyof T, string>, value: FieldValue | null | undefined) {
  form.value = { ...form.value, [key]: value ?? '' }
  errorMessage.value = ''
}

/** 基本欄位驗證，通過後交由頁面呼叫 API */
function handleSubmit() {
  if (props.loading || props.submitDisabled) return
  errorMessage.value = ''

  for (const field of props.fields) {
    const value = String(form.value[field.key] ?? '').trim()

    if (!value && field.requiredMessage) {
      errorMessage.value = field.requiredMessage
      return
    }

    if (field.type === 'input') {
      if (field.maxlength != null && value.length > field.maxlength) {
        errorMessage.value = `${field.label}最多 ${field.maxlength} 個字`
        return
      }
      if (value && field.pattern && !field.pattern.test(value)) {
        errorMessage.value = field.invalidMessage ?? `${field.label}格式不正確`
        return
      }
    }
  }

  emit('submit')
}
</script>

<template>
  <AppDialog
    v-model:visible="visible"
    type="form"
    :title="title"
    :message="message"
    :submit-label="submitLabel"
    :cancel-label="cancelLabel"
    :loading="loading"
    :submit-disabled="submitDisabled"
    :error-message="errorMessage"
    :closable="closable"
    @submit="handleSubmit"
  >
    <div v-for="field in fields" :key="field.key" class="form-field">
      <template v-if="field.type === 'input'">
        <AppInput
          :id="field.id"
          :model-value="String(form[field.key] ?? '')"
          :label="field.label"
          :placeholder="field.placeholder"
          :maxlength="field.maxlength"
          :disabled="loading || field.disabled"
          @update:model-value="updateField(field.key, $event)"
        />
        <div v-if="field.showCount && field.maxlength != null" class="field-count">
          {{ String(form[field.key] ?? '').length }} / {{ field.maxlength }}
        </div>
      </template>

      <AppSelect
        v-else
        :id="field.id"
        :model-value="form[field.key] ?? ''"
        :label="field.label"
        :options="field.options"
        :placeholder="field.placeholder"
        :empty-message="field.emptyMessage"
        :loading="field.loading"
        :disabled="loading || field.disabled || field.loading"
        @update:model-value="updateField(field.key, $event)"
      />

      <p v-if="field.help" class="field-help">{{ field.help }}</p>
    </div>

    <slot />
  </AppDialog>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-count {
  margin-top: 0.5rem;
  text-align: right;
  color: var(--brown-color);
  font-size: var(--font-size-body);
}

.field-help {
  margin: 0;
}
</style>

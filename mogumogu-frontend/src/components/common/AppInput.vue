<script setup lang="ts">
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'

defineOptions({
  inheritAttrs: false,
})

defineProps<{
  id: string
  label: string
  type?: string
}>()

const model = defineModel<string>()
</script>

<template>
  <div class="app-input">
    <label :for="id">{{ label }}</label>

    <div class="input-container">
      <Password
        v-if="type === 'password'"
        :inputId="id"
        v-model="model"
        :inputProps="$attrs"
        toggleMask
        :feedback="false"
        fluid
      />

      <InputText v-else :id="id" v-model="model" :type="type || 'text'" v-bind="$attrs" fluid />
    </div>
  </div>
</template>

<style scoped>
.app-input label {
  font-size: var(--font-size-subtitle);
}

.app-input {
  display: flex;
  flex-direction: column;
  gap: 6px;

  --p-password-icon-color: var(--deep-brown-color);
}

.input-container {
  width: 100%;
}

.input-container :deep(.p-password) {
  width: 100%;
}

.input-container :deep(input) {
  box-sizing: border-box;
  width: 100%;
  border-radius: 6px;
  border: 1.6px solid color-mix(in srgb, var(--deep-beige-hover-color) 70%, transparent);
  padding: 15px 8px 15px 10px;
  background-color: var(--light-beige-color);
  outline: none;
  box-shadow: none;
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.input-container :deep(.p-password input) {
  padding-right: 40px;
}

.input-container :deep(.p-password-toggle-mask-icon) {
  top: 50%;
  transform: translateY(-50%);
  margin-top: 0;
}
</style>

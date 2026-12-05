<script setup lang="ts">
import Button from 'primevue/button'
</script>

<template>
  <Button v-bind="$attrs" class="primary-button" />
</template>

<style scoped>
.primary-button {
  background: var(--deep-pink-color);
  border-color: var(--deep-pink-color);
  color: #ffffff;
  border-radius: 8px;
  padding: 12px 20px;
}

/* 滑鼠移入 */
.primary-button:not(:disabled):hover {
  background: var(--deep-pink-hover-color);
  border-color: var(--deep-pink-hover-color);
}

/* 滑鼠按下 */
.primary-button:not(:disabled):active {
  background: var(--deep-pink-active-color);
  border-color: var(--deep-pink-active-color);
}
</style>

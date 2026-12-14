<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    variant?: 'pink' | 'brown' | 'beige' | 'green' | 'purple'
    appearance?: 'solid' | 'icon-square'
    active?: boolean
  }>(),
  {
    variant: 'pink',
    appearance: 'solid',
    active: false,
  },
)

const buttonClasses = computed(() => [
  `primary-button--${props.variant}`,
  `primary-button--${props.appearance}`,
  { 'primary-button--active': props.active },
])
</script>

<template>
  <Button v-if="$slots.default" v-bind="$attrs" class="primary-button" :class="buttonClasses">
    <slot />
  </Button>
  <Button v-else v-bind="$attrs" class="primary-button" :class="buttonClasses" />
</template>

<style scoped>
.primary-button {
  background: var(--app-button-color);
  border-color: var(--app-button-color);
  color: var(--app-button-text-color, var(--light-beige-color));
  border-radius: 8px;
  padding: 12px 20px;
}

.primary-button--pink {
  --app-button-color: var(--deep-pink-color);
  --app-button-hover-color: var(--deep-pink-hover-color);
  --app-button-active-color: var(--deep-pink-active-color);
}

.primary-button--brown {
  --app-button-color: var(--brown-color);
  --app-button-hover-color: var(--deep-brown-color);
  --app-button-active-color: var(--deep-brown-color);
}

/* 綠色按鈕 */
.primary-button--green {
  --app-button-color: var(--deep-green-color);
  --app-button-hover-color: var(--deep-green-hover-color);
  --app-button-active-color: var(--deep-green-active-color);
}

/* 紫色按鈕 */
.primary-button--purple {
  --app-button-color: var(--deep-purple-color);
  --app-button-hover-color: var(--deep-purple-hover-color);
  --app-button-active-color: var(--deep-purple-active-color);
}

/* 米色按鈕 */
.primary-button--beige {
  --app-button-color: var(--deep-beige-color);
  --app-button-hover-color: var(--deep-beige-hover-color);
  --app-button-active-color: var(--deep-beige-hover-color);
  --app-button-text-color: var(--deep-brown-color);
}

/* 滑鼠移入 */
.primary-button:not(:disabled):hover {
  background: var(--app-button-hover-color);
  border-color: var(--app-button-hover-color);
  color: var(--app-button-text-color, var(--light-beige-color));
}

/* 滑鼠按下 */
.primary-button:not(:disabled):active {
  background: var(--app-button-active-color);
  border-color: var(--app-button-active-color);
  color: var(--app-button-text-color, var(--light-beige-color));
}

/* 方形圖示按鈕 */
.primary-button--icon-square {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  padding: 0;
  border: none;
}

.primary-button--icon-square.primary-button--beige {
  --app-button-interaction-text-color: var(--brown-color);
}

/* 選單展開及滑鼠移入 */
.primary-button--icon-square:not(:disabled):hover,
.primary-button--icon-square.primary-button--active:not(:disabled) {
  background: var(--app-button-hover-color);
  color: var(--app-button-interaction-text-color, var(--app-button-text-color, var(--light-beige-color)));
}

.primary-button--icon-square:not(:disabled):active {
  background: var(--app-button-active-color);
  color: var(--app-button-interaction-text-color, var(--app-button-text-color, var(--light-beige-color)));
}

.primary-button:focus-visible {
  outline: 2px solid var(--app-button-color);
  outline-offset: 3px;
}
</style>

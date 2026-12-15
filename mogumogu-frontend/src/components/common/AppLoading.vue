<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    active: boolean
    title?: string
    description?: string
    showTimer?: boolean
  }>(),
  {
    title: '資料讀取中，請稍候...',
    description: '',
    showTimer: true,
  },
)

const elapsedSeconds = ref(0)

// 每次開始讀取時重新計時，結束或離開頁面時停止
watch(
  () => props.active,
  (active, _, onCleanup) => {
    elapsedSeconds.value = 0
    if (!active) return

    const startTime = performance.now()
    const timer = window.setInterval(() => {
      elapsedSeconds.value = Math.floor((performance.now() - startTime) / 1000)
    }, 1000)

    onCleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="active" class="loading-overlay">
    <div class="loading-content">
      <div class="loader" aria-hidden="true"></div>
      <div class="loading-message" role="status">
        <p class="loading-title">{{ title }}</p>
        <p v-if="description" class="loading-description">{{ description }}</p>
      </div>
      <p v-if="showTimer" class="loading-timer">已等待 {{ elapsedSeconds }} 秒</p>
    </div>
  </div>
</template>

<style scoped>
.loading-overlay {
  position: absolute;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: color-mix(in srgb, var(--light-beige-color) 80%, transparent);
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  text-align: center;
  color: var(--brown-color);
}

.loading-message {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.loading-title {
  margin: 0;
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-semibold);
  color: var(--deep-pink-color);
}

.loading-description {
  margin: 0;
  font-size: var(--font-size-subtitle);
  font-weight: var(--font-weight-semibold);
}

.loading-timer {
  margin: 4px 0 0;
  font-size: var(--font-size-subtitle);
  font-weight: var(--font-weight-semibold);
  opacity: 0.75;
  font-variant-numeric: tabular-nums;
}

.loader {
  width: 60px;
  margin-bottom: 8px;
  aspect-ratio: 2;
  --_g: no-repeat radial-gradient(circle closest-side, var(--deep-pink-color) 90%, transparent);
  background:
    var(--_g) 0% 50%,
    var(--_g) 50% 50%,
    var(--_g) 100% 50%;
  background-size: calc(100% / 3) 50%;
  animation: l3 1s infinite linear;
}

@keyframes l3 {
  20% {
    background-position:
      0% 0%,
      50% 50%,
      100% 50%;
  }
  40% {
    background-position:
      0% 100%,
      50% 0%,
      100% 50%;
  }
  60% {
    background-position:
      0% 50%,
      50% 100%,
      100% 0%;
  }
  80% {
    background-position:
      0% 50%,
      50% 50%,
      100% 100%;
  }
}
</style>

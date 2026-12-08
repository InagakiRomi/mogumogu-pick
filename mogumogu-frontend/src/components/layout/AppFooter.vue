<script setup lang="ts">
import { Icon } from '@iconify/vue'
</script>

<template>
  <footer class="footer sm:footer-horizontal items-center px-4 py-2">
    <aside class="grid-flow-col items-center">
      <img
        src="@/assets/images/personal-icon.png"
        alt="MoguMogu Pick"
        class="w-10 h-10 object-contain"
      />
      <p>© {{ new Date().getFullYear() }} MoguMogu Pick. All rights reserved.</p>
    </aside>
    <nav class="grid-flow-col gap-4 md:place-self-center md:justify-self-end">
      <a
        href="https://github.com/InagakiRomi/mogumogu-pick"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
      >
        <Icon icon="akar-icons:github-fill" width="24" height="24" />
      </a>
    </nav>
  </footer>
</template>

<style scoped>
.footer {
  background-color: var(--light-beige-color);
  color: var(--text-secondary-color);
  font-size: var(--font-size-body);
}
</style>

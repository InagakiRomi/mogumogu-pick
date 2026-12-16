<script setup lang="ts" generic="T">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppButton from '@/components/common/AppButton.vue'

const props = defineProps<{
  visible: boolean
  title: string
  description?: string
  items: T[]
  itemKey: (item: T) => string | number
  itemLabel: (item: T) => string
  emptyMessage?: string
  type?: 'normal' | 'button'
  editable?: boolean
  disabled?: boolean
}>()

/** 依清單類型決定是否顯示操作按鈕，未指定 type 時相容舊版 editable */
const showActions = computed(() =>
  props.type === undefined ? !!props.editable : props.type === 'button',
)

const emit = defineEmits<{
  'update:visible': [value: boolean]
  edit: [item: T]
  delete: [item: T]
}>()

defineSlots<{
  extra(props: { item: T }): unknown
}>()
</script>

<template>
  <AppDialog
    :visible="visible"
    type="content"
    :title="title"
    :submit-label="showActions ? '完成' : '關閉'"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="manage-list-dialog">
      <p v-if="description" class="list-description">{{ description }}</p>
      <p v-if="!items.length" class="empty-message">{{ emptyMessage || '尚無資料' }}</p>

      <ul v-else class="manage-list">
        <li v-for="item in items" :key="itemKey(item)" class="manage-item">
          <span class="item-name">{{ itemLabel(item) }}</span>

          <div class="item-actions">
            <slot name="extra" :item="item" />

            <template v-if="showActions">
              <AppButton
                type="button"
                appearance="icon-square"
                variant="beige"
                :aria-label="`修改${itemLabel(item)}`"
                :disabled="disabled"
                @click="emit('edit', item)"
              >
                <Icon icon="lucide:pencil" width="20" height="20" aria-hidden="true" />
              </AppButton>
              <AppButton
                type="button"
                appearance="icon-square"
                variant="pink"
                :aria-label="`刪除${itemLabel(item)}`"
                :disabled="disabled"
                @click="emit('delete', item)"
              >
                <Icon icon="lucide:trash-2" width="20" height="20" aria-hidden="true" />
              </AppButton>
            </template>
          </div>
        </li>
      </ul>
    </div>
  </AppDialog>
</template>

<style scoped>
.manage-list-dialog {
  color: var(--deep-brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
  box-sizing: border-box;
  max-height: 60vh;
  overflow-y: auto;
}

.list-description {
  margin: 0 0 12px;
  text-align: center;
  color: var(--brown-color);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.empty-message {
  padding: 8px 0;
  color: var(--brown-color);
}

.manage-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.manage-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 4px;
  border-bottom: 1px dashed var(--deep-beige-hover-color);
}

.item-name {
  min-width: 0;
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .item-actions {
    gap: 2px;
  }
}
</style>

<script setup lang="ts" generic="T extends { id: number | string }">
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import AppButton from '@/components/common/AppButton.vue'

/** 表格欄位格式 */
interface TableColumn {
  field: Extract<keyof T, string>
  header: string
  nowrap?: boolean
  sortable?: boolean
}

/** 元件參數 */
defineProps<{
  items: T[]
  columns: readonly TableColumn[]
  minWidth?: string
  actionLabel?: string
}>()

/** 清單操作事件 */
const emit = defineEmits<{
  'item-action': [item: T]
}>()
</script>

<template>
  <DataTable
    :value="items"
    data-key="id"
    row-hover
    removable-sort
    sort-mode="single"
    class="app-table-list"
    :table-style="{ minWidth: minWidth || '100%' }"
  >
    <!-- 依欄位設定顯示表格，可自訂儲存格內容 -->
    <Column
      v-for="column in columns"
      :key="column.field"
      :field="column.field"
      :header="column.header"
      :sortable="column.sortable !== false"
      :header-class="column.nowrap ? 'app-table-nowrap' : undefined"
      :body-class="column.nowrap ? 'app-table-nowrap' : undefined"
    >
      <template #body="{ data }">
        <slot :name="`cell-${column.field}`" :item="data">
          {{ data[column.field] }}
        </slot>
      </template>
    </Column>

    <!-- 清單操作按鈕，可自訂內容 -->
    <Column v-if="actionLabel || $slots['item-actions']" header="操作">
      <template #body="{ data }">
        <div class="app-table-actions">
          <slot name="item-actions" :item="data">
            <AppButton
              v-if="actionLabel"
              :label="actionLabel"
              type="button"
              @click="emit('item-action', data)"
            />
          </slot>
        </div>
      </template>
    </Column>
  </DataTable>
</template>

<style scoped>
/* 共用清單與表格樣式 */
.app-table-list {
  width: 100%;
  min-width: 0;
  font-size: var(--font-size-body);
  border: 1px solid var(--deep-beige-hover-color);
  border-radius: 12px;
  overflow: hidden;

  /* 表頭 */
  --p-datatable-header-cell-background: var(--deep-beige-color);
  --p-datatable-header-cell-color: var(--deep-brown-color);
  --p-datatable-header-cell-border-color: var(--deep-beige-hover-color);

  /* 表頭 Hover */
  --p-datatable-header-cell-hover-background: var(--deep-beige-hover-color);
  --p-datatable-header-cell-hover-color: var(--deep-brown-color);

  /* 表頭排序選取 */
  --p-datatable-header-cell-selected-background: var(--deep-beige-hover-color);
  --p-datatable-header-cell-selected-color: var(--deep-brown-color);

  /* 排序圖示 */
  --p-datatable-sort-icon-color: var(--deep-brown-color);
  --p-datatable-sort-icon-hover-color: var(--deep-brown-color);

  /* 資料列 */
  --p-datatable-row-background: transparent;
  --p-datatable-row-color: var(--brown-color);
  --p-datatable-body-cell-border-color: var(--deep-beige-hover-color);

  /* 資料列 Hover */
  --p-datatable-row-hover-background: var(--deep-beige-color);
  --p-datatable-row-hover-color: var(--brown-color);
}

/* 表格容器 */
.app-table-list :deep(.p-datatable-table-container) {
  overflow-x: auto;
}

.app-table-list :deep(.p-datatable-table) {
  width: 100%;
}

/* 表頭與欄位內容水平、垂直置中 */
.app-table-list :deep(.p-datatable-thead > tr > th),
.app-table-list :deep(.p-datatable-tbody > tr > td) {
  padding: 1rem;
  vertical-align: middle;
  text-align: center;
}

/* 表頭文字與排序圖示置中 */
.app-table-list :deep(.p-datatable-column-header-content) {
  justify-content: center;
  align-items: center;
}

/* 表頭與資料列 */
.app-table-list :deep(.p-datatable-thead > tr > th) {
  font-weight: 600;
}

.app-table-list :deep(.p-datatable-tbody > tr:last-child > td) {
  border-bottom: 0;
}

/* 不換行的欄位 */
.app-table-list :deep(.app-table-nowrap) {
  white-space: nowrap;
}

/* 清單操作按鈕 */
.app-table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

/* 手機版樣式 */
@media (max-width: 600px) {
  .app-table-list :deep(.p-datatable-thead > tr > th),
  .app-table-list :deep(.p-datatable-tbody > tr > td) {
    padding: 0.75rem;
  }
}
</style>

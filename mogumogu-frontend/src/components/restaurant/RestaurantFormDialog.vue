<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import AppFormDialog from '@/components/common/AppFormDialog.vue'
import type { RestaurantCreateRequest, RestaurantResponse } from '@/types/restaurantType'
import type { RestaurantCategoryResponse } from '@/types/restaurantCategoryType'

type RestaurantForm = Omit<RestaurantCreateRequest, 'categoryId'> & {
  categoryId: number | ''
}

const props = defineProps<{
  categories: RestaurantCategoryResponse[]
  restaurant?: RestaurantResponse | null
  loading?: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })
const errorMessage = defineModel<string>('errorMessage', { required: true })

const emit = defineEmits<{
  submit: [request: RestaurantCreateRequest]
}>()

const isEdit = computed(() => props.restaurant != null)
const form = ref<RestaurantForm>(defaultForm())

/** 餐廳分類選項 */
const categoryOptions = computed(() =>
  props.categories.map((category) => ({
    label: category.categoryName,
    value: category.categoryId,
  })),
)

const fields = computed(() => [
  {
    key: 'restaurantName' as const,
    id: 'restaurant-name',
    type: 'input' as const,
    label: '餐廳名稱',
    placeholder: '請輸入餐廳名稱',
    requiredMessage: '請輸入餐廳名稱',
  },
  {
    key: 'categoryId' as const,
    id: 'restaurant-category',
    type: 'select' as const,
    label: '餐廳分類',
    options: categoryOptions.value,
    placeholder: '請選擇餐廳分類',
    emptyMessage: '目前沒有可選擇的餐廳分類',
    requiredMessage: '請選擇餐廳分類',
  },
  {
    key: 'address' as const,
    id: 'restaurant-address',
    type: 'input' as const,
    label: '地址',
    placeholder: '請輸入餐廳地址',
  },
  {
    key: 'note' as const,
    id: 'restaurant-note',
    type: 'input' as const,
    label: '備註',
    placeholder: '請輸入備註',
  },
  {
    key: 'imageUrl' as const,
    id: 'restaurant-image-url',
    type: 'input' as const,
    label: '圖片網址',
    placeholder: '請輸入圖片網址',
  },
])

/** 新增時清空表單，修改時帶入原有資料 */
function defaultForm(): RestaurantForm {
  return {
    categoryId: props.restaurant?.categoryId ?? '',
    restaurantName: props.restaurant?.restaurantName ?? '',
    address: props.restaurant?.address ?? '',
    note: props.restaurant?.note ?? '',
    imageUrl: props.restaurant?.imageUrl ?? '',
  }
}

/** 每次開啟視窗時初始化表單 */
watch(visible, (opened) => {
  if (!opened) return
  form.value = defaultForm()
  errorMessage.value = ''
}, { immediate: true })

/** 將表單資料交給使用元件的頁面 */
function handleSubmit() {
  if (!visible.value || props.loading) return

  const { categoryId, restaurantName, address, note, imageUrl } = form.value
  errorMessage.value = ''

  if (categoryId === '') {
    errorMessage.value = '請選擇餐廳分類'
    return
  }

  emit('submit', {
    categoryId,
    restaurantName: restaurantName.trim(),
    address: address.trim(),
    note: note.trim(),
    imageUrl: imageUrl.trim(),
  })
}
</script>

<template>
  <AppFormDialog
    v-model:visible="visible"
    v-model="form"
    v-model:error-message="errorMessage"
    :title="isEdit ? '修改餐廳' : '新增餐廳'"
    :submit-label="isEdit ? '儲存' : '新增'"
    :fields="fields"
    :loading="props.loading ?? false"
    @submit="handleSubmit"
  />
</template>

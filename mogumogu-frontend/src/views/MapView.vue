<script setup lang="ts">
import { ref, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import axios, { isAxiosError } from 'axios'
import * as L from 'leaflet'
import { Plus } from '@lucide/vue'
import 'leaflet/dist/leaflet.css'
import * as topojson from 'topojson-client'
import AppButton from '@/components/common/AppButton.vue'
import AppSearchBar from '@/components/common/AppSearchBar.vue'
import AppSelect from '@/components/common/AppSelect.vue'
import AppDialog from '@/components/common/AppDialog.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import { mapMarker } from '@/utils/mapMarker'
import { mapPopup } from '@/utils/mapPopup'
import { useErrorDialog } from '@/composables/useErrorDialog'
import { restaurantMapApi } from '@/api/restaurantMapApi'
import type { RestaurantMapResponse } from '@/types/restaurantMapType'

// 錯誤視窗
const { errorVisible, errorMessage, showError } = useErrorDialog()

// 餐廳資料讀取狀態
const isLoading = ref(false)
const isMapReady = ref(false)

// 最近一次成功搜尋的餐廳資料
const mapResponse = ref<RestaurantMapResponse | null>(null)

// 地圖容器
const mapContainer = ref<HTMLDivElement | null>(null)
const map = shallowRef<L.Map | null>(null)

let restaurantMarkers: L.LayerGroup | null = null
let searchCircle: L.Circle | null = null
const searchRadius = ref<number | ''>(100)

const radiusOptions = [100, 150, 200, 250, 300].map((value) => ({
  label: String(value),
  value,
}))

// 最近一次確認搜尋的座標及縮放比例
const defaultCenter = L.latLng(25.0478, 121.517)
const defaultZoom = 18
let searchCenter = defaultCenter
let searchZoom = defaultZoom

/** 避免重複初始化地圖 */
let initializing = false

/** 搜尋附近餐廳並顯示地圖釘 */
async function loadMapRestaurants() {
  const currentMap = map.value
  if (!currentMap) return

  const radius = Number(searchRadius.value)
  if (!radiusOptions.some((option) => option.value === radius)) return

  let response: RestaurantMapResponse

  isLoading.value = true

  try {
    // 依據目前搜尋座標取得附近餐廳
    response = await restaurantMapApi.getMapRestaurants(searchCenter.lat, searchCenter.lng, radius)
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (map.value !== currentMap) return

    if (isAxiosError(error)) {
      if (error.code === 'ERR_NETWORK') {
        showError('無法連線至伺服器')
        return
      }

      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        showError('伺服器回應逾時')
        return
      }

      switch (error.response?.status) {
        case 400:
          showError('搜尋座標或半徑不正確')
          return
        case 502:
          showError('外部餐廳資料服務暫時無法使用，請稍後再試')
          return
      }
    }

    showError('取得附近餐廳資料失敗，請稍後再試')
    return
  } finally {
    // API執行結束後關閉讀取畫面
    isLoading.value = false
  }

  // 離開頁面或重新建立地圖後不再更新舊地圖
  if (map.value !== currentMap) return

  try {
    // 將地圖移至搜尋位置
    if (response.latitude != null && response.longitude != null) {
      currentMap.setView([response.latitude, response.longitude], searchZoom)
    }

    // 顯示搜尋範圍
    searchCircle?.remove()
    searchCircle = L.circle(searchCenter, {
      radius,
      color: 'var(--deep-pink-color)',
      fillOpacity: 0.15,
      interactive: false,
    }).addTo(currentMap)

    // 顯示餐廳地圖釘
    restaurantMarkers?.remove()
    restaurantMarkers = L.layerGroup().addTo(currentMap)

    for (const restaurant of response.restaurants) {
      if (restaurant.latitude == null || restaurant.longitude == null) continue

      const popup = document.createElement('div')
      const title = document.createElement('strong')
      title.textContent = restaurant.name
      const address = document.createElement('div')
      address.textContent = restaurant.address || '暫無地址資料'
      popup.append(title, address)

      L.marker([restaurant.latitude, restaurant.longitude], { icon: mapMarker })
        .bindPopup(mapPopup(popup))
        .addTo(restaurantMarkers)
    }

    // 顯示後端回傳的搜尋座標及餐廳總數
    mapResponse.value = response
  } catch {
    showError('顯示餐廳地圖資料失敗，請稍後再試')
  }
}

/** 搜尋目前地圖中心附近的餐廳 */
async function searchCurrentArea() {
  const currentMap = map.value
  if (!currentMap || isLoading.value) return

  searchCenter = currentMap.getCenter()
  searchZoom = currentMap.getZoom()

  await loadMapRestaurants()
}

/** 取得目前座標，定位失敗時使用預設座標 */
function getCurrentCenter(): Promise<L.LatLng> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(defaultCenter)
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(L.latLng(coords.latitude, coords.longitude)),
      () => resolve(defaultCenter),
      { timeout: 5000 },
    )
  })
}

/** 初始化台灣地圖 */
async function initializeMap() {
  if (!mapContainer.value || initializing) return

  initializing = true
  isMapReady.value = false

  try {
    // 清除舊地圖及圖釘，避免重新讀取時重複建立
    restaurantMarkers?.remove()
    restaurantMarkers = null
    searchCircle = null
    mapResponse.value = null
    map.value?.remove()
    map.value = null

    // 初始化地圖
    searchCenter = await getCurrentCenter()
    if (!mapContainer.value) return

    searchZoom = defaultZoom
    map.value = L.map(mapContainer.value, {
      maxBoundsViscosity: 1.0,
    }).setView(searchCenter, searchZoom)

    // 加入 OpenStreetMap 底圖
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      minZoom: 6,
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map.value)

    // 讀取 TopoJSON
    const Base = import.meta.env.BASE_URL
    const { data: topology } = await axios.get(`${Base}geojson/taiwan-country.topo.json`)

    if (!map.value) return

    // 取得資料物件
    const objectName = Object.keys(topology.objects)[0]

    if (!objectName) {
      showError('台灣地圖資料格式錯誤')
      return
    }

    // TopoJSON轉換成GeoJSON
    const geoJson = topojson.feature(topology, topology.objects[objectName])

    // 顯示縣市輪廓
    const taiwanLayer = L.geoJSON(geoJson, {
      style: {
        color: 'var(--brown-color)',
        weight: 1,
        fillColor: 'var(--light-beige-color)',
        fillOpacity: 0,
        dashArray: '5, 5',
      },
    }).addTo(map.value)

    // 限制地圖移動範圍
    const taiwanBounds = taiwanLayer.getBounds()
    map.value.setMaxBounds(taiwanBounds.pad(0.5))

    // 定位超出台灣範圍時，改用預設座標
    if (!taiwanBounds.contains(searchCenter)) {
      searchCenter = defaultCenter
      map.value.setView(searchCenter, searchZoom)
    }

    // 地圖初始化完成，等待使用者手動搜尋餐廳
    isMapReady.value = map.value !== null
  } catch (error) {
    // 離開頁面後不再顯示錯誤視窗
    if (!mapContainer.value) return

    // 地圖資料不存在
    if (isAxiosError(error) && error.response?.status === 404) {
      showError('找不到台灣地圖資料')
      return
    }

    showError('載入台灣地圖失敗，請稍後再試')
  } finally {
    initializing = false
  }
}

/** 關閉錯誤視窗並重新讀取 */
async function retryLoad() {
  if (initializing || isLoading.value) return

  errorVisible.value = false

  if (isMapReady.value) {
    await loadMapRestaurants()
  } else {
    await initializeMap()
  }
}

onMounted(initializeMap)

onBeforeUnmount(() => {
  restaurantMarkers = null
  searchCircle = null
  map.value?.remove()
  map.value = null
})
</script>

<template>
  <div class="map-wrapper">
    <div ref="mapContainer" class="map" :inert="isLoading"></div>

    <!-- 搜尋地圖中心附近的餐廳 -->
    <template v-if="isMapReady">
      <div class="search-area-button">
        <AppSearchBar>
          <template #controls>
            <AppSelect
              id="map-search-radius"
              v-model="searchRadius"
              label="搜尋半徑"
              layout="horizontal"
              :options="radiusOptions"
              :disabled="isLoading"
            />
            <AppButton
              type="button"
              label="搜尋此區域"
              :disabled="isLoading || !searchRadius"
              @click="searchCurrentArea"
            />
          </template>
        </AppSearchBar>
      </div>
      <Plus class="map-crosshair" :size="24" aria-hidden="true" />

      <!-- 搜尋結果資訊 -->
      <section v-if="mapResponse" class="map-info" aria-label="搜尋結果" aria-live="polite">
        <div class="map-info-heading">
          <span>搜尋結果</span>
          <span class="map-info-count">
            <strong>{{ mapResponse.total }}</strong> 筆餐廳
          </span>
        </div>
        <div class="map-info-coordinates">
          <span class="map-info-label">搜尋座標</span>
          <div class="map-info-coordinate-row">
            <span>緯度</span>
            <span>{{ mapResponse.latitude ?? '—' }}</span>
          </div>
          <div class="map-info-coordinate-row">
            <span>經度</span>
            <span>{{ mapResponse.longitude ?? '—' }}</span>
          </div>
        </div>
      </section>
    </template>

    <!-- 餐廳資料讀取畫面 -->
    <AppLoading
      :active="isLoading"
      title="資料讀取中，請稍候..."
      description="正在搜尋附近的餐廳"
      :show-timer="true"
    />
  </div>

  <!-- 共用錯誤視窗 -->
  <AppDialog
    v-model:visible="errorVisible"
    type="error"
    title="發生錯誤"
    :message="errorMessage"
    cancel-label="關閉"
    submit-label="重新讀取"
    @submit="retryLoad"
  />
</template>

<style scoped>
.map-wrapper {
  position: relative;
}

.search-area-button {
  position: absolute;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
  white-space: nowrap;

  padding: 12px 16px;
  background-color: var(--light-beige-color);
  border: 1px solid var(--deep-beige-color);
  border-radius: 10px;
  box-shadow: 0 2px 8px color-mix(in srgb, var(--deep-brown-color) 15%, transparent);
}

.map-crosshair {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
  color: var(--brown-color);
  pointer-events: none;
}

.map-info {
  position: absolute;
  bottom: 32px;
  left: 16px;
  z-index: 1;
  width: 240px;
  max-width: calc(100% - 32px);
  box-sizing: border-box;
  padding: 12px 16px;
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
  border: 1px solid var(--deep-beige-color);
  border-radius: 10px;
  box-shadow: 0 2px 8px color-mix(in srgb, var(--deep-brown-color) 15%, transparent);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-regular);
}

.map-info-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 12px;
  font-weight: var(--font-weight-semibold);
}

.map-info-count {
  color: var(--deep-pink-color);
  font-variant-numeric: tabular-nums;
}

.map-info-count strong {
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-bold);
}

.map-info-coordinates {
  display: grid;
  gap: 4px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--deep-beige-color);
}

.map-info-label {
  color: var(--brown-color);
  font-weight: var(--font-weight-semibold);
}

.map-info-coordinate-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.map {
  position: relative;
  z-index: 0;
  width: 100%;
  height: calc(100dvh - 116px);
  min-height: 400px;
}

/* 地圖縮放按鈕 */
:deep(.leaflet-control-zoom) {
  border: 1px solid var(--deep-beige-color);
}

:deep(.leaflet-control-zoom a) {
  background-color: var(--light-beige-color);
  color: var(--deep-brown-color);
  border-color: var(--deep-beige-color);
}

/* 滑鼠懸停 */
:deep(.leaflet-control-zoom a:hover) {
  background-color: var(--light-beige-hover-color);
}

/* 按下按鈕 */
:deep(.leaflet-control-zoom a:active) {
  background-color: var(--deep-beige-color);
}

/* 無法繼續縮放 */
:deep(.leaflet-control-zoom a.leaflet-disabled) {
  background-color: var(--deep-beige-color);
  color: var(--brown-color);
  opacity: 0.6;
}
</style>

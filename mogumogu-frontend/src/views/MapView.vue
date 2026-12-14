<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import axios, { isAxiosError } from 'axios'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import * as topojson from 'topojson-client'
import MessageDialog from '@/components/common/MessageDialog.vue'
import { useErrorDialog, isGlobalError } from '@/composables/useErrorDialog'

// 錯誤視窗
const { errorVisible, errorMessage, showError } = useErrorDialog()

// 地圖容器
const mapContainer = ref<HTMLDivElement | null>(null)
let map: L.Map | null = null

/** 初始化台灣地圖 */
onMounted(async () => {
  if (!mapContainer.value) return

  try {
    // 初始化地圖
    map = L.map(mapContainer.value, {
      maxBoundsViscosity: 1,
    }).setView([23.7, 120.96], 7)

    // 加入 OpenStreetMap 底圖
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      minZoom: 7,
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    // 讀取 TopoJSON
    const { data: topology } = await axios.get('/geojson/taiwan-country.topo.json')

    // 取得資料物件
    const objectName = Object.keys(topology.objects)[0]

    if (!objectName) {
      showError('台灣地圖資料格式錯誤')
      return
    }

    // TopoJSON轉換成GeoJSON
    const geoJson = topojson.feature(topology, topology.objects[objectName])

    // 顯示縣市輪廓
    const boundary = L.geoJSON(geoJson, {
      style: {
        color: '#555',
        weight: 1,
        fillColor: '#e8edf3',
        fillOpacity: 0,
        dashArray: '5, 5',
      },
    }).addTo(map)

    // 限制地圖拖曳範圍，避免移出台灣
    const taiwanBounds = boundary.getBounds()
    map.setMaxBounds(taiwanBounds)

    // 調整地圖範圍
    map.fitBounds(taiwanBounds)
  } catch (error) {
    // 已由 Axios 全域處理的錯誤
    if (isGlobalError(error)) return

    // 地圖資料不存在
    if (isAxiosError(error) && error.response?.status === 404) {
      showError('找不到台灣地圖資料')
      return
    }

    showError('載入台灣地圖失敗，請稍後再試')
  }
})

onBeforeUnmount(() => {
  map?.remove()
})
</script>

<template>
  <div class="map-wrapper">
    <div ref="mapContainer" class="map"></div>
  </div>

  <!-- 共用錯誤視窗 -->
  <MessageDialog
    v-model:visible="errorVisible"
    type="error"
    title="發生錯誤"
    :message="errorMessage"
  />
</template>

<style scoped>
.map-wrapper {
  position: relative;
  width: 100%;
}

.map {
  width: 100%;
  height: calc(100dvh - 116px);
  min-height: 400px;
}
</style>

<template>
  <div class="page-container">
    <h2 class="section-title">
      {{ query ? `"${query}" 的搜索结果` : '搜索视频' }}
    </h2>
    <div v-if="loading" style="padding: 40px; text-align: center;">
      <el-icon class="is-loading" size="32"><Loading /></el-icon>
    </div>
    <div v-else-if="items.length === 0 && query" class="empty-state">
      <el-empty :description="`未找到 '${query}' 的相关内容`" />
    </div>
    <div v-else class="video-grid">
      <VideoCard v-for="v in items" :key="v.id" :video="v" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute }   from 'vue-router'
import { ElMessage }  from 'element-plus'
import * as videosApi from '@/api/videos'
import VideoCard      from '@/components/common/VideoCard.vue'

const route   = useRoute()
const query   = ref(route.query.q || '')
const items   = ref([])
const loading = ref(false)
let debounce  = null

watch(() => route.query.q, (q) => {
  query.value = q || ''
  clearTimeout(debounce)
  debounce = setTimeout(doSearch, 300)
}, { immediate: true })

async function doSearch() {
  if (!query.value.trim()) { items.value = []; return }
  loading.value = true
  try {
    const { data } = await videosApi.search({ q: query.value, page: 1, limit: 24 })
    items.value = data.data.items
  } catch {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.empty-state { padding: 60px 0; }
</style>

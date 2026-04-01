<template>
  <div class="page-container">
    <h2 class="section-title">我的收藏</h2>
    <div v-if="loading" style="text-align:center;padding:40px"><el-icon class="is-loading" size="40"><Loading /></el-icon></div>
    <div v-else-if="videos.length === 0">
      <el-empty description="还没有收藏的视频，去发现吧！" />
    </div>
    <InfiniteScroll :has-more="hasMore" :loading="loadingMore" @load-more="loadMore">
      <div class="video-grid">
        <VideoCard v-for="v in videos" :key="v.id" :video="v" />
      </div>
    </InfiniteScroll>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage }    from 'element-plus'
import * as favsApi     from '@/api/favorites'
import VideoCard        from '@/components/common/VideoCard.vue'
import InfiniteScroll   from '@/components/common/InfiniteScroll.vue'

const videos      = ref([])
const loading     = ref(true)
const loadingMore = ref(false)
const hasMore     = ref(true)
let page = 1

onMounted(() => fetchFavorites())

async function fetchFavorites() {
  loading.value = true
  try {
    const { data } = await favsApi.getMyFavorites({ page: page++, limit: 12 })
    videos.value  = data.data.items
    hasMore.value = data.data.hasMore
  } catch { ElMessage.error('加载收藏失败') }
  finally  { loading.value = false }
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value) return
  loadingMore.value = true
  try {
    const { data } = await favsApi.getMyFavorites({ page: page++, limit: 12 })
    videos.value.push(...data.data.items)
    hasMore.value = data.data.hasMore
  } catch {} finally { loadingMore.value = false }
}
</script>

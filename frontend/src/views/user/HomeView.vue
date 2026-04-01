<template>
  <div class="page-container">
    <div class="home-header">
      <h2 class="section-title">发现视频</h2>
      <el-radio-group v-model="videoStore.feedSort" @change="reload">
        <el-radio-button label="latest">最新</el-radio-button>
        <el-radio-button label="popular">最多观看</el-radio-button>
        <el-radio-button label="liked">最多点赞</el-radio-button>
      </el-radio-group>
    </div>

    <InfiniteScroll :has-more="videoStore.hasMore" :loading="videoStore.isLoading" @load-more="loadMore">
      <div class="video-grid">
        <VideoCard v-for="v in videoStore.feedVideos" :key="v.id" :video="v" />
      </div>
      <div v-if="!videoStore.isLoading && videoStore.feedVideos.length === 0" class="empty-state">
        <el-empty description="暂无视频，快来上传第一个吧！" />
      </div>
    </InfiniteScroll>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useVideoStore } from '@/stores/video'
import VideoCard      from '@/components/common/VideoCard.vue'
import InfiniteScroll from '@/components/common/InfiniteScroll.vue'

const videoStore = useVideoStore()

onMounted(() => {
  // Always reset so stale hasMore=false doesn't block fresh data
  videoStore.resetFeed()
  videoStore.fetchFeed()
})

function loadMore() {
  videoStore.fetchFeed()
}

function reload() {
  videoStore.resetFeed()
  videoStore.fetchFeed()
}
</script>

<style scoped>
.home-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.empty-state { padding: 60px 0; }
</style>

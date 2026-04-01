import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as videosApi from '@/api/videos'

export const useVideoStore = defineStore('video', () => {
  const feedVideos    = ref([])
  const currentVideo  = ref(null)
  const myVideos      = ref([])
  const isLoading     = ref(false)
  const feedPage      = ref(1)
  const hasMore       = ref(true)
  const feedSort      = ref('latest')

  async function fetchFeed() {
    if (!hasMore.value || isLoading.value) return
    isLoading.value = true
    try {
      const { data } = await videosApi.getFeed({ page: feedPage.value, limit: 12, sort: feedSort.value })
      feedVideos.value.push(...data.data.items)
      hasMore.value = data.data.hasMore
      feedPage.value++
    } finally {
      isLoading.value = false
    }
  }

  async function fetchVideoDetail(id) {
    const { data } = await videosApi.getVideo(id)
    currentVideo.value = data.data
    return data.data
  }

  function resetFeed() {
    feedVideos.value = []
    feedPage.value   = 1
    hasMore.value    = true
  }

  return { feedVideos, currentVideo, myVideos, isLoading, hasMore, feedSort, fetchFeed, fetchVideoDetail, resetFeed }
})

import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as commentsApi from '@/api/comments'

export const useCommentStore = defineStore('comment', () => {
  const comments  = ref([])
  const page      = ref(1)
  const hasMore   = ref(true)
  const isLoading = ref(false)
  const total     = ref(0)

  async function fetchComments(videoId) {
    if (!hasMore.value || isLoading.value) return
    isLoading.value = true
    try {
      const { data } = await commentsApi.getComments(videoId, { page: page.value, limit: 20 })
      comments.value.push(...data.data.items)
      total.value    = data.data.total
      hasMore.value  = data.data.hasMore
      page.value++
    } finally {
      isLoading.value = false
    }
  }

  async function addComment(videoId, content) {
    const { data } = await commentsApi.postComment(videoId, { content })
    comments.value.unshift(data.data)
    total.value++
  }

  async function removeComment(id) {
    await commentsApi.deleteComment(id)
    comments.value = comments.value.filter(c => c.id !== id)
    total.value--
  }

  function reset() {
    comments.value = []
    page.value     = 1
    hasMore.value  = true
    total.value    = 0
  }

  return { comments, hasMore, isLoading, total, fetchComments, addComment, removeComment, reset }
})

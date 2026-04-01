<template>
  <div class="page-container">
    <div v-if="loading" class="loading-center">
      <el-icon class="is-loading" size="48"><Loading /></el-icon>
    </div>

    <div v-else-if="video" class="detail-layout">
      <!-- Main column -->
      <div class="main-col">
        <VideoPlayer :src="video.video_url.startsWith('http') ? video.video_url : video.video_url" />

        <div class="video-info">
          <h1 class="video-title">{{ video.title }}</h1>
          <div class="video-meta">
            <span>{{ formatCount(video.view_count) }} 次观看</span>
            <span>·</span>
            <span>{{ formatDate(video.created_at) }}</span>
          </div>
          <div class="video-actions">
            <el-button
              :type="isLiked ? 'primary' : 'default'"
              :icon="isLiked ? 'StarFilled' : 'Star'"
              @click="toggleLike"
              :disabled="!auth.isLoggedIn"
            >
              {{ formatCount(likeCount) }} 赞
            </el-button>
            <el-button
              :type="isFavorited ? 'warning' : 'default'"
              @click="toggleFavorite"
              :disabled="!auth.isLoggedIn"
            >
              <el-icon><Star /></el-icon>
              {{ isFavorited ? '已收藏' : '收藏' }}
            </el-button>
          </div>
        </div>

        <!-- Uploader info -->
        <div class="uploader-card">
          <router-link :to="`/profile/${video.user_id}`" class="uploader-info">
            <el-avatar :size="48" :src="video.avatar_url || undefined">{{ video.username?.[0]?.toUpperCase() }}</el-avatar>
            <div>
              <p class="uploader-name">{{ video.username }}</p>
            </div>
          </router-link>
          <el-button
            v-if="auth.isLoggedIn && auth.user?.id !== video.user_id"
            :type="isFollowing ? 'default' : 'primary'"
            size="small"
            @click="toggleFollow"
          >
            {{ isFollowing ? '取消关注' : '关注' }}
          </el-button>
        </div>

        <!-- Description -->
        <div class="description" v-if="video.description">
          <p>{{ video.description }}</p>
          <div class="tags" v-if="video.tags">
            <el-tag v-for="tag in video.tags.split(',')" :key="tag" size="small" style="margin-right:4px">{{ tag.trim() }}</el-tag>
          </div>
        </div>

        <!-- Comments -->
        <CommentSection :video-id="video.id" />
      </div>

      <!-- Gesture control panel -->
      <div class="gesture-col">
        <GestureControl @like="handleGestureLike" @favorite="handleGestureFavorite" />
      </div>
    </div>

    <el-empty v-else description="视频未找到" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute }     from 'vue-router'
import { ElMessage }    from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useCommentStore } from '@/stores/comment'
import * as videosApi   from '@/api/videos'
import * as usersApi    from '@/api/users'
import * as likesApi    from '@/api/likes'
import * as favsApi     from '@/api/favorites'
import VideoPlayer      from '@/components/video/VideoPlayer.vue'
import CommentSection   from '@/components/common/CommentSection.vue'
import GestureControl   from '@/components/gesture/GestureControl.vue'

const route        = useRoute()
const auth         = useAuthStore()
const commentStore = useCommentStore()

const video      = ref(null)
const loading    = ref(true)
const isLiked    = ref(false)
const isFavorited= ref(false)
const isFollowing= ref(false)
const likeCount  = ref(0)

onMounted(async () => {
  await loadVideo()
  await commentStore.fetchComments(route.params.id)
})

onUnmounted(() => commentStore.reset())

async function loadVideo() {
  loading.value = true
  try {
    const { data } = await videosApi.getVideo(route.params.id)
    video.value     = data.data
    isLiked.value   = data.data.isLiked
    isFavorited.value = data.data.isFavorited
    likeCount.value = data.data.like_count

    // Check follow status
    if (auth.isLoggedIn && auth.user?.id !== video.value.user_id) {
      try {
        const res = await usersApi.getFollowers(video.value.user_id)
        isFollowing.value = res.data.data.items.some(f => f.id === auth.user.id)
      } catch {}
    }
  } catch {
    video.value = null
  } finally {
    loading.value = false
  }
}

async function toggleLike() {
  if (!auth.isLoggedIn) { ElMessage.warning('请先登录后点赞'); return }
  const prev = isLiked.value
  isLiked.value   = !prev
  likeCount.value += isLiked.value ? 1 : -1
  try {
    if (isLiked.value) await likesApi.likeVideo(video.value.id)
    else               await likesApi.unlikeVideo(video.value.id)
  } catch {
    isLiked.value   = prev
    likeCount.value += prev ? 1 : -1
    ElMessage.error('点赞操作失败')
  }
}

async function toggleFavorite() {
  if (!auth.isLoggedIn) { ElMessage.warning('请先登录'); return }
  const prev = isFavorited.value
  isFavorited.value = !prev
  try {
    if (isFavorited.value) await favsApi.favoriteVideo(video.value.id)
    else                   await favsApi.unfavoriteVideo(video.value.id)
    ElMessage.success(isFavorited.value ? '已添加收藏' : '已取消收藏')
  } catch {
    isFavorited.value = prev
    ElMessage.error('收藏操作失败')
  }
}

async function toggleFollow() {
  if (!auth.isLoggedIn) return
  const prev = isFollowing.value
  isFollowing.value = !prev
  try {
    if (isFollowing.value) await usersApi.follow(video.value.user_id)
    else                   await usersApi.unfollow(video.value.user_id)
  } catch {
    isFollowing.value = prev
  }
}

function handleGestureLike()     { if (!isLiked.value) toggleLike() }
function handleGestureFavorite() { if (!isFavorited.value) toggleFavorite() }

function formatCount(n) {
  if (!n) return '0'
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000)    return (n / 1000).toFixed(1) + 'K'
  return String(n)
}
function formatDate(d) {
  return new Date(d).toLocaleDateString()
}
</script>

<style scoped>
.loading-center { display: flex; justify-content: center; padding: 80px; }
.detail-layout { display: flex; gap: 24px; align-items: flex-start; }
.main-col { flex: 1; min-width: 0; }
.gesture-col { flex-shrink: 0; position: sticky; top: 80px; }
.video-info { padding: 16px 0; }
.video-title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
.video-meta { font-size: 13px; color: #999; display: flex; gap: 6px; margin-bottom: 12px; }
.video-actions { display: flex; gap: 10px; }
.uploader-card {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 0; border-top: 1px solid #eee; border-bottom: 1px solid #eee;
  margin: 16px 0;
}
.uploader-info { display: flex; align-items: center; gap: 12px; }
.uploader-name { font-weight: 600; font-size: 15px; }
.description { padding: 12px 0; font-size: 14px; color: #444; line-height: 1.6; white-space: pre-wrap; }
.tags { margin-top: 10px; }
</style>

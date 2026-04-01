<template>
  <div class="page-container">
    <div v-if="loading" class="loading-center"><el-icon class="is-loading" size="40"><Loading /></el-icon></div>
    <div v-else-if="profile">
      <!-- Profile header -->
      <div class="profile-header">
        <el-avatar :size="80" :src="profile.avatar_url || undefined" class="profile-avatar">
          {{ profile.username?.[0]?.toUpperCase() }}
        </el-avatar>
        <div class="profile-info">
          <h2>{{ profile.username }}</h2>
          <p class="profile-bio">{{ profile.bio || '暂无简介' }}</p>
          <div class="profile-stats">
            <span><strong>{{ profile.video_count }}</strong> 视频</span>
            <span><strong>{{ profile.follower_count }}</strong> 粉丝</span>
            <span><strong>{{ profile.following_count }}</strong> 关注</span>
          </div>
        </div>
        <el-button
          v-if="auth.isLoggedIn && auth.user?.id !== profile.id"
          :type="isFollowing ? 'default' : 'primary'"
          @click="toggleFollow"
        >
          {{ isFollowing ? '取消关注' : '关注' }}
        </el-button>
      </div>

      <!-- Videos -->
      <h3 class="section-title" style="margin-top:32px">视频</h3>
      <div v-if="videos.length === 0" class="empty"><el-empty description="暂无视频" /></div>
      <div v-else class="video-grid">
        <VideoCard v-for="v in videos" :key="v.id" :video="v" />
      </div>
    </div>
    <el-empty v-else description="用户未找到" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute }     from 'vue-router'
import { ElMessage }    from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import * as usersApi    from '@/api/users'
import * as videosApi   from '@/api/videos'
import VideoCard        from '@/components/common/VideoCard.vue'

const route   = useRoute()
const auth    = useAuthStore()
const profile = ref(null)
const videos  = ref([])
const loading = ref(true)
const isFollowing = ref(false)

onMounted(async () => {
  try {
    const [pRes, vRes] = await Promise.all([
      usersApi.getProfile(route.params.id),
      videosApi.getUserVideos(route.params.id, { page: 1, limit: 24 }),
    ])
    profile.value     = pRes.data.data
    isFollowing.value = pRes.data.data.isFollowing
    videos.value      = vRes.data.data.items
  } catch { profile.value = null }
  finally  { loading.value = false }
})

async function toggleFollow() {
  const prev = isFollowing.value
  isFollowing.value = !prev
  profile.value.follower_count += isFollowing.value ? 1 : -1
  try {
    if (isFollowing.value) await usersApi.follow(profile.value.id)
    else                   await usersApi.unfollow(profile.value.id)
  } catch {
    isFollowing.value = prev
    profile.value.follower_count += prev ? 1 : -1
  }
}
</script>

<style scoped>
.loading-center { display:flex;justify-content:center;padding:80px; }
.profile-header { display:flex;align-items:flex-start;gap:24px;padding:24px 0;border-bottom:1px solid #eee;margin-bottom:24px; }
.profile-info { flex:1; }
.profile-info h2 { font-size:22px;font-weight:700;margin-bottom:6px; }
.profile-bio { color:#666;font-size:14px;margin-bottom:12px; }
.profile-stats { display:flex;gap:20px;font-size:14px;color:#555; }
.empty { padding:40px 0; }
</style>

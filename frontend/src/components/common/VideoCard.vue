<template>
  <div class="video-card" @click="$router.push(`/video/${video.id}`)">
    <div class="thumbnail-wrap">
      <img :src="video.thumbnail_url || '/placeholder.jpg'" :alt="video.title" class="thumbnail" loading="lazy" />
      <span class="duration-badge" v-if="video.duration">{{ formatDuration(video.duration) }}</span>
    </div>
    <div class="card-body">
      <div class="uploader">
        <el-avatar :size="28" :src="video.avatar_url || undefined">{{ video.username?.[0]?.toUpperCase() }}</el-avatar>
        <router-link :to="`/profile/${video.user_id}`" class="username" @click.stop>{{ video.username }}</router-link>
      </div>
      <h3 class="title" :title="video.title">{{ video.title }}</h3>
      <div class="meta">
        <span>{{ formatCount(video.view_count) }} 次观看</span>
        <span>·</span>
        <span>{{ formatCount(video.like_count) }} 点赞</span>
        <span>·</span>
        <span>{{ timeAgo(video.created_at) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ video: { type: Object, required: true } })

function formatDuration(s) {
  const m = Math.floor(s / 60), sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}
function formatCount(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000)    return (n / 1000).toFixed(1) + 'K'
  return String(n || 0)
}
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)   return '刚刚'
  if (mins < 60)  return `${mins}分钟前`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)   return `${hrs}小时前`
  const days = Math.floor(hrs / 24)
  if (days < 30)  return `${days}天前`
  return new Date(dateStr).toLocaleDateString()
}
</script>

<style scoped>
.video-card {
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}
.video-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
.thumbnail-wrap { position: relative; aspect-ratio: 16/9; overflow: hidden; background: #111; }
.thumbnail { width: 100%; height: 100%; object-fit: cover; }
.duration-badge {
  position: absolute; bottom: 6px; right: 6px;
  background: rgba(0,0,0,0.75); color: #fff;
  font-size: 11px; padding: 2px 5px; border-radius: 4px;
}
.card-body { padding: 10px; }
.uploader { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.username { font-size: 12px; color: #666; }
.username:hover { color: #409EFF; }
.title { font-size: 14px; font-weight: 600; line-height: 1.3; margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.meta { font-size: 12px; color: #999; display: flex; gap: 4px; }
</style>

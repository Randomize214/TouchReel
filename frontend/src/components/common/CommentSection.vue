<template>
  <div class="comments">
    <h3 class="comments-title">Comments ({{ commentStore.total }})</h3>

    <!-- Post comment -->
    <div class="post-comment" v-if="auth.isLoggedIn">
      <el-avatar :size="36" :src="auth.user?.avatar_url || undefined">{{ auth.user?.username?.[0]?.toUpperCase() }}</el-avatar>
      <div class="comment-input">
        <el-input
          v-model="newComment"
          type="textarea"
          :rows="2"
          placeholder="写下你的评论..."
          maxlength="500"
          show-word-limit
          resize="none"
        />
        <el-button type="primary" size="small" :loading="posting" :disabled="!newComment.trim()" @click="submitComment" style="margin-top:8px;float:right">
          发布
        </el-button>
        <div style="clear:both" />
      </div>
    </div>

    <!-- Comments list -->
    <div class="comment-list">
      <div v-for="c in commentStore.comments" :key="c.id" class="comment-item">
        <el-avatar :size="32" :src="c.avatar_url || undefined">{{ c.username?.[0]?.toUpperCase() }}</el-avatar>
        <div class="comment-body">
          <div class="comment-header">
            <router-link :to="`/profile/${c.user_id}`" class="comment-author">{{ c.username }}</router-link>
            <span class="comment-time">{{ timeAgo(c.created_at) }}</span>
          </div>
          <p class="comment-content">{{ c.content }}</p>
        </div>
        <el-popconfirm
          v-if="canDelete(c)"
          title="确定删除此评论？"
          @confirm="deleteComment(c.id)"
        >
          <template #reference>
            <el-button link size="small" type="danger" class="delete-btn">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-popconfirm>
      </div>
    </div>

    <!-- Load more -->
    <div v-if="commentStore.hasMore" style="text-align:center;margin-top:12px">
      <el-button size="small" :loading="commentStore.isLoading" @click="loadMore">加载更多</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useCommentStore } from '@/stores/comment'
import { useAuthStore }    from '@/stores/auth'

const props = defineProps({ videoId: { type: [String, Number], required: true } })
const commentStore = useCommentStore()
const auth         = useAuthStore()
const newComment   = ref('')
const posting      = ref(false)

function canDelete(c) {
  return auth.user && (auth.user.id === c.user_id || auth.user.role === 'admin')
}

async function submitComment() {
  if (!newComment.value.trim()) return
  posting.value = true
  try {
    await commentStore.addComment(props.videoId, newComment.value.trim())
    newComment.value = ''
  } catch {
    ElMessage.error('评论发布失败')
  } finally {
    posting.value = false
  }
}

async function deleteComment(id) {
  try {
    await commentStore.removeComment(id)
    ElMessage.success('评论已删除')
  } catch {
    ElMessage.error('删除评论失败')
  }
}

async function loadMore() {
  await commentStore.fetchComments(props.videoId)
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}小时前`
  return `${Math.floor(hrs / 24)}天前`
}
</script>

<style scoped>
.comments { margin-top: 24px; }
.comments-title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.post-comment { display: flex; gap: 12px; margin-bottom: 24px; }
.comment-input { flex: 1; }
.comment-list { display: flex; flex-direction: column; gap: 16px; }
.comment-item { display: flex; gap: 10px; align-items: flex-start; }
.comment-body { flex: 1; }
.comment-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.comment-author { font-size: 13px; font-weight: 600; color: #333; }
.comment-author:hover { color: #409EFF; }
.comment-time { font-size: 12px; color: #999; }
.comment-content { font-size: 14px; color: #333; white-space: pre-wrap; word-break: break-word; }
.delete-btn { opacity: 0; transition: opacity 0.2s; }
.comment-item:hover .delete-btn { opacity: 1; }
</style>

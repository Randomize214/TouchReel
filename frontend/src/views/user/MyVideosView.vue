<template>
  <div class="page-container">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h2 class="section-title" style="margin-bottom:0">我的视频</h2>
      <router-link to="/upload"><el-button type="primary" :icon="Upload">上传新视频</el-button></router-link>
    </div>

    <div v-if="loading" style="text-align:center;padding:40px"><el-icon class="is-loading" size="40"><Loading /></el-icon></div>
    <div v-else-if="videos.length === 0">
      <el-empty description="你还没有上传任何视频">
        <router-link to="/upload"><el-button type="primary">上传第一个视频</el-button></router-link>
      </el-empty>
    </div>
    <el-table v-else :data="videos" style="width:100%">
      <el-table-column label="封面" width="120">
        <template #default="{ row }">
          <img :src="row.thumbnail_url || '/placeholder.jpg'" style="width:90px;height:52px;object-fit:cover;border-radius:4px" />
        </template>
      </el-table-column>
      <el-table-column label="标题" prop="title" show-overflow-tooltip />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="观看次数" prop="view_count" width="90" />
      <el-table-column label="点赞" prop="like_count" width="80" />
      <el-table-column label="上传时间" width="120">
        <template #default="{ row }">{{ new Date(row.created_at).toLocaleDateString() }}</template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link size="small" type="primary" @click="editVideo(row)">编辑</el-button>
          <el-popconfirm title="确定删除此视频？" @confirm="deleteVideo(row.id)">
            <template #reference>
              <el-button link size="small" type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <!-- Edit dialog -->
    <el-dialog v-model="editDialogVisible" title="编辑视频" width="500px">
      <el-form :model="editForm" label-position="top">
        <el-form-item label="标题"><el-input v-model="editForm.title" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="editForm.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="标签"><el-input v-model="editForm.tags" placeholder="用逗号分隔标签" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage }  from 'element-plus'
import { Upload }     from '@element-plus/icons-vue'
import * as videosApi from '@/api/videos'

const videos  = ref([])
const loading = ref(true)
const editDialogVisible = ref(false)
const saving  = ref(false)
const editingId = ref(null)
const editForm  = reactive({ title: '', description: '', tags: '' })

onMounted(async () => {
  try {
    const { data } = await videosApi.getMyVideos({ page: 1, limit: 100 })
    videos.value = data.data.items
  } catch { ElMessage.error('加载视频失败') }
  finally  { loading.value = false }
})

function statusType(s) {
  return { approved: 'success', pending: 'warning', rejected: 'danger' }[s] || 'info'
}

function editVideo(v) {
  editingId.value = v.id
  Object.assign(editForm, { title: v.title, description: v.description || '', tags: v.tags || '' })
  editDialogVisible.value = true
}

async function saveEdit() {
  saving.value = true
  try {
    await videosApi.updateVideo(editingId.value, editForm)
    const idx = videos.value.findIndex(v => v.id === editingId.value)
    if (idx > -1) Object.assign(videos.value[idx], editForm)
    editDialogVisible.value = false
    ElMessage.success('视频已更新')
  } catch { ElMessage.error('更新失败') }
  finally  { saving.value = false }
}

async function deleteVideo(id) {
  try {
    await videosApi.deleteVideo(id)
    videos.value = videos.value.filter(v => v.id !== id)
    ElMessage.success('视频已删除')
  } catch { ElMessage.error('删除失败') }
}
</script>

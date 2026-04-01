<template>
  <div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <h2 style="font-size:22px;font-weight:700">视频管理</h2>
      <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width:160px" @change="fetchVideos">
        <el-option label="待审核"  value="pending" />
        <el-option label="已通过" value="approved" />
        <el-option label="已拒绝" value="rejected" />
      </el-select>
    </div>

    <el-table :data="videos" v-loading="loading" style="width:100%">
      <el-table-column label="封面" width="110">
        <template #default="{ row }">
          <img :src="row.thumbnail_url || '/placeholder.jpg'" style="width:88px;height:50px;object-fit:cover;border-radius:4px" />
        </template>
      </el-table-column>
      <el-table-column label="标题" prop="title" show-overflow-tooltip />
      <el-table-column label="上传者" prop="username" width="130" />
      <el-table-column label="观看次数" prop="view_count" width="80" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上传时间" width="120">
        <template #default="{ row }">{{ new Date(row.created_at).toLocaleDateString() }}</template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button v-if="row.status !== 'approved'"  link size="small" type="success" @click="setStatus(row, 'approved')">通过</el-button>
          <el-button v-if="row.status !== 'rejected'"  link size="small" type="warning" @click="setStatus(row, 'rejected')">拒绝</el-button>
          <el-popconfirm title="确定永久删除此视频？" @confirm="deleteVideo(row.id)">
            <template #reference>
              <el-button link size="small" type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div style="margin-top:16px;display:flex;justify-content:flex-end">
      <el-pagination
        v-model:current-page="page"
        :page-size="20"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="fetchVideos"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage }  from 'element-plus'
import * as adminApi  from '@/api/admin'

const videos       = ref([])
const loading      = ref(false)
const statusFilter = ref('')
const page         = ref(1)
const total        = ref(0)

onMounted(() => fetchVideos())

async function fetchVideos() {
  loading.value = true
  try {
    const { data } = await adminApi.getVideos({ page: page.value, limit: 20, status: statusFilter.value })
    videos.value = data.data.items
    total.value  = data.data.total
  } catch { ElMessage.error('加载视频失败') }
  finally  { loading.value = false }
}

function statusTag(s) {
  return { approved: 'success', pending: 'warning', rejected: 'danger' }[s] || 'info'
}

async function setStatus(video, status) {
  try {
    await adminApi.setVideoStatus(video.id, status)
    video.status = status
    ElMessage.success(status === 'approved' ? '视频已通过' : '视频已拒绝')
  } catch { ElMessage.error('更新状态失败') }
}

async function deleteVideo(id) {
  try {
    await adminApi.deleteVideo(id)
    videos.value = videos.value.filter(v => v.id !== id)
    total.value--
    ElMessage.success('视频已删除')
  } catch { ElMessage.error('删除失败') }
}
</script>

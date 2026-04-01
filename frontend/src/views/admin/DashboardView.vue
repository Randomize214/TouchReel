<template>
  <div>
    <h2 style="margin-bottom:24px;font-size:22px;font-weight:700">控制台</h2>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#ecf5ff"><el-icon size="28" color="#409EFF"><User /></el-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.userCount }}</div>
            <div class="stat-label">用户总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#f0f9eb"><el-icon size="28" color="#67c23a"><Film /></el-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.videoCount }}</div>
            <div class="stat-label">视频总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#fef9f0"><el-icon size="28" color="#e6a23c"><Warning /></el-icon></div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.pendingCount }}</div>
            <div class="stat-label">待审核</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div v-if="stats.pendingCount > 0" style="margin-top:24px">
      <el-alert
        :title="`${stats.pendingCount} 个视频待审核`"
        type="warning"
        :closable="false"
        show-icon
      >
        <template #default>
          <router-link to="/admin/videos?status=pending" style="color:#e6a23c;text-decoration:underline">
            立即审核
          </router-link>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as adminApi from '@/api/admin'

const stats = ref({ userCount: 0, videoCount: 0, pendingCount: 0 })

onMounted(async () => {
  try {
    const { data } = await adminApi.getStats()
    stats.value = data.data
  } catch {}
})
</script>

<style scoped>
.stat-card { display:flex;align-items:center;gap:16px;padding:4px 0; }
.stat-icon { width:52px;height:52px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0; }
.stat-value { font-size:28px;font-weight:700;line-height:1; }
.stat-label { font-size:13px;color:#999;margin-top:4px; }
</style>

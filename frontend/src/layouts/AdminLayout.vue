<template>
  <div class="admin-layout">
    <el-container style="height: 100vh;">
      <el-aside width="220px" class="admin-sidebar">
        <div class="sidebar-brand">
          <el-icon color="#409EFF"><VideoPlay /></el-icon>
          <span>TouchReel Admin</span>
        </div>
        <el-menu :router="true" :default-active="$route.path" background-color="#1d1d2e" text-color="#ccc" active-text-color="#409EFF">
          <el-menu-item index="/admin">
            <el-icon><DataAnalysis /></el-icon>
            <span>控制台</span>
          </el-menu-item>
          <el-menu-item index="/admin/users">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/videos">
            <el-icon><Film /></el-icon>
            <span>视频管理</span>
          </el-menu-item>
          <el-menu-item index="/" style="margin-top: auto;">
            <el-icon><House /></el-icon>
            <span>返回网站</span>
          </el-menu-item>
        </el-menu>
        <div class="sidebar-logout">
          <el-button type="danger" plain size="small" @click="handleLogout">退出登录</el-button>
        </div>
      </el-aside>
      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth   = useAuthStore()

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.admin-sidebar {
  background: #1d1d2e;
  display: flex;
  flex-direction: column;
}
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 16px;
  color: #fff;
  font-weight: 700;
  font-size: 15px;
}
.sidebar-logout {
  padding: 16px;
  margin-top: auto;
}
.admin-main {
  background: #f5f5f7;
  overflow: auto;
}
</style>

<template>
  <header class="app-header">
    <div class="header-inner">
      <!-- <router-link to="/" class="brand">
        <span class="title">TOUCHREEL</span>
      </router-link> -->
      <span class="title">TOUCHREEL</span>
      <div class="search-wrap">
        <el-input
          v-model="searchQuery"
          placeholder="输入关键字"
          :prefix-icon="Search"
          clearable
          @keyup.enter="doSearch"
          @clear="doSearch"
          style="width: 360px;"
        />
      </div>

      <div class="header-actions">
        <template v-if="auth.isLoggedIn">
          <!-- <router-link to="/upload">
            <el-button type="primary" :icon="Upload" size="small">Upload</el-button>
          </router-link> -->
          <el-dropdown @command="handleCmd">
            <div class="user-avatar-wrap">
              <el-avatar :size="56" :src="auth.user?.avatar_url || undefined">
                {{ auth.user?.username?.[0]?.toUpperCase() }}
              </el-avatar>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="me">个人信息</el-dropdown-item>
                <el-dropdown-item command="my-videos">我的视频</el-dropdown-item>
                <el-dropdown-item command="favorites">我的点赞</el-dropdown-item>
                <el-dropdown-item v-if="auth.isAdmin" command="admin" divided>管理后台</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <router-link to="/login"><el-button>登录</el-button></router-link>
          <router-link to="/register"><el-button type="primary">注册</el-button></router-link>
        </template>
      </div>
      <router-link to="/" class="home">
        <span>首页</span>
      </router-link>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search, Upload } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route  = useRoute()
const auth   = useAuthStore()
const searchQuery = ref(route.query.q || '')

function doSearch() {
  router.push({ name: 'Search', query: { q: searchQuery.value } })
}

async function handleCmd(cmd) {
  if (cmd === 'logout') { await auth.logout(); router.push('/login') }
  else if (cmd === 'me') router.push('/me')
  else if (cmd === 'my-videos') router.push('/my-videos')
  else if (cmd === 'favorites') router.push('/favorites')
  else if (cmd === 'admin') router.push('/admin')
}
</script>

<style scoped>
.app-header {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  background: #1F1F1F;
  border-bottom: 1px solid #e8e8e8;
  height: 110px;
}
.header-inner {
  padding: 0 64px;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 16px;
}
.title {
  color: #CBD87E;
  line-height: 110%;
  font-size: 56px;
  letter-spacing: -3%;
  font-weight: bolder;
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: #1d1d1f;
  flex-shrink: 0;
}
.home {
  margin-left: 40px;
  font-size: 16px;
  color: #CBD87E;
}
.search-wrap { flex: 1; 
  display: flex; 
  justify-content: center; 
}
.header-actions { 
  display: flex; 
  align-items: center; 
  gap: 10px; 
  flex-shrink: 0; }
.user-avatar-wrap { 
  cursor: pointer; 
  display: flex; 
}
</style>

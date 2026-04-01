<template>
  <nav class="app-sidebar">
    <el-menu :router="true" :default-active="$route.path" :collapse="false">
      <el-menu-item index="/">
        <el-icon><House /></el-icon>
        <span>首页</span>
      </el-menu-item>
      <el-menu-item index="/search">
        <el-icon><Search /></el-icon>
        <span>搜索</span>
      </el-menu-item>
      <template v-if="auth.isLoggedIn">
        <el-menu-item index="/favorites">
          <el-icon><Star /></el-icon>
          <span>收藏</span>
        </el-menu-item>
        <el-menu-item index="/my-videos">
          <el-icon><Film /></el-icon>
          <span>我的视频</span>
        </el-menu-item>
        <el-menu-item index="/me">
          <el-icon><User /></el-icon>
          <span>我的</span>
        </el-menu-item>
      </template>
    </el-menu>
  </nav>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
</script>

<style scoped>
.app-sidebar {
  width: 200px;
  min-height: calc(100vh - 60px);
  border-right: 1px solid #e8e8e8;
  background: #fff;
  flex-shrink: 0;
  position: sticky;
  top: 60px;
  height: calc(100vh - 60px);
  overflow-y: auto;
}
</style>

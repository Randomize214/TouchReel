<template>
  <div class="user-layout">
    <AppHeader />
    <div class="layout-body">
      <!-- <AppSidebar /> -->
      <main class="main-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import AppHeader  from '@/components/common/AppHeader.vue'
import AppSidebar from '@/components/common/AppSidebar.vue'
</script>

<style scoped>
.user-layout { 
  display: flex; 
  flex-direction: column; 
  min-height: 100vh; }
.layout-body { 
  display: flex; 
  flex: 1; 
  padding-top: 110px; 
}
.main-content { 
  flex: 1; 
  padding: 24px; 
  min-width: 0; 
  overflow: auto; 
}
</style>

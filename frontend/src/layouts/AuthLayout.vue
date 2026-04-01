<template>
  <div class="auth-layout">
    <span class="brand-name">WELCOME TO <br/>TOUCHREEL</span>
    <div class="auth-card">
      <!-- <div class="auth-brand">
        <el-icon size="36" color="#409EFF"><VideoPlay /></el-icon>
      </div> -->
      <div class="card-left">
        <router-view />
      </div>
      <div class="card-right">
        <Hand class="hand-icon" color="white" size="530" stroke-width="-30"/>
        <WifiHigh class="wifi-icon" color="white" size="181" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { Hand, WifiHigh } from 'lucide-vue-next';
// import { WifiHigh } from 'lucide-vue-next';
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1F1F1F;
}
.auth-card {
  position: absolute;
  display: flex;
  background: #fff;
  border-radius: 16px;
  top: 249px;
  height: 100%;
  max-height: 534px;
  width: 100%;
  max-width: 872px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.15);
}
.auth-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  justify-content: center;
}
.card-left {
  width: 50%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-right {
  position: relative;
  width: 50%;
  height: 100%;
  border-radius: 0 16px 16px 0;
  background-color: #CBD87E;
  overflow: hidden;
}
.hand-icon {
  position: absolute;
  transform: rotate(-45deg);
  bottom: -50px;
  right: -70px
}
.wifi-icon {
  position: absolute;
  transform: rotate(-37.21deg);
  top: -40px;
  z-index: 4;
  left: 26px;
}
.brand-name {
  position: absolute;
  width: 100vw;
  top: 77px;
  text-align:center;
  font-size: 128px;
  line-height: 85%;
  font-weight: bolder;
  color: #CBD87E;
  z-index: 1;
}
</style>

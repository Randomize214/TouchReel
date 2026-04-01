<template>
  <div class="player-wrap" @mousemove="showControls" @mouseleave="hideControls">
    <video
      ref="videoEl"
      :src="src"
      class="video-el"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onMetadata"
      @ended="playerStore.isPlaying = false"
      @play="playerStore.isPlaying = true"
      @pause="playerStore.isPlaying = false"
      @click="togglePlay"
    />

    <!-- Controls overlay -->
    <transition name="fade">
      <div class="controls" v-show="controlsVisible">
        <!-- Progress bar -->
        <div class="progress-wrap" @click="seek">
          <div class="progress-bg">
            <div class="progress-fill" :style="{ width: progressPct + '%' }" />
          </div>
        </div>

        <div class="control-row">
          <div class="ctrl-left">
            <!-- Play/Pause -->
            <el-button circle :icon="playerStore.isPlaying ? VideoPause : VideoPlay" @click="togglePlay" />
            <!-- Volume -->
            <el-button circle :icon="playerStore.isMuted ? Mute : Microphone" @click="toggleMute" />
            <el-slider
              v-model="volumeSlider"
              :min="0" :max="100"
              style="width: 80px"
              @input="setVolume"
            />
            <!-- Time -->
            <span class="time-display">{{ formatTime(playerStore.currentTime) }} / {{ formatTime(playerStore.duration) }}</span>
          </div>
          <div class="ctrl-right">
            <el-button circle :icon="FullScreen" @click="enterFullscreen" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { VideoPlay, VideoPause, Mute, Microphone, FullScreen } from '@element-plus/icons-vue'
import { usePlayerStore } from '@/stores/player'

const props = defineProps({ src: { type: String, required: true } })
const playerStore   = usePlayerStore()
const videoEl       = ref(null)
const controlsVisible = ref(true)
const volumeSlider  = ref(100)
let hideTimer = null
const progressPct   = ref(0)

// Watch gesture bridge
watch(() => playerStore.pendingAction, (action) => {
  if (!action || !videoEl.value) return
  if (action === 'togglePlay')  togglePlay()
  if (action === 'toggleMute')  toggleMute()
  if (action === 'volumeUp')    { videoEl.value.volume = Math.min(1, videoEl.value.volume + 0.1); syncVolume() }
  if (action === 'volumeDown')  { videoEl.value.volume = Math.max(0, videoEl.value.volume - 0.1); syncVolume() }
  playerStore.pendingAction = null
})

watch(() => playerStore.pendingSeek, (delta) => {
  if (delta === null || !videoEl.value) return
  videoEl.value.currentTime = Math.max(0, Math.min(videoEl.value.duration || 0, videoEl.value.currentTime + delta))
  playerStore.pendingSeek = null
})

function togglePlay() {
  if (!videoEl.value) return
  videoEl.value.paused ? videoEl.value.play() : videoEl.value.pause()
}

function toggleMute() {
  if (!videoEl.value) return
  videoEl.value.muted = !videoEl.value.muted
  playerStore.isMuted = videoEl.value.muted
}

function setVolume(val) {
  if (!videoEl.value) return
  videoEl.value.volume = val / 100
  playerStore.volume   = val / 100
  playerStore.isMuted  = val === 0
}

function syncVolume() {
  volumeSlider.value   = Math.round((videoEl.value?.volume || 0) * 100)
  playerStore.volume   = videoEl.value?.volume || 0
}

function onTimeUpdate() {
  if (!videoEl.value) return
  playerStore.currentTime = videoEl.value.currentTime
  progressPct.value = videoEl.value.duration
    ? (videoEl.value.currentTime / videoEl.value.duration) * 100
    : 0
}

function onMetadata() {
  if (!videoEl.value) return
  playerStore.duration = videoEl.value.duration
}

function seek(e) {
  if (!videoEl.value) return
  const rect = e.currentTarget.getBoundingClientRect()
  const ratio = (e.clientX - rect.left) / rect.width
  videoEl.value.currentTime = ratio * (videoEl.value.duration || 0)
}

function enterFullscreen() {
  videoEl.value?.requestFullscreen?.()
}

function showControls() {
  controlsVisible.value = true
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => { controlsVisible.value = false }, 3000)
}
function hideControls() {
  hideTimer = setTimeout(() => { controlsVisible.value = false }, 1000)
}

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60), sec = Math.floor(s % 60)
  return `${m}:${String(sec).padStart(2, '0')}`
}

onUnmounted(() => clearTimeout(hideTimer))

// Expose video element for external use
defineExpose({ videoEl })
</script>

<style scoped>
.player-wrap {
  position: relative;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 16/9;
}
.video-el { width: 100%; height: 100%; display: block; }
.controls {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
  padding: 40px 12px 10px;
}
.progress-wrap { cursor: pointer; padding: 6px 0; margin-bottom: 6px; }
.progress-bg {
  height: 4px; background: rgba(255,255,255,0.3); border-radius: 2px; position: relative;
}
.progress-fill {
  height: 100%; background: #409EFF; border-radius: 2px;
  transition: width 0.1s linear;
}
.control-row { display: flex; align-items: center; justify-content: space-between; }
.ctrl-left { display: flex; align-items: center; gap: 8px; }
.ctrl-right { display: flex; align-items: center; gap: 8px; }
.time-display { color: #fff; font-size: 12px; white-space: nowrap; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

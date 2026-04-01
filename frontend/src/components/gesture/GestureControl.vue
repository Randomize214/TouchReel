<template>
  <div class="gesture-panel" :class="{ active: isEnabled }">
    <!-- Header -->
    <div class="gesture-header">
      <span class="gesture-title">
        <el-icon><Camera /></el-icon>
        手势控制
      </span>
      <el-switch
        v-model="isEnabled"
        :loading="isInitializing"
        active-text="开"
        inactive-text="关"
        size="small"
        @change="toggleGestureControl"
      />
    </div>

    <!-- Camera preview (shown when enabled) -->
    <div v-show="isEnabled" class="camera-preview">
      <video ref="webcamRef" autoplay muted playsinline class="webcam-video" />
      <div v-if="isInitializing" class="init-overlay">
        <el-icon class="is-loading" size="24"><Loading /></el-icon>
        <p>正在加载AI模型...</p>
      </div>
      <div class="gesture-badge" v-if="isReady && lastGesture !== 'None'">
        <el-tag type="success" size="small">{{ lastGesture }}</el-tag>
        <span class="gesture-hint">{{ gestureHints[lastGesture] || '' }}</span>
      </div>
    </div>

    <!-- Gesture guide (collapsible) -->
    <el-collapse v-model="showGuide" class="gesture-guide">
      <el-collapse-item name="guide" title="手势指南">
        <div class="guide-list">
          <div v-for="(hint, gesture) in gestureHints" :key="gesture" class="guide-item">
            <strong>{{ gesture }}</strong>
            <span>{{ hint }}</span>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { usePlayerStore } from '@/stores/player'

const emit = defineEmits(['like', 'favorite'])

const playerStore    = usePlayerStore()
const isEnabled      = ref(false)
const isInitializing = ref(false)
const isReady        = ref(false)
const lastGesture    = ref('None')
const webcamRef      = ref(null)
const showGuide      = ref([])

let gestureRecognizer = null
let mediaStream       = null
let animFrameId       = null
let lastActionTime    = 0
const ACTION_COOLDOWN = 1500

const gestureHints = {
  'Thumb_Up':    '播放 / 暂停',
  'Thumb_Down':  '静音 / 取消静音',
  'Open_Palm':   '快进 +10秒',
  'Closed_Fist': '后退 -10秒',
  'Victory':     '点赞视频',
  'Pointing_Up': '音量 +10%',
  'ILoveYou':    '添加收藏',
}

const gestureActions = {
  'Thumb_Up':    () => playerStore.dispatchGestureAction('togglePlay'),
  'Thumb_Down':  () => playerStore.dispatchGestureAction('toggleMute'),
  'Open_Palm':   () => playerStore.dispatchSeek(+10),
  'Closed_Fist': () => playerStore.dispatchSeek(-10),
  'Victory':     () => emit('like'),
  'Pointing_Up': () => playerStore.dispatchGestureAction('volumeUp'),
  'ILoveYou':    () => emit('favorite'),
}

async function initMediaPipe() {
  isInitializing.value = true
  try {
    const { FilesetResolver, GestureRecognizer } = await import('@mediapipe/tasks-vision')
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
    )
    gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
        delegate: 'GPU',
      },
      runningMode:  'VIDEO',
      numHands:     1,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence:  0.6,
      minTrackingConfidence:      0.5,
    })
    isReady.value = true
  } catch (err) {
    console.error('MediaPipe init error:', err)
    ElMessage.error('手势识别模型加载失败')
    isEnabled.value = false
    throw err
  } finally {
    isInitializing.value = false
  }
}

async function startCamera() {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' } })
    webcamRef.value.srcObject = mediaStream
    await webcamRef.value.play()
  } catch (err) {
    console.error('Camera error:', err)
    ElMessage.error('摄像头访问被拒绝，请允许摄像头权限')
    isEnabled.value = false
    throw err
  }
}

function stopCamera() {
  if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null }
  if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null }
  if (webcamRef.value) webcamRef.value.srcObject = null
}

function recognitionLoop() {
  if (!isEnabled.value || !gestureRecognizer || !webcamRef.value || webcamRef.value.readyState < 2) {
    animFrameId = requestAnimationFrame(recognitionLoop)
    return
  }
  const now = performance.now()
  try {
    const result = gestureRecognizer.recognizeForVideo(webcamRef.value, now)
    if (result.gestures?.length > 0) {
      const top = result.gestures[0][0]
      lastGesture.value = top.categoryName

      if (
        top.categoryName !== 'None'
        && top.score > 0.75
        && now - lastActionTime > ACTION_COOLDOWN
      ) {
        const action = gestureActions[top.categoryName]
        if (action) {
          action()
          lastActionTime = now
        }
      }
    } else {
      lastGesture.value = 'None'
    }
  } catch {}
  animFrameId = requestAnimationFrame(recognitionLoop)
}

async function toggleGestureControl(val) {
  if (val) {
    try {
      if (!isReady.value) await initMediaPipe()
      await startCamera()
      recognitionLoop()
    } catch {
      isEnabled.value = false
    }
  } else {
    stopCamera()
    lastGesture.value = 'None'
  }
}

onUnmounted(() => {
  isEnabled.value = false
  stopCamera()
  if (gestureRecognizer) {
    try { gestureRecognizer.close() } catch {}
    gestureRecognizer = null
  }
})
</script>

<style scoped>
.gesture-panel {
  width: 260px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 20px rgba(0,0,0,0.12);
  overflow: hidden;
  border: 2px solid transparent;
  transition: border-color 0.3s;
}
.gesture-panel.active {
  border-color: #409EFF;
}
.gesture-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}
.gesture-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #333;
}
.camera-preview {
  position: relative;
  background: #111;
}
.webcam-video {
  width: 100%;
  display: block;
  border-radius: 0;
  transform: scaleX(-1); /* mirror */
}
.init-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.7);
  color: #fff;
  gap: 8px;
  font-size: 13px;
}
.gesture-badge {
  position: absolute;
  bottom: 8px;
  left: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.gesture-hint {
  font-size: 11px;
  color: #fff;
  background: rgba(0,0,0,0.6);
  padding: 2px 6px;
  border-radius: 4px;
}
.gesture-guide {
  border-top: 1px solid #eee;
}
.guide-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.guide-item {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  padding: 2px 0;
  color: #555;
}
.guide-item strong {
  color: #333;
}
</style>

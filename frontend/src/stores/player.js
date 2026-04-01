import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePlayerStore = defineStore('player', () => {
  const isPlaying   = ref(false)
  const isMuted     = ref(false)
  const volume      = ref(1.0)
  const currentTime = ref(0)
  const duration    = ref(0)

  // Gesture bridge: VideoPlayer watches these and acts
  const pendingAction = ref(null)  // 'togglePlay' | 'toggleMute' | 'volumeUp' | 'volumeDown'
  const pendingSeek   = ref(null)  // number (seconds delta)

  function dispatchGestureAction(action) {
    pendingAction.value = action
  }

  function dispatchSeek(delta) {
    pendingSeek.value = delta
  }

  return { isPlaying, isMuted, volume, currentTime, duration, pendingAction, pendingSeek, dispatchGestureAction, dispatchSeek }
})

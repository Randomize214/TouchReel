<template>
  <div>
    <slot />
    <div ref="sentinel" class="sentinel" />
    <div v-if="loading" class="loading-wrap">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>
    <div v-if="!hasMore && !loading" class="no-more">没有更多内容了</div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  hasMore:  { type: Boolean, default: true },
  loading:  { type: Boolean, default: false },
})
const emit = defineEmits(['load-more'])
const sentinel = ref(null)
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && props.hasMore && !props.loading) {
      emit('load-more')
    }
  }, { rootMargin: '300px' })
  if (sentinel.value) observer.observe(sentinel.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<style scoped>
.sentinel { height: 1px; }
.loading-wrap { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 24px; color: #999; }
.no-more { text-align: center; padding: 16px; color: #bbb; font-size: 13px; }
</style>

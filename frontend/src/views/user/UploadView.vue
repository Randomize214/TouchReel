<template>
  <div class="page-container" style="max-width: 700px; margin: 0 auto;">
    <h2 class="section-title">上传视频</h2>
    <el-card>
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <!-- Video file -->
        <el-form-item label="文件上传">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            accept="video/*"
            drag
            @change="onVideoChange"
          >
            <el-icon size="40"><Upload /></el-icon>
            <p>点击此处或拖拽上传</p>
            <template #tip><p style="color:#999;font-size:12px">最大500MB，支持MP4、WebM、MOV等格式</p></template>
          </el-upload>
        </el-form-item>

        <!-- Thumbnail -->
        <el-form-item label="视频封面 (optional)">
          <el-upload :auto-upload="false" :limit="1" accept="image/*" @change="onThumbChange">
            <el-button size="small">上传封面图</el-button>
          </el-upload>
        </el-form-item>

        <el-form-item label="视频标题" prop="title">
          <el-input v-model="form.title" maxlength="255" show-word-limit placeholder="视频名称" />
        </el-form-item>

        <el-form-item label="视频简介">
          <el-input v-model="form.description" type="textarea" :rows="4" maxlength="2000" show-word-limit placeholder="请输入视频简介" />
        </el-form-item>

        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="vue, 教程, 编程" />
        </el-form-item>

        <!-- Upload progress -->
        <el-progress v-if="uploadProgress > 0 && uploadProgress < 100" :percentage="uploadProgress" style="margin-bottom:16px" />

        <el-button type="primary" :loading="uploading" @click="submit" style="width:100%">
          {{ uploading ? `上传进度 ${uploadProgress}%...` : '上传文件' }}
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as videosApi from '@/api/videos'

const router   = useRouter()
const formRef  = ref(null)
const uploading = ref(false)
const uploadProgress = ref(0)
let videoFile  = null
let thumbFile  = null

const form  = reactive({ title: '', description: '', tags: '' })
const rules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }] }

function onVideoChange(f) { if (f?.raw) videoFile = f.raw }
function onThumbChange(f) { if (f?.raw) thumbFile = f.raw }

async function submit() {
  if (!await formRef.value.validate().catch(() => false)) return

  // Fallback: read directly from upload component's file list
  if (!videoFile) {
    const list = uploadRef.value?.uploadFiles
    if (list?.length) videoFile = list[0].raw
  }

  if (!videoFile) { ElMessage.warning('请上传视频'); return }

  uploading.value     = true
  uploadProgress.value = 0

  const fd = new FormData()
  fd.append('video',       videoFile)
  fd.append('title',       form.title)
  fd.append('description', form.description)
  fd.append('tags',        form.tags)
  if (thumbFile) fd.append('thumbnail', thumbFile)

  try {
    await videosApi.uploadVideo(fd, {
      onUploadProgress: (e) => {
        uploadProgress.value = Math.round((e.loaded / e.total) * 100)
      },
    })
    ElMessage.success('视频上传成功！审核通过后将展示在首页')
    router.push('/my-videos')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Upload failed')
  } finally {
    uploading.value     = false
    uploadProgress.value = 0
  }
}
</script>

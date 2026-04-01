<template>
  <div class="page-container" style="max-width: 600px; margin: 0 auto;">
    <h2 class="section-title">编辑资料</h2>
    <el-card>
      <!-- Avatar upload -->
      <div class="avatar-section">
        <el-avatar :size="80" :src="previewAvatar || auth.user?.avatar_url || undefined" class="avatar-preview">
          {{ auth.user?.username?.[0]?.toUpperCase() }}
        </el-avatar>
        <el-upload :auto-upload="false" accept="image/*" :limit="1" @change="onAvatarChange" style="margin-top:10px">
          <el-button size="small">更换头像</el-button>
        </el-upload>
        <el-button v-if="avatarFile" type="primary" size="small" :loading="savingAvatar" @click="saveAvatar">上传头像</el-button>
      </div>

      <el-divider />

      <el-form :model="form" ref="formRef" label-position="top" @submit.prevent="saveProfile">
        <el-form-item label="用户名" :rules="[{required:true,min:3,message:'用户名不能为空'}]">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input v-model="form.bio" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="介绍一下自己..." />
        </el-form-item>
        <el-button type="primary" native-type="submit" :loading="saving">保存修改</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage }   from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import * as usersApi    from '@/api/users'

const auth    = useAuthStore()
const formRef = ref(null)
const saving  = ref(false)
const savingAvatar = ref(false)
const avatarFile   = ref(null)
const previewAvatar = ref(null)
const form = reactive({ username: '', bio: '' })

onMounted(async () => {
  await auth.fetchMe()
  form.username = auth.user?.username || ''
  form.bio      = auth.user?.bio      || ''
})

function onAvatarChange(f) {
  avatarFile.value    = f.raw
  previewAvatar.value = URL.createObjectURL(f.raw)
}

async function saveAvatar() {
  savingAvatar.value = true
  try {
    const fd = new FormData()
    fd.append('avatar', avatarFile.value)
    await usersApi.uploadAvatar(fd)
    await auth.fetchMe()
    previewAvatar.value = null
    avatarFile.value    = null
    ElMessage.success('头像已更新')
  } catch { ElMessage.error('头像上传失败') }
  finally  { savingAvatar.value = false }
}

async function saveProfile() {
  saving.value = true
  try {
    await usersApi.updateMe({ username: form.username, bio: form.bio })
    await auth.fetchMe()
    ElMessage.success('资料已保存')
  } catch (err) { ElMessage.error(err.response?.data?.message || '更新失败') }
  finally        { saving.value = false }
}
</script>

<style scoped>
.avatar-section { display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:8px; }
</style>

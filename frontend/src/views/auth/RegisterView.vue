<template>
  <div>
    <div class="form-title-eng">Sign Up</div>
    <h2 class="form-title">注册</h2>
    <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent="handleRegister">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" placeholder="你的昵称" size="large" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" type="email" placeholder="你的邮箱" size="large" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="最少6位" size="large" show-password />
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" size="large" style="width:100%;margin-top:8px">
        注册
      </el-button>
    </el-form>
    <p class="form-footer">
      已有账户？ <router-link to="/login">登录</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router  = useRouter()
const auth    = useAuthStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ username: '', email: '', password: '' })
const rules = {
  username: [{ required: true, min: 3, max: 50, message: '用户名需3-50个字符', trigger: 'blur' }],
  email:    [{ required: true, type: 'email', message: '请输入有效邮箱', trigger: 'blur' }],
  password: [{ required: true, min: 6, message: '密码至少6位', trigger: 'blur' }],
}

async function handleRegister() {
  if (!await formRef.value.validate().catch(() => false)) return
  loading.value = true
  try {
    await auth.register(form)
    router.push('/')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-title-eng {
  font-size: 16px;
  font-weight: bolder;
  color: #F6D15C;
  text-align: center;
  letter-spacing: 83%;
  line-height: 85%;
  margin-bottom: -32px;
}
.form-title { 
  font-size: 32px; 
  font-weight: 600; 
  margin-bottom: 20px; 
  text-align: center; 
}
.form-footer { 
  text-align: center; 
  margin-top: 16px; 
  color: #666; 
  font-size: 14px; 
}
.form-footer a { 
  color: #409EFF; 
}
</style>

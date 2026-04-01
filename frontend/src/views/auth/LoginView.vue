<template>
  <div>
    <div class="form-title-eng">Sign In</div>
    <div class="form-title">登　录</div>
    <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent="handleLogin">
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" type="email" placeholder="XX@XXX.com" size="large" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="••••••••" size="large" show-password />
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" size="large" style="width:100%;margin-top:8px">
        登录
      </el-button>
    </el-form>
    <p class="form-footer">
      没有账户？ <router-link to="/register">注册</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router  = useRouter()
const route   = useRoute()
const auth    = useAuthStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ email: '', password: '' })
const rules = {
  email:    [{ required: true, type: 'email', message: '请输入邮箱！', trigger: 'blur' }],
  password: [{ required: true, min: 6, message: '请输入密码！', trigger: 'blur' }],
}

async function handleLogin() {
  if (!await formRef.value.validate().catch(() => false)) return
  loading.value = true
  try {
    await auth.login(form)
    const redirect = route.query.redirect || (auth.isAdmin ? '/admin' : '/')
    router.push(redirect)
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-title { 
  font-size: 32px; 
  font-weight: 600; 
  margin-bottom: 20px; 
  text-align: center; 
}
.form-title-eng {
  font-size: 16px;
  font-weight: bolder;
  color: #F6D15C;
  text-align: center;
  letter-spacing: 83%;
  line-height: 85%;
  margin-bottom: -32px;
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

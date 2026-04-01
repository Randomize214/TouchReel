<template>
  <div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <h2 style="font-size:22px;font-weight:700">用户管理</h2>
      <div style="display:flex;gap:10px">
        <el-input v-model="search" placeholder="搜索用户名或邮箱..." clearable style="width:260px" @input="debouncedFetch" />
        <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width:140px" @change="fetchUsers">
          <el-option label="正常"   value="active" />
          <el-option label="禁用" value="disabled" />
        </el-select>
      </div>
    </div>

    <el-table :data="users" v-loading="loading" style="width:100%">
      <el-table-column type="index" width="60" />
      <el-table-column label="用户名" prop="username" />
      <el-table-column label="邮箱"    prop="email" show-overflow-tooltip />
      <el-table-column label="角色"     width="90">
        <template #default="{ row }">
          <el-tag :type="row.role === 'admin' ? 'danger' : 'info'" size="small">{{ row.role }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'active' ? 'success' : 'warning'" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" width="120">
        <template #default="{ row }">{{ new Date(row.created_at).toLocaleDateString() }}</template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button
            v-if="row.role !== 'admin'"
            link size="small"
            :type="row.status === 'active' ? 'warning' : 'success'"
            @click="toggleStatus(row)"
          >
            {{ row.status === 'active' ? '禁用' : '启用' }}
          </el-button>
          <el-popconfirm v-if="row.role !== 'admin'" title="确定删除该用户？其所有数据将被清除" @confirm="deleteUser(row.id)">
            <template #reference>
              <el-button link size="small" type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div style="margin-top:16px;display:flex;justify-content:flex-end">
      <el-pagination
        v-model:current-page="page"
        :page-size="20"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="fetchUsers"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage }  from 'element-plus'
import * as adminApi  from '@/api/admin'

const users        = ref([])
const loading      = ref(false)
const search       = ref('')
const statusFilter = ref('')
const page         = ref(1)
const total        = ref(0)
let debounceTimer  = null

onMounted(() => fetchUsers())

async function fetchUsers() {
  loading.value = true
  try {
    const { data } = await adminApi.getUsers({ page: page.value, limit: 20, search: search.value, status: statusFilter.value })
    users.value = data.data.items
    total.value = data.data.total
  } catch { ElMessage.error('加载用户失败') }
  finally  { loading.value = false }
}

function debouncedFetch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(fetchUsers, 400)
}

async function toggleStatus(user) {
  const newStatus = user.status === 'active' ? 'disabled' : 'active'
  try {
    await adminApi.setUserStatus(user.id, newStatus)
    user.status = newStatus
    ElMessage.success(newStatus === 'active' ? '用户已启用' : '用户已禁用')
  } catch { ElMessage.error('更新状态失败') }
}

async function deleteUser(id) {
  try {
    await adminApi.deleteUser(id)
    users.value = users.value.filter(u => u.id !== id)
    total.value--
    ElMessage.success('用户已删除')
  } catch { ElMessage.error('删除失败') }
}
</script>

<template>
  <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:16px">
    <el-result icon="warning" title="404" sub-title="Page not found">
      <template #extra>
        <router-link to="/"><el-button type="primary">返回首页</el-button></router-link>
      </template>
    </el-result>
  </div>
</template>

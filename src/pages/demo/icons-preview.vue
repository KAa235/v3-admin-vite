<template>
  <div class="icon-list">
    <h2>Element Plus Icons</h2>
    <div class="icons-grid">
      <div v-for="(icon, name) in icons" :key="name" class="icon-item">
        <el-icon><component :is="icon" /></el-icon>
        <span>{{ name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as ElementPlusIconsVue from "@element-plus/icons-vue"

const icons = ElementPlusIconsVue
</script>

<style scoped>
.icon-list {
  padding: 20px;
}

.icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 4px;
}

.icon-item .el-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.icon-item span {
  font-size: 12px;
  text-align: center;
  word-break: break-all;
}
</style>
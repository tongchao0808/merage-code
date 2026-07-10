<template>
  <div class="action-bar-wrapper" :style="{ left: isCollapse ? '74px' : '220px' }">
    <div class="action-content">
      <div class="left-content">
        <slot name="left"></slot>
      </div>
      <div class="right-actions">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import useAppStore from '@/store/modules/app'

const appStore = useAppStore()

// 把计算折叠状态的逻辑封装在组件内部，父页面就不用再写了
const isCollapse = computed(() => !appStore.sidebar.opened)
</script>

<style scoped lang="scss">
.action-bar-wrapper {
  position: fixed;
  bottom: 16px;
  right: 20px;
  height: 56px;
  border-radius: 12px;
  border: 1px solid #FFF;
  background: #FAFAFA;
  z-index: 100;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
  transition: left 0.28s;
}

.action-content {
  height: 100%;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between; /* 让左右插槽分居两端 */
}

/* 右侧按钮组样式统一管理 */
.right-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  /* 如果左侧没有内容，利用 margin-left: auto 把按钮推到最右边 */
  margin-left: auto;
}
</style>

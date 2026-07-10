<template>
  <div class="custom-card">
    <div class="card-header">
      <div class="flex justify-between items-center">
        <span class="">数据预览</span>
        <div class="flex items-center gap-2">
          <span class="text-xs" style="color: rgba(255, 255, 255, 0.5)">显示前20行</span>
          <el-button
            :icon="collapsed ? ArrowDown : ArrowUp"
            link
            @click="$emit('update:collapsed', !collapsed)"
          
          >
            {{ collapsed ? '展开' : '折叠' }}
          </el-button>
        </div>
      </div>
    </div>
    <div class="card-body">
      <el-collapse-transition>
        <div v-show="!collapsed" class="overflow-x-auto">
          <DataPreview
            v-if="fileUrl"
            :file-url="fileUrl"
            :limit="20"
            :max-height="400"
          />
        </div>
      </el-collapse-transition>
    </div>
  </div>
</template>

<script setup>
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import DataPreview from '@/components/DataPreview/index.vue'

defineProps({
  fileUrl: String,
  collapsed: Boolean
})

defineEmits(['update:collapsed'])
</script>

<style scoped>
.custom-card {
  border-radius: 12px;
  border: 1px solid #FFF;
background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.card-header {
  padding: 18px 20px;
  font-weight: 500;
  font-size: 16px;
}

.card-body {
  padding: 20px;
}
</style>

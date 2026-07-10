<template>
  <div class="model-selector" v-loading="loading" style="border-radius: 8px; border: 1px solid rgba(0, 0, 0, 0.15)">
    <div class="container-header">
      <span class="text-black font-medium">选择模型</span>
    </div>
    <div class="container-content">
      <el-select
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        placeholder="选择已经训练好的模型..."
        class="w-full"
        size="large"
        @change="$emit('change', $event)"
      >
        <el-option
          v-for="model in models"
          :key="model.id"
          :label="`${model.modelId} - ${model.targetColumn}`"
          :value="model.id"
        >
          <div class="flex justify-between items-center">
            <span>{{ model.modelName }}</span>
            <span class="text-xs text-black/50">目标列: {{ model.targetColumn }}</span>
          </div>
        </el-option>
      </el-select>
    </div>
  </div>
</template>

<script setup>
defineProps({
  models: {
    type: Array,
    required: true
  },
  modelValue: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['update:modelValue', 'change'])
</script>

<style scoped lang="scss">
.container-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.container-content {
  padding: 20px;
}
</style>

<template>
  <div class="model-management-container" v-loading="loading">
    <div class="management-header flex items-center justify-between">
      <span class="text-black text-lg font-medium">模型管理</span>
      <el-button type="primary" plain @click="$emit('reload')">刷新</el-button>
    </div>

    <el-table :data="modelList" class="custom-table" stripe style="width: 100%">
      <el-table-column prop="modelName" label="模型名称" min-width="180" />
      <el-table-column prop="modelId" label="模型ID" min-width="100" />
      <el-table-column prop="algorithm" label="算法类型" min-width="120" />
      <el-table-column label="状态" min-width="100">
        <template #default="{ row }">
          <div
            v-if="row.status === 'trained'"
            class="status-tag status-completed"
          >
            <img
              src="@/assets/images/modelEvaluation_success.svg"
              alt="已完成"
              class="status-icon"
            />
            <span>已完成</span>
          </div>
          <div
            v-else-if="row.status === 'error'"
            class="status-tag status-failure"
          >
            <img
              src="@/assets/images/modelEvaluation_failure.svg"
              alt="失败"
              class="status-icon"
            />
            <span>失败</span>
          </div>
          <div v-else class="status-tag status-pending">
            <img
              src="@/assets/images/modelEvaluation_pending.svg"
              alt="进行中"
              class="status-icon"
            />
            <span>进行中</span>
          </div>
        </template>
      </el-table-column>
      <!-- <el-table-column prop="metricsAccuracy" label="准确率" min-width="100">
        <template #default="{ row }">
          {{ row.metricsAccuracy || '/' }}
        </template>
      </el-table-column>
      <el-table-column prop="metricsRecall" label="召回率" min-width="100">
        <template #default="{ row }">
          {{ row.metricsRecall || '/' }}
        </template>
      </el-table-column>
      <el-table-column prop="metricsF1" label="F1分数" min-width="100">
        <template #default="{ row }">
          {{ row.metricsF1 || '/' }}
        </template>
      </el-table-column>
      <el-table-column prop="metricsRocAuc" label="Auc值" min-width="100">
        <template #default="{ row }">
          {{ row.metricsRocAuc || '/' }}
        </template>
      </el-table-column> -->
      <el-table-column prop="createTime" label="创建时间" min-width="150" />
      <el-table-column label="操作" min-width="200" fixed="right">
        <template #default="{ row }">
          <button @click="$emit('view', row)" class="action-btn view-btn">
            <img
              src="@/assets/images/dataExploration-eye.svg"
              alt="查看"
              class="action-icon"
            />
            <span>查看</span>
          </button>
          <button @click="$emit('delete', row)" class="action-btn delete-btn">
            <img
              src="@/assets/images/dataExploration-del.svg"
              alt="删除"
              class="action-icon"
            />
            <span>删除</span>
          </button>
          <el-tooltip content="下载训练数据" placement="top">
            <button
              @click="$emit('download', row)"
              class="action-btn download-btn"
            >
              <el-icon class="action-icon"><Download /></el-icon>
              <span>下载</span>
            </button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-4 flex justify-end">
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="$emit('size-change', $event)"
        @current-change="$emit('page-change', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { Download } from "@element-plus/icons-vue";

defineProps({
  modelList: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  pagination: {
    type: Object,
    required: true,
  },
});

defineEmits(["view", "delete", "download", "page-change", "size-change"]);
</script>

<style scoped lang="scss">
.model-management-container {
  border-radius: 12px;

  border: 1px solid #fff;
  background: #fafafa;
  backdrop-filter: blur(8px);
  padding: 24px;
}

.management-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  margin-right: 8px;
  background: transparent;
  color: #4d6de4;
  .action-icon {
    width: 16px;
    height: 16px;
  }

  &:hover {
    opacity: 0.8;
  }
}

.view-btn {
  &:hover {
    background: rgba(49, 186, 255, 0.1);
  }
}

.delete-btn {
  color: #e9391d;

  &:hover {
    background: rgba(191, 29, 29, 0.1);
  }
}

.download-btn {
  &:hover {
    background: rgba(7, 207, 144, 0.1);
  }
}

.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-completed {
  color: #18c58e;
  background:
    linear-gradient(
      0deg,
      rgba(24, 197, 142, 0.15) 0%,
      rgba(24, 197, 142, 0.15) 100%
    ),
    #fff;
}

.status-failure {
  color: #de3010;
  background:
    linear-gradient(
      0deg,
      rgba(24, 197, 142, 0.15) 0%,
      rgba(24, 197, 142, 0.15) 100%
    ),
    #fff;
}

.status-pending {
  color: #31baff;
  background:
    linear-gradient(
      0deg,
      rgba(49, 186, 255, 0.15) 0%,
      rgba(49, 186, 255, 0.15) 100%
    ),
    #fff;
}

.status-icon {
  width: 12px;
  height: 12px;
}
</style>

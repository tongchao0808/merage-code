<template>
  <div class="p-5 min-h-[calc(100vh-100px)]">
    <!-- 模型管理列表 -->
    <ModelList
      v-if="!selectedModel"
      :model-list="modelList"
      :loading="loading"
      :pagination="pagination"
      @view="handleViewModel"
      @delete="handleDeleteModel"
      @download="handleDownloadModel"
      @page-change="handlePageChange"
      @size-change="handleSizeChange"
      @reload="fetchModelList"
    />

    <!-- 评估详情仪表盘 -->
    <div v-else>
      <el-button @click="backToList" type="primary" class="back-btn mb-4">
        <el-icon><Back /></el-icon>
        <span>返回列表</span>
      </el-button>

      <MetricCards :metrics="topMetrics" class="mb-5" />

      <div class="grid grid-cols-3 gap-5">
        <div class="col-span-2">
          <ModelChart
            v-model:active-chart="activeChart"
            :tabs="chartTabs"
            :chart-options="currentChartOptions"
          />
        </div>

        <ModelInfo :model-data="selectedModel" />
      </div>
    </div>
  </div>
</template>

<script setup name="ModelEvaluation">
import { ref, computed, onMounted, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Back } from "@element-plus/icons-vue";
import { downloadGet } from "@/utils/request";
import ModelList from "./components/ModelList.vue";
import MetricCards from "./components/MetricCards.vue";
import ModelChart from "./components/ModelChart.vue";
import ModelInfo from "./components/ModelInfo.vue";
import { useModelData } from "./composables/useModelData";
import { useModelMetrics } from "./composables/useModelMetrics";
import { useChartOptions } from "./composables/useChartOptions";

const {
  modelList,
  loading,
  pagination,
  fetchAlgorithmMap,
  fetchModelList,
  fetchModelDetail,
  deleteModel,
} = useModelData();

const { getMetricsByType } = useModelMetrics();
const { getROCOption, getFeatureImportanceOption, getConfusionMatrixOption } =
  useChartOptions();

const selectedModel = ref(null);
const activeChart = ref("feature");

const chartTabs = ref([
  { label: "ROC曲线", value: "roc" },
  { label: "特征重要性", value: "feature" },
  { label: "混淆矩阵", value: "confusion" },
]);

const topMetrics = computed(() => {
  if (!selectedModel.value) return [];
  return getMetricsByType(
    selectedModel.value.type,
    selectedModel.value.metrics,
  );
});

const currentChartOptions = computed(() => {
  if (!selectedModel.value) return {};

  switch (activeChart.value) {
    case "roc":
      return getROCOption(selectedModel.value);
    case "feature":
      return getFeatureImportanceOption(selectedModel.value);
    case "confusion":
      return getConfusionMatrixOption(selectedModel.value);
    default:
      return {};
  }
});

const handleViewModel = async (model) => {
  const detail = await fetchModelDetail(model);
  if (detail) {
    selectedModel.value = detail;
    activeChart.value = detail.taskType === "回归模型" ? "feature" : "roc";
    chartTabs.value =
      detail.taskType === "回归模型"
        ? [{ label: "特征重要性", value: "feature" }]
        : [
            { label: "ROC曲线", value: "roc" },
            { label: "特征重要性", value: "feature" },
            { label: "混淆矩阵", value: "confusion" },
          ];
  }
};

const backToList = () => {
  selectedModel.value = null;
};

const handleDeleteModel = (model) => {
  ElMessageBox.confirm("确定要删除该模型吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      const success = await deleteModel(model.id);
      if (success) {
        fetchModelList();
      }
    })
    .catch(() => {});
};

const handleDownloadModel = (model) => {
  if (!model.dataSource) {
    ElMessage.error("文件路径不存在");
    return;
  }

  // 从 URL 中提取文件名
  const urlParts = model.dataSource.split("/");
  const filename =
    urlParts[urlParts.length - 1] || model.modelName || "model_file";

  downloadGet(model.dataSource, filename);
};

const handlePageChange = (page) => {
  pagination.pageNum = page;
  fetchModelList();
};

const handleSizeChange = (size) => {
  pagination.pageSize = size;
  pagination.pageNum = 1;
  fetchModelList();
};

onMounted(async () => {
  await fetchAlgorithmMap();
  fetchModelList();
});
</script>

<style scoped lang="scss">
.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 8px;

  font-size: 14px;
}
</style>

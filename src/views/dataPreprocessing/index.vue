<template>
  <div class="data-preprocessing-container p-5 min-h-[calc(100vh-100px)]">
    <!-- 页面标题和操作栏 -->
    <div class="mb-5 flex items-center justify-between">
      <div class="text-2xl font-semibold">数据预处理</div>
      <div class="flex items-center gap-3">
        <!-- 步骤1：列表阶段 - 无操作按钮 -->

        <!-- 步骤2：配置阶段 - 显示返回、预览和应用按钮 -->
        <template v-if="currentStep === 2">
          <button
            @click="handleBackToList"
            class="back-btn flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
          >
            <el-icon><ArrowLeft /></el-icon>
            <span>返回</span>
          </button>
          <button
            @click="handlePreview"
            class="preview-btn flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
          >
            <img
              src="@/assets/images/dataExploration-eye-w.svg"
              alt="预览"
              class="w-5 h-5"
            />
            <span>预览1000行</span>
          </button>
          <button
            @click="handleApply"
            :disabled="loading"
            v-loading.fullscreen.lock="loading"
            class="apply-btn flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
          >
            <img
              src="@/assets/images/dataExploration-box.svg"
              alt="应用"
              class="w-5 h-5"
            />
            <span>应用预处理</span>
          </button>
        </template>
      </div>
    </div>

    <!-- 步骤1：数据探查列表 -->
    <div v-if="currentStep === 1" class="glass-card">
      <div class="card-header">
        <span class="font-medium">数据探查列表</span>
      </div>
      <div class="card-content">
        <el-table
          :data="probeList"
          v-loading="probeListLoading"
          style="width: 100%"
          class="custom-table"
          stripe
        >
          <el-table-column type="index" label="" width="50" />
          <el-table-column
            prop="dataName"
            label="数据集名称"
            min-width="200"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <svg-icon
                  icon-class="csv-icon"
                  class-name="csv-icon"
                ></svg-icon>
                <span>{{ row.fileName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="probeTime" label="探查时间" width="180" />
          <el-table-column prop="sampleNum" label="样本数" width="120" />
          <el-table-column prop="featureNum" label="特征数" width="120" />
          <el-table-column label="操作" width="300">
            <template #default="{ row }">
              <el-button link type="primary" @click="handlePreviewProbe(row)">
                <svg-icon icon-class="eye-view"></svg-icon>
                <span>预览</span>
              </el-button>
              <el-button link type="primary" @click="handleViewHistory(row)">
                <el-icon><Clock /></el-icon>
                <span>历史预处理</span>
              </el-button>
              <el-button link type="primary" @click="handleSelectProbe(row)">
                <svg-icon
                  icon-class="file-analytics"
                  class-name="action-icon"
                ></svg-icon>
                <span>开始预处理</span>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="probeQuery.pageNum"
            v-model:page-size="probeQuery.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="probeTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleProbeSizeChange"
            @current-change="handleProbePageChange"
          />
        </div>
      </div>
    </div>

    <!-- 主要内容区域 - 左右布局 -->
    <div v-if="currentStep === 2" class="grid grid-cols-[1fr_400px] gap-5 mb-5">
      <!-- 左侧：字段处理配置 -->
      <div class="glass-card">
        <div class="card-header">
          <span class="font-medium">字段处理配置</span>
        </div>
        <div class="card-content">
          <!-- <div class="text-xs text-red-400 mb-3 text-right">
            可以使用独热编码方法，仅作参考
          </div> -->

          <el-table
            :data="fieldConfigs"
            style="width: 100%"
            class="custom-table"
            max-height="800"
          >
            <el-table-column prop="fieldName" label="字段名" min-width="150" />
            <el-table-column prop="dataType" label="数据类型" min-width="120">
              <template #default="{ row }">
                <span
                  :class="[
                    'data-type-badge',
                    row.dataType === '数值' ? 'numeric-type' : 'category-type',
                  ]"
                >
                  {{ row.dataType }}
                </span>
              </template>
            </el-table-column>
            <el-table-column
              prop="missingRate"
              label="缺失率"
              min-width="100"
            />
            <el-table-column label="补缺失值" min-width="100" align="center">
              <template #default="{ row }">
                <el-checkbox
                  v-model="row.fillMissing"
                  :disabled="row.missingRate === '0%'"
                />
              </template>
            </el-table-column>
            <el-table-column label="归一化" min-width="100" align="center">
              <template #default="{ row }">
                <el-checkbox
                  v-model="row.normalize"
                  :disabled="row.dataType !== '数值'"
                />
              </template>
            </el-table-column>
            <el-table-column label="独热编码" min-width="100" align="center">
              <template #default="{ row }">
                <el-checkbox
                  v-model="row.oneHotEncode"
                  :disabled="row.dataType !== '类别'"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 右侧：全局设置和高级配置 -->
      <div class="flex flex-col gap-5">
        <!-- 全局设置 -->
        <div class="glass-card">
          <div class="card-header">
            <span class="font-medium">全局设置</span>
          </div>
          <div class="card-content">
            <div class="flex flex-col gap-4">
              <!-- 自动补缺失值 -->
              <div
                class="flex items-center justify-between p-4 rounded-lg setting-item"
              >
                <div>
                  <div class="text-sm font-medium mb-1">自动补缺失值</div>
                  <div class="text-xs text-gray-300">
                    数值→中位数，类别→众数
                  </div>
                </div>
                <el-switch
                  v-model="globalSettings.autoFillMissing"
                  inline-prompt
                  active-text="开启"
                  inactive-text="禁用"
                  size="large"
                />
              </div>

              <!-- 数据归一化 -->
              <div
                class="flex items-center justify-between p-4 rounded-lg setting-item"
              >
                <div>
                  <div class="text-sm font-medium mb-1">数据归一化</div>
                  <div class="text-xs text-gray-300">
                    数值字段使用XXXXXX标准化
                  </div>
                </div>
                <el-switch
                  v-model="globalSettings.normalize"
                  inline-prompt
                  active-text="开启"
                  inactive-text="禁用"
                  size="large"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 高级配置 -->
        <div class="glass-card">
          <div class="card-header flex justify-between items-center">
            <span class="font-medium">高级配置</span>
            <button
              @click="advancedExpanded = !advancedExpanded"
              class="hover:opacity-80 transition-opacity flex items-center gap-1"
            >
              <span class="text-sm">{{
                advancedExpanded ? "收起" : "展开"
              }}</span>
              <el-icon>
                <component :is="advancedExpanded ? ArrowUp : ArrowDown" />
              </el-icon>
            </button>
          </div>

          <el-collapse-transition>
            <div v-show="advancedExpanded" class="card-content">
              <div class="flex flex-col gap-5">
                <!-- 排除列设置 -->
                <div>
                  <div class="text-sm font-medium mb-3">排除列设置</div>
                  <el-select
                    v-model="advancedConfig.excludeColumns"
                    multiple
                    filterable
                    placeholder="选择需要排除的列"
                    clearable
                    class="w-full"
                    :disabled="strategyConfirmed"
                  >
                    <el-option
                      v-for="field in fieldConfigs"
                      :key="field.fieldName"
                      :label="field.fieldName"
                      :value="field.fieldName"
                    />
                  </el-select>
                  <div class="text-xs text-gray-300 mt-2">
                    选择需要从处理中排除的列
                  </div>
                </div>

                <!-- 自定义缺失填补策略 -->
                <div>
                  <div
                    class="text-sm font-medium mb-3 flex items-center justify-between"
                  >
                    <span>中位数/众数填充策略</span>
                    <button
                      v-if="strategyConfirmed"
                      @click="cancelConfirmStrategy"
                      class="text-xs text-blue-500 hover:opacity-80"
                    >
                      重新编辑
                    </button>
                  </div>

                  <!-- 未确认状态：可编辑的策略配置 -->
                  <template v-if="!strategyConfirmed">
                    <div
                      v-for="(config, index) in strategyConfigs"
                      :key="config.id"
                      class="strategy-config-item mb-4 p-4 rounded-lg border border-gray-200"
                    >
                      <div class="flex items-start justify-between mb-3">
                        <div class="text-sm text-gray-600">
                          策略 {{ index + 1 }}
                        </div>
                        <button
                          v-if="strategyConfigs.length > 1"
                          @click="removeStrategyConfig(index)"
                          class="text-red-500 hover:opacity-80"
                        >
                          <el-icon><Delete /></el-icon>
                        </button>
                      </div>

                      <div class="flex flex-col gap-3">
                        <!-- 应用列 -->
                        <div>
                          <div class="text-xs text-gray-500 mb-2">应用列</div>
                          <el-select
                            v-model="config.columns"
                            multiple
                            filterable
                            placeholder="选择应用列"
                            class="w-full"
                            collapse-tags
                            collapse-tags-tooltip
                          >
                            <el-option
                              v-for="col in getAvailableColumnsForConfig(
                                config,
                              )"
                              :key="col"
                              :label="col"
                              :value="col"
                            >
                              <div class="flex items-center">
                                <el-checkbox
                                  :model-value="config.columns.includes(col)"
                                  @change="() => {}"
                                />
                                <span class="pl-[4px]">{{ col }}</span>
                              </div>
                            </el-option>
                          </el-select>
                        </div>

                        <!-- 策略 -->
                        <div>
                          <div class="text-xs text-gray-500 mb-2">策略</div>
                          <el-select
                            v-model="config.strategy"
                            placeholder="选择策略"
                            class="w-full"
                          >
                            <el-option
                              v-for="option in getAvailableStrategiesForConfig(
                                config,
                              )"
                              :key="option.value"
                              :label="option.label"
                              :value="option.value"
                            />
                          </el-select>
                        </div>
                      </div>
                    </div>

                    <!-- 操作按钮 -->
                    <div class="flex gap-3">
                      <button
                        @click="addStrategyConfig"
                        class="flex-1 py-2 border-2 border-dashed border-blue-400 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <el-icon><Plus /></el-icon>
                        <span>添加策略</span>
                      </button>
                      <button
                        @click="confirmStrategy"
                        class="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        确认策略
                      </button>
                    </div>
                  </template>

                  <!-- 已确认状态：只读展示 -->
                  <template v-else>
                    <div class="space-y-3">
                      <div
                        v-for="(config, index) in strategyConfigs.filter(
                          (c) => c.columns.length > 0 && c.strategy,
                        )"
                        :key="config.id"
                        class="strategy-display-item p-4 rounded-lg bg-gray-50"
                      >
                        <div class="text-sm font-medium mb-2">
                          {{ getStrategyLabel(config.strategy) }}
                        </div>
                        <div class="flex flex-wrap gap-2">
                          <span
                            v-for="col in config.columns"
                            :key="col"
                            class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                          >
                            {{ col }}
                          </span>
                        </div>
                      </div>

                      <div
                        v-if="
                          strategyConfigs.every(
                            (c) => c.columns.length === 0 || !c.strategy,
                          )
                        "
                        class="text-sm text-gray-500 text-center py-4"
                      >
                        无策略配置
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </el-collapse-transition>
        </div>
      </div>
    </div>

    <!-- 预览对话框 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="数据预览（前1000行）"
      width="90%"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <DataPreview
        v-if="previewDialogVisible"
        :file-url="previewFileUrl"
        :limit="0"
        :max-height="600"
      />
      <template #footer>
        <el-button @click="previewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 历史预处理对话框 -->
    <el-dialog
      v-model="historyDialogVisible"
      :title="`<${currentHistoryFileName}>历史预处理数据`"
      width="90%"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="mb-4">
        <el-select
          v-model="selectedHistoryId"
          placeholder="请选择预处理记录"
          class="w-full"
          @change="handleHistoryChange"
          v-loading="historyLoading"
        >
          <el-option
            v-for="item in historyList"
            :key="item.id"
            :label="item.pretreatmentName"
            :value="item.id"
          >
            <div class="flex justify-between items-center">
              <span>{{ item.pretreatmentName }}</span>
              <span class="text-xs text-gray-400 ml-2">{{
                item.pretreatmentTime
              }}</span>
            </div>
          </el-option>
        </el-select>
      </div>

      <DataPreview
        v-if="historyDialogVisible && historyPreviewUrl"
        :file-url="historyPreviewUrl"
        :max-height="400"
      />

      <div
        v-if="!historyPreviewUrl && !historyLoading"
        class="text-center text-gray-400 py-10"
      >
        请选择预处理记录查看数据
      </div>
    </el-dialog>

    <!-- 步骤3：数据对比预览 -->
    <div v-if="currentStep === 3" class="glass-card">
      <div class="card-header">
        <div class="">
          <span class="font-medium">数据详情</span>

          <!-- Tab 切换 -->
          <div class="data-tab-wrapper w-[240px] mt-[15px]">
            <div
              :class="[
                'data-tab-item',
                { active: activeDataTab === 'original' },
              ]"
              @click="activeDataTab = 'original'"
            >
              原始数据
            </div>
            <div
              :class="[
                'data-tab-item',
                { active: activeDataTab === 'processed' },
              ]"
              @click="activeDataTab = 'processed'"
            >
              处理后数据
            </div>
          </div>
        </div>
      </div>
      <div class="card-content">
        <!-- 原始数据 -->
        <div v-show="activeDataTab === 'original'">
          <DataPreview
            v-if="originalDataUrl"
            :file-url="originalDataUrl"
            :limit="100"
            max-height="calc(100vh - 360px)"
          />
        </div>

        <!-- 处理后数据 -->
        <div v-show="activeDataTab === 'processed'">
          <DataPreview
            v-if="processedDataUrl"
            :file-url="processedDataUrl"
            :limit="100"
            max-height="calc(100vh - 360px)"
          />
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <ActionBar v-if="currentStep === 3">
      <el-button @click="handleBackToConfig">
        <el-icon><ArrowLeft /></el-icon>
        返回配置
      </el-button>
      <el-button type="primary" @click="handleNextStep">
        <svg-icon icon-class="atom" class-name="icon-class"></svg-icon>
        下一步，模型训练
      </el-button>
    </ActionBar>
  </div>
</template>

<script setup name="DataPreprocessing">
import { ref, reactive, onMounted, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  ArrowDown,
  ArrowUp,
  QuestionFilled,
  Delete,
  Plus,
  ArrowLeft,
} from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";
import {
  getLatestPretreatmentProbe,
  executePretreatment,
  getPretreatmentProbeList,
  getProbeInfo,
  getTrainingPretreatmentList,
} from "@/api/machineLearning";
import DataPreview from "@/components/DataPreview/index.vue";
import ActionBar from "@/components/ActionBar/index.vue";
// 跳过预处理开关
const skipPreprocessing = ref(false);
const router = useRouter();
const route = useRoute();

// 当前步骤：1-列表 2-配置 3-对比
const currentStep = ref(1);

// 步骤1：数据探查列表
const probeList = ref([]);
const probeListLoading = ref(false);
const probeTotal = ref(0);
const probeQuery = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 加载状态
const loading = ref(false);
// 是否预处理过
const ifPreProcessed = ref(false);
// API返回的原始数据
const probeData = ref(null);
const previewPath = ref("");

// 数据ID和文件路径
const dataId = ref("");
const filePath = ref("");
const probeId = ref(""); // 新增 probeId

// 步骤3：数据对比
const originalDataUrl = ref("");
const processedDataUrl = ref("");
const activeDataTab = ref("original"); // 'original' 或 'processed'

// 策略配置列表
const strategyConfigs = ref([{ id: Date.now(), columns: [], strategy: "" }]);

// 策略是否已确认
const strategyConfirmed = ref(false);

// 已使用的列（用于过滤）
const usedColumns = computed(() => {
  return strategyConfigs.value.flatMap((config) => config.columns);
});

// 已使用的策略（用于过滤）
const usedStrategies = computed(() => {
  return strategyConfigs.value
    .filter((config) => config.strategy)
    .map((config) => config.strategy);
});

// 可用的列选项（排除已使用的）
const availableColumns = computed(() => {
  return fieldConfigs.value
    .filter((f) => f.missingRate !== "0%")
    .filter((f) => !advancedConfig.excludeColumns.includes(f.fieldName)) // 排除"排除列设置"中的列
    .map((f) => f.fieldName);
});

// 策略选项
const strategyOptions = [
  { label: "中位数/众数填充", value: "median_mode" },
  { label: "均值填充", value: "mean" },
  { label: "插值填充", value: "interpolate" },
  { label: "模型预测填充", value: "model_predict" },
  { label: "常量填充", value: "constant" },
];

// 目标列（需要排除的列）
const targetColumn = ref("");

// 全局设置
const globalSettings = reactive({
  autoFillMissing: true,
  normalize: true,
});

// 字段配置数据
const fieldConfigs = ref([]);

// 初始化加载数据
onMounted(async () => {
  // === 新增：监听父组件透传来的快速跳转参数 ===

  //   console.log("route", route);
  //   if (route.query.autoPreprocess && route.query.dataId) {
  //     // 强制触发开始探查
  //     handleSelectProbe({ id: route.query.dataId });
  //   } else {
  // 原有的逻辑：如果没带参数，正常加载列表
  await loadProbeList();
  //   }
});

// 加载数据探查列表
const loadProbeList = async () => {
  probeListLoading.value = true;
  try {
    const response = await getPretreatmentProbeList({
      pageNum: probeQuery.pageNum,
      pageSize: probeQuery.pageSize,
    });

    if (response.code === 200) {
      probeList.value = response.rows || [];
      probeTotal.value = response.total || 0;
    } else {
      ElMessage.error(response.msg || "加载数据探查列表失败");
    }
  } catch (error) {
    console.error("加载数据探查列表失败:", error);
    ElMessage.error("加载数据探查列表失败，请稍后重试");
  } finally {
    probeListLoading.value = false;
  }
};

// 分页大小改变
const handleProbeSizeChange = (size) => {
  probeQuery.pageSize = size;
  probeQuery.pageNum = 1;
  loadProbeList();
};

// 页码改变
const handleProbePageChange = (page) => {
  probeQuery.pageNum = page;
  loadProbeList();
};

// 预览数据探查记录
const handlePreviewProbe = (row) => {
  if (!row.dataPath) {
    ElMessage.warning("数据路径不存在");
    return;
  }

  previewFileUrl.value = row.dataPath;
  previewDialogVisible.value = true;
};

// 查看历史预处理数据
const handleViewHistory = async (row) => {
  if (!row.dataId) {
    ElMessage.warning("数据ID不存在");
    return;
  }

  // 设置文件名
  currentHistoryFileName.value = row.fileName || "未知文件";

  historyDialogVisible.value = true;
  historyLoading.value = true;
  historyList.value = [];
  selectedHistoryId.value = "";
  historyPreviewUrl.value = "";

  try {
    const response = await getTrainingPretreatmentList({ dataId: row.dataId });

    if (response.code === 200 && response.data) {
      historyList.value = response.data;

      // 如果有数据，默认选中第一个
      if (historyList.value.length > 0) {
        selectedHistoryId.value = historyList.value[0].id;
        historyPreviewUrl.value = historyList.value[0].pretreatmentUrl;
      } else {
        ElMessage.info("暂无历史预处理数据");
      }
    } else {
      ElMessage.error(response.msg || "加载历史数据失败");
    }
  } catch (error) {
    console.error("加载历史数据失败:", error);
    ElMessage.error("加载历史数据失败，请稍后重试");
  } finally {
    historyLoading.value = false;
  }
};

// 历史记录下拉选择变化
const handleHistoryChange = (value) => {
  const selected = historyList.value.find((item) => item.id === value);
  if (selected) {
    historyPreviewUrl.value = selected.pretreatmentUrl;
  }
};

// 选择数据探查记录，进入配置步骤
const handleSelectProbe = async (row) => {
  console.log("row", row);
  loading.value = true;
  try {
    // 保存 probeId
    probeId.value = row.id;

    // 这里应该根据选中的探查记录ID获取详细数据

    const response = await getProbeInfo(row.id);
    console.log("response", response);

    if (response.code === 200 && response.data) {
      probeData.value = response.data;
      dataId.value = response.data.dataId;
      filePath.value = response.data.dataPath;
      originalDataUrl.value = response.data.dataPath;
      previewFileUrl.value = response.data.dataPath;
      ifPreProcessed.value = false;

      // 解析 probeResult JSON 字符串
      const probeResult = JSON.parse(response.data.probeResult);

      // 生成字段配置
      generateFieldConfigs(probeResult);

      // 重置策略配置
      strategyConfigs.value = [{ id: Date.now(), columns: [], strategy: "" }];
      strategyConfirmed.value = false;

      // 进入步骤2：配置
      currentStep.value = 2;
    } else {
      ElMessage.error(response.msg || "数据加载失败");
    }
  } catch (error) {
    console.error("加载数据失败:", error);
    ElMessage.error("数据加载失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 加载探查数据（保留原有逻辑，用于直接进入配置步骤）
const loadProbeData = async () => {
  loading.value = true;
  try {
    const response = await getLatestPretreatmentProbe();

    if (response.code === 200 && response.data) {
      probeData.value = response.data;
      dataId.value = response.data.id;
      filePath.value = response.data.dataPath;
      ifPreProcessed.value = false;
      // 解析 probeResult JSON 字符串
      const probeResult = JSON.parse(response.data.probeResult);

      // 生成字段配置
      generateFieldConfigs(probeResult);

      //   ElMessage.success('数据加载成功')
    } else {
      ElMessage.error(response.msg || "数据加载失败");
    }
  } catch (error) {
    console.error("加载数据失败:", error);
    ElMessage.error("数据加载失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 添加策略配置
const addStrategyConfig = () => {
  strategyConfigs.value.push({
    id: Date.now(),
    columns: [],
    strategy: "",
  });
};

// 删除策略配置
const removeStrategyConfig = (index) => {
  if (strategyConfigs.value.length > 1) {
    strategyConfigs.value.splice(index, 1);
  } else {
    ElMessage.warning("至少保留一个策略配置");
  }
};

// 确认策略配置
const confirmStrategy = () => {
  // 验证所有配置是否完整
  const hasEmptyConfig = strategyConfigs.value.some(
    (config) => config.columns.length === 0 || !config.strategy,
  );

  if (hasEmptyConfig) {
    ElMessage.warning("请完善所有策略配置");
    return;
  }

  strategyConfirmed.value = true;
  ElMessage.success("策略配置已确认");
};

// 取消确认（重新编辑）
const cancelConfirmStrategy = () => {
  strategyConfirmed.value = false;
};

// 生成预处理名称
const generatePretreatmentName = () => {
  if (
    strategyConfigs.value.length === 0 ||
    strategyConfigs.value.every((c) => c.columns.length === 0 || !c.strategy)
  ) {
    return `无策略_${Date.now()}`;
  }

  const strategyNames = strategyConfigs.value
    .filter((config) => config.columns.length > 0 && config.strategy)
    .map((config) => {
      const strategyLabel =
        strategyOptions.find((s) => s.value === config.strategy)?.label ||
        config.strategy;
      const shortLabel = strategyLabel.replace("填充", "");
      return `${shortLabel}(${config.columns.length}项)`;
    })
    .join("_");

  return `${strategyNames}_${Date.now()}`;
};

// 获取某个配置可用的列选项
const getAvailableColumnsForConfig = (currentConfig) => {
  const otherUsedColumns = strategyConfigs.value
    .filter((config) => config.id !== currentConfig.id)
    .flatMap((config) => config.columns);

  return availableColumns.value.filter(
    (col) => !otherUsedColumns.includes(col),
  );
};

// 获取某个配置可用的策略选项
const getAvailableStrategiesForConfig = (currentConfig) => {
  const otherUsedStrategies = strategyConfigs.value
    .filter((config) => config.id !== currentConfig.id)
    .map((config) => config.strategy)
    .filter((s) => s);

  return strategyOptions.filter(
    (option) => !otherUsedStrategies.includes(option.value),
  );
};

// 获取策略显示标签
const getStrategyLabel = (value) => {
  return strategyOptions.find((s) => s.value === value)?.label || value;
};

// 生成字段配置
const generateFieldConfigs = (probeResult) => {
  const columns = probeResult.columns || [];
  const missingValues = probeResult.missing_values || {};
  const sampleNumber = probeResult.sample_number || 1;

  fieldConfigs.value = columns.map((col) => {
    const missingCount = missingValues[col.name] || 0;
    const missingRate = ((missingCount / sampleNumber) * 100).toFixed(1);

    // 判断数据类型
    const isNumeric = col.type === "int64" || col.type === "float64";
    const dataType = isNumeric ? "数值" : "类别";

    return {
      fieldName: col.name,
      dataType: dataType,
      missingRate: `${missingRate}%`,
      fillMissing: missingCount > 0, // 有缺失值默认勾选
      normalize: isNumeric, // 数值型默认勾选归一化
      oneHotEncode: !isNumeric, // 类别型默认勾选独热编码
    };
  });
};

// 高级配置
const advancedExpanded = ref(true);
const showStrategyTip = ref(true);
const advancedConfig = reactive({
  excludeColumns: [], // 改为数组存储多选的排除列
  selectedColumn: [], // 改为数组支持多选
  fillStrategy: "median_mode",
});

// 预览对话框
const previewDialogVisible = ref(false);
const previewFileUrl = ref("");

// 历史预处理对话框
const historyDialogVisible = ref(false);
const historyLoading = ref(false);
const historyList = ref([]);
const selectedHistoryId = ref("");
const historyPreviewUrl = ref("");
const currentHistoryFileName = ref("");

// 监听全局设置变化
watch(
  () => globalSettings.autoFillMissing,
  (newValue) => {
    fieldConfigs.value.forEach((field) => {
      // 只对有缺失值的字段生效
      if (field.missingRate !== "0%") {
        field.fillMissing = newValue;
      }
    });
  },
);

watch(
  () => globalSettings.normalize,
  (newValue) => {
    fieldConfigs.value.forEach((field) => {
      // 只对数值型字段生效
      if (field.dataType === "数值") {
        field.normalize = newValue;
      }
    });
  },
);

// 全选
const selectAll = () => {
  fieldConfigs.value.forEach((field) => {
    if (field.missingRate !== "0%") {
      field.fillMissing = true;
    }
    if (field.dataType === "数值") {
      field.normalize = true;
    }
    if (field.dataType === "类别") {
      field.oneHotEncode = true;
    }
  });
  ElMessage.success("已全选所有可用选项");
};

// 取消全选
const unselectAll = () => {
  fieldConfigs.value.forEach((field) => {
    field.fillMissing = false;
    field.normalize = false;
    field.oneHotEncode = false;
  });
  ElMessage.info("已取消所有选择");
};

// 预览数据
const handlePreview = () => {
  if (!previewFileUrl.value) {
    ElMessage.warning("暂无数据文件");
    return;
  }
  previewDialogVisible.value = true;
};

// 应用预处理
const handleApply = async () => {
  if (skipPreprocessing.value) {
    ElMessage.warning("已跳过数据预处理");
    return;
  }

  const selectedCount = fieldConfigs.value.filter(
    (f) => f.fillMissing || f.normalize || f.oneHotEncode,
  ).length;

  if (selectedCount === 0) {
    ElMessage.warning("请至少选择一项处理操作");
    return;
  }

  if (!dataId.value || !filePath.value) {
    ElMessage.warning("缺少必要的数据信息");
    return;
  }

  try {
    loading.value = true;

    // 构建请求参数
    const params = buildPreprocessParams();

    const response = await executePretreatment(params);

    if (response.code === 200) {
      ElMessage.success("预处理配置已应用成功");
      ifPreProcessed.value = true;
      previewPath.value =
        response.data.processing_info?.minio_upload_info?.minio_url;
      processedDataUrl.value =
        response.data.processing_info?.minio_upload_info?.minio_url;

      // 进入步骤3：数据对比
      currentStep.value = 3;
    } else {
      ElMessage.error(response.msg || "预处理失败");
    }
  } catch (error) {
    console.error("应用预处理失败:", error);
    ElMessage.error("应用预处理失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 构建预处理参数
const buildPreprocessParams = () => {
  // 获取需要排除的列（目标列 + 高级配置中选择的排除列）
  const excludeColumns = [];

  // 添加目标列
  if (targetColumn.value) {
    excludeColumns.push(targetColumn.value);
  }

  // 添加高级配置中选择的排除列
  if (
    advancedConfig.excludeColumns &&
    advancedConfig.excludeColumns.length > 0
  ) {
    advancedConfig.excludeColumns.forEach((col) => {
      if (!excludeColumns.includes(col)) {
        excludeColumns.push(col);
      }
    });
  }

  // 独热编码配置
  const onehotInclude = fieldConfigs.value
    .filter((f) => f.oneHotEncode && f.dataType === "类别")
    .map((f) => f.fieldName);

  // 归一化配置
  const scalerInclude = fieldConfigs.value
    .filter((f) => f.normalize && f.dataType === "数值")
    .map((f) => f.fieldName);

  // 补缺失值配置
  const imputerInclude = fieldConfigs.value
    .filter((f) => f.fillMissing && f.missingRate !== "0%")
    .map((f) => f.fieldName);

  // 构建缺失值插补策略配置
  const imputationConfig = {};

  // 如果策略已确认，使用策略配置
  if (strategyConfirmed.value) {
    strategyConfigs.value.forEach((config) => {
      if (config.columns.length > 0 && config.strategy) {
        const strategyMap = {
          median_mode: "median",
          mean: "mean",
          interpolate: "interpolate",
          model_predict: "model",
          constant: "constant",
        };
        const strategy = strategyMap[config.strategy] || "median";

        config.columns.forEach((column) => {
          imputationConfig[column] = strategy;
        });
      }
    });
  }

  // 为其他需要补缺失值的列设置默认策略
  imputerInclude.forEach((fieldName) => {
    if (!imputationConfig[fieldName]) {
      const field = fieldConfigs.value.find((f) => f.fieldName === fieldName);
      // 数值型用中位数，类别型用众数
      imputationConfig[fieldName] =
        field.dataType === "数值" ? "median" : "mode";
    }
  });

  return {
    dataId: dataId.value,
    probeId: probeId.value,
    pretreatmentName: generatePretreatmentName(),
    filePath: filePath.value,
    targetColumn: targetColumn.value || "",
    excludeColumnsFromProcessing: excludeColumns,
    pluginConfigsDropColumns: {
      includeColumns: advancedConfig.excludeColumns || [],
    },
    pluginConfigsOnehotEncoder: {
      includeColumns: onehotInclude,
      excludeColumns: [],
    },
    pluginConfigsStandardScaler: {
      includeColumns: scalerInclude,
      excludeColumns: [],
    },
    pluginConfigsMissingValueImputer: {
      includeColumns: imputerInclude,
      excludeColumns: [],
      parametersImputationConfig: imputationConfig,
    },
  };
};
// 返回到列表（步骤1）
const handleBackToList = () => {
  currentStep.value = 1;
};

// 返回到配置（步骤2）
const handleBackToConfig = () => {
  currentStep.value = 2;
};

// 下一步：跳转到数据预处理
const handleNextStep = () => {
  if (!ifPreProcessed.value) {
    ElMessage.warning("请先完成数据预处理");
    return;
  }

  router.push({
    path: "/modelTraining",
  });
};
</script>

<style scoped lang="scss">
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.csv-icon {
  width: 32px;
  height: 32px;
}

.action-icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.strategy-config-item {
  background: #fafafa;
  transition: all 0.3s;
}

.strategy-config-item:hover {
  border-color: #4d6de4 !important;
}

.strategy-display-item {
  border: 1px solid #e5e7eb;
}

.data-tab-wrapper {
  display: flex;
  gap: 0;
  border-radius: 4px;
  background: #eef1f6;
  padding: 0 2px;
  height: 28px;
  align-items: center;
}

.data-tab-item {
  width: 120px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
  transition: all 0.3s;
  user-select: none;
  border-radius: 4px;
}

.data-tab-item:hover {
  opacity: 0.8;
}

.data-tab-item.active {
  background: #fff;
  box-shadow:
    0 2px 4px 0 rgba(0, 0, 0, 0.02),
    0 1px 6px 0 rgba(0, 0, 0, 0.02),
    0 1px 2px 0 rgba(0, 0, 0, 0.03);
}

.data-preprocessing-container {
  background: transparent;
}

.glass-card {
  border-radius: 12px;
  border: 1px solid #fff;
  background: #fafafa;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  //   border-bottom: 1px solid rgba(189, 172, 255, 0.3);
}

.card-content {
  padding: 0 20px 20px 20px;
}

.setting-item {
  border-radius: 8px;

  background: #eef1f6;
}

.data-type-badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 400;
}

.numeric-type {
  background:
    linear-gradient(
      0deg,
      rgba(49, 186, 255, 0.15) 0%,
      rgba(49, 186, 255, 0.15) 100%
    ),
    #fff;
  color: #31baff;
}

.category-type {
  background:
    linear-gradient(
      0deg,
      rgba(24, 197, 142, 0.15) 0%,
      rgba(24, 197, 142, 0.15) 100%
    ),
    #fff;
  color: #18c58e;
}

.back-btn {
  border-radius: 8px;
  background: #fff;
  border: 1px solid #d9d9d9;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
  &:hover {
    color: #4d6de4;
    border-color: #4d6de4;
  }
}

.preview-btn,
.apply-btn {
  border-radius: 8px;
  background: #4d6de4;
  backdrop-filter: blur(4px);
  color: #fff;
  cursor: pointer;
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>

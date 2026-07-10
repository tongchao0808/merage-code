<template>
  <div class="p-5 min-h-[calc(100vh-100px)]">
    <!-- 算法选择 -->
    <div class="algorithm-selection-container mb-5" v-loading="loading">
      <div class="selection-header">
        <span class="text-lg font-medium">选择算法</span>
      </div>

      <!-- 一级分类：动态学习类型 -->
      <div class="grid gap-5 mb-5" :class="`grid-cols-${learningTypes.length}`">
        <div
          v-for="learnType in learningTypes"
          :key="learnType.key"
          class="learning-type-card"
        >
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg font-semibold">{{ learnType.name }}</span>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button
              v-for="task in learnType.tasks"
              :key="task.key"
              @click="selectTask(learnType.key, task.key)"
              class="task-button"
              :class="{
                'task-button-selected':
                  learningType === learnType.key && taskType === task.key,
              }"
            >
              <!-- 选中标识图标 -->
              <img
                v-if="learningType === learnType.key && taskType === task.key"
                src="@/assets/images/modelTraining_select.svg"
                alt="已选中"
                class="task-selected-icon"
              />
              {{ task.name }}
            </button>
          </div>
        </div>
      </div>

      <!-- 算法卡片网格 -->
      <div class="grid grid-cols-4 gap-4 algorithm-grid">
        <div
          v-for="algo in filteredAlgorithms"
          :key="algo.id"
          class="algorithm-card"
        >
          <div class="flex items-center justify-between gap-3">
            <!-- 左侧：图标、标题和描述 -->
            <div class="flex-1 min-w-0">
              <div class="flex gap-[12px] items-center">
                <img
                  :src="getAlgorithmIconByType(algo.taskType)"
                  alt="算法图标"
                  class="algorithm-icon"
                />
                <div>
                  <div class="text-base font-semibold mb-1 truncate">
                    {{ algo.nameCn }}
                  </div>
                  <p class="text-xs mb-2">({{ algo.nameEn }})</p>
                </div>
              </div>
              <p class="text-sm /50 line-clamp-2">{{ algo.description }}</p>
            </div>

            <!-- 右侧：选择按钮 -->
            <button @click="selectAlgorithm(algo)" class="algorithm-select-btn">
              选择
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 参数配置弹窗 -->
    <el-dialog
      v-model="configDialogVisible"
      title="模型配置"
      width="700px"
      :close-on-click-modal="false"
      @close="handleConfigDialogClose"
    >
      <template #header>
        <div class="flex items-center gap-3">
          <span>模型配置</span>
        </div>
      </template>
      <div class="text-sm font-medium mb-3">已选择算法</div>
      <!-- 已选择算法 -->
      <div v-if="selectedAlgorithm" class="selected-algorithm-card mb-5 w-1/2">
        <img
          src="@/assets/images/modelTraining_select.svg"
          alt="已选中"
          class="selected-algorithm-icon"
        />
        <div class="flex items-start justify-between gap-3">
          <!-- 左侧：图标、标题和描述 -->
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <img
              :src="getAlgorithmIconByType(selectedAlgorithm.taskType)"
              alt="算法图标"
              class="algorithm-icon"
            />
            <div class="flex-1 min-w-0">
              <div class="text-base font-semibold mb-1 truncate">
                {{ selectedAlgorithm.nameCn }}
              </div>
              <p class="text-xs /50 mb-2">({{ selectedAlgorithm.nameEn }})</p>
              <p class="text-sm /50 line-clamp-2">
                {{ selectedAlgorithm.description }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 选择数据集 -->
      <div class="mb-5">
        <div class="text-sm font-medium mb-3">选择数据集</div>
        <div class="space-y-3">
          <div ref="cascaderWrapperRef">
            <label class="text-xs /70 mb-1 block">数据集</label>
            <el-cascader
              ref="cascaderRef"
              v-model="modelConfig.datasetPath"
              :options="datasetOptions"
              :props="cascaderProps"
              placeholder="请选择数据集"
              class="w-full"
              filterable
              :before-filter="handleBeforeFilter"
              popper-class="dataset-cascader-popper"
              @change="handleDatasetChange"
              @visible-change="handleVisibleChange"
              @clear="performRemoteSearch('')"
            />
          </div>
        </div>
      </div>

      <!-- 基础信息 -->
      <div class="mb-5">
        <div class="text-sm font-medium mb-3">基础信息</div>
        <div class="space-y-3">
          <div>
            <label class="text-xs /70 mb-1 block">模型名称</label>
            <el-input
              v-model="modelConfig.modelName"
              placeholder="请输入模型名称"
            />
          </div>
          <div>
            <label class="text-xs /70 mb-1 block">目标列</label>
            <el-select
              v-model="modelConfig.targetColumn"
              placeholder="选择目标列"
              class="w-full"
            >
              <el-option
                v-for="col in targetColumns"
                :key="col.value"
                :label="col.label"
                :value="col.value"
              />
            </el-select>
          </div>
        </div>
      </div>

      <div class="flex justify-end mt-5 mb-3">
        <button
          @click="advancedParamsExpanded = !advancedParamsExpanded"
          class="advanced-toggle-btn"
        >
          {{ advancedParamsExpanded ? "隐藏高级模式" : "展开高级模式" }}
          <el-icon class="ml-1">
            <component :is="advancedParamsExpanded ? 'ArrowUp' : 'ArrowDown'" />
          </el-icon>
        </button>
      </div>

      <!-- 参数调整 -->
      <el-collapse-transition>
        <div v-show="advancedParamsExpanded" class="mb-5">
          <div class="text-sm font-medium mb-3">参数调整</div>
          <div v-loading="loading">
            <div
              v-if="currentParams.length > 0"
              class="space-y-4 max-h-[300px] overflow-y-auto pr-2"
            >
              <div v-for="param in currentParams" :key="param.key">
                <div class="flex items-center gap-3">
                  <div class="flex-1 min-w-0">
                    <label class="text-xs /70 block">{{ param.label }}</label>
                    <div
                      v-if="param.description"
                      class="text-xs /50 break-words"
                    >
                      {{ param.description }}
                    </div>
                  </div>
                  <div class="w-[60%]">
                    <!-- 下拉选择 -->
                    <el-select
                      v-if="param.inputType === 'select'"
                      v-model="modelConfig.params[param.key]"
                      class="w-full"
                      placeholder="请选择"
                    >
                      <el-option
                        v-for="option in param.options"
                        :key="option.val"
                        :label="option.label"
                        :value="option.val"
                      />
                    </el-select>

                    <!-- 整数输入 -->
                    <el-input-number
                      v-else-if="param.parameterType === 'int'"
                      v-model="modelConfig.params[param.key]"
                      class="w-full"
                      :controls="true"
                      :precision="0"
                      placeholder="请输入整数"
                    />

                    <!-- 浮点数输入（一位小数） -->
                    <el-input-number
                      v-else-if="param.parameterType === 'float'"
                      v-model="modelConfig.params[param.key]"
                      class="w-full"
                      :controls="true"
                      :precision="1"
                      :step="0.1"
                      placeholder="请输入小数"
                    />

                    <!-- 字符串输入 -->
                    <el-input
                      v-else
                      v-model="modelConfig.params[param.key]"
                      class="w-full"
                      placeholder="请输入值"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-sm /50 text-center py-4">暂无参数配置</div>
          </div>
        </div>
      </el-collapse-transition>

      <div class="dotted-divider mb-4"></div>

      <!-- 训练集设置 -->
      <div>
        <div class="text-sm font-medium mb-3">训练集设置</div>
        <div class="space-y-3">
          <div>
            <label class="text-xs /70 mb-1 block">随机种子</label>
            <el-input-number
              v-model="modelConfig.randomSeed"
              :min="0"
              class="w-full"
            />
          </div>
          <div>
            <label class="text-xs /70 mb-1 block">测试集比例</label>
            <el-select v-model="modelConfig.testSize" class="w-full">
              <el-option label="10%" value="0.1" />
              <el-option label="20%" value="0.2" />
              <el-option label="30%" value="0.3" />
            </el-select>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-3">
          <el-button
            type="primary"
            @click="handleStartTraining"
            v-loading="isTraining"
            :disabled="!modelConfig.modelName || !modelConfig.targetColumn"
          >
            开始训练
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 训练监控弹窗 -->
    <el-dialog
      v-model="trainingDialogVisible"
      title="训练状态监控"
      width="600px"
      :close-on-click-modal="false"
      :show-close="!isTraining"
    >
      <!-- 控制面板 -->
      <div
        class="mb-5 p-4 rounded-lg"
        style="background: rgba(67, 43, 167, 0.3)"
      >
        <div class="text-sm font-medium mb-2">
          {{ selectedAlgorithm?.nameCn }}
        </div>
        <div class="text-xs /70 mb-3">预计耗时: {{ estimatedTime }}</div>
      </div>

      <!-- 进度显示 -->
      <div class="training-progress-container">
        <div class="flex items-center justify-center gap-3 mb-4">
          <img
            src="@/assets/images/modelTraining_sl.svg"
            alt="训练中"
            class="hourglass-icon"
          />
          <span class="text-xl font-medium text-[#31BAFF]"
            >{{ trainingProgress }}%</span
          >
          <span class="text-base /70">训练中...</span>
        </div>

        <el-progress
          :percentage="trainingProgress"
          :stroke-width="12"
          :color="progressColors"
          :show-text="false"
        />

        <div class="mt-6 w-full space-y-2">
          <div class="flex justify-between text-sm">
            <span class="/70">当前轮数:</span>
            <span class="font-medium"
              >{{ currentEpoch }} / {{ totalEpochs }}</span
            >
          </div>
          <div class="flex justify-between text-sm">
            <span class="/70">当前得分:</span>
            <span class="font-medium text-blue-400">{{ currentScore }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="/70">剩余时间:</span>
            <span class="font-medium">{{ remainingTime }}</span>
          </div>
        </div>
      </div>

      <!-- 训练日志 -->
      <!-- <div v-if="isTraining || trainingProgress === 100" class="mt-5">
        <div class="text-sm font-medium  mb-2">训练日志</div>
        <div class="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono h-32 overflow-y-auto">
          <div v-for="(log, index) in trainingLogs" :key="index">{{ log }}</div>
        </div>
      </div> -->

      <template #footer>
        <div class="flex justify-end">
          <el-button @click="handleTrainingDialogClose" :disabled="isTraining">
            {{ trainingProgress === 100 ? "完成" : "关闭" }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ModelTraining">
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  TrendCharts,
  DataAnalysis,
  Back,
  ArrowUp,
  ArrowDown,
} from "@element-plus/icons-vue";

import { useRouter } from "vue-router";
import {
  getAlgorithmList,
  getModelParameters,
  getLatestTrainingPretreatment,
  executeModelTraining,
  readFilesPage,
  getTrainingDataSetList,
  getTrainingPretreatmentList,
} from "@/api/machineLearning";

const router = useRouter();
// 学习类型和任务类型
const learningType = ref("");
const taskType = ref("");
const selectedAlgorithm = ref(null);

// 弹窗控制
const configDialogVisible = ref(false);
const trainingDialogVisible = ref(false);

// 高级参数展开状态
const advancedParamsExpanded = ref(false);

// 算法库（从API获取）
const algorithms = ref([]);
const loading = ref(false);

// 预处理数据
const pretreatmentData = ref(null);
const targetColumns = ref([]);

// 学习类型和任务类型的动态数据
const learningTypes = ref([]);

// 任务类型映射（用于内部逻辑）
const taskTypeMap = ref({});

// 获取算法列表
const fetchAlgorithms = async () => {
  loading.value = true;
  try {
    const response = await getAlgorithmList();
    if (response.code === 200 && response.data) {
      const algorithmList = [];
      const learnTypesList = [];
      const taskMap = {};

      // 遍历所有学习类型
      Object.keys(response.data).forEach((learnTypeName, learnIndex) => {
        const taskTypes = response.data[learnTypeName];
        const tasks = [];

        // 遍历该学习类型下的所有任务类型
        Object.keys(taskTypes).forEach((taskTypeName, taskIndex) => {
          const algos = taskTypes[taskTypeName];

          // 生成任务类型的唯一key
          const taskKey = `${learnTypeName}-${taskTypeName}`;
          taskMap[taskKey] = taskTypeName;

          tasks.push({
            name: taskTypeName,
            key: taskKey,
            algorithms: algos,
          });

          // 解析算法列表
          if (Array.isArray(algos)) {
            algos.forEach((algo) => {
              algorithmList.push({
                id: algo.id,
                nameCn: algo.algorithmName,
                nameEn: algo.algorithmCode,
                description: algo.algorithmDesc,
                type: taskKey,
                learningType: learnTypeName,
                taskType: taskTypeName,
                color: learnTypeName === "监督学习" ? "#409EFF" : "#9333ea",
                icon:
                  learnTypeName === "监督学习" ? "TrendCharts" : "DataAnalysis",
                sort: algo.sort,
              });
            });
          }
        });

        learnTypesList.push({
          name: learnTypeName,
          key: learnTypeName,
          color: learnTypeName === "监督学习" ? "#409EFF" : "#9333ea",
          bgClass:
            learnTypeName === "监督学习"
              ? "border-blue-500 bg-blue-50"
              : "border-purple-500 bg-purple-50",
          textClass:
            learnTypeName === "监督学习" ? "text-blue-600" : "text-purple-600",
          icon: learnTypeName === "监督学习" ? "TrendCharts" : "DataAnalysis",
          tasks: tasks,
        });
      });

      algorithms.value = algorithmList;
      learningTypes.value = learnTypesList;
      taskTypeMap.value = taskMap;

      // 默认选中第一个学习类型和第一个任务类型
      if (learnTypesList.length > 0) {
        learningType.value = learnTypesList[0].key;
        if (learnTypesList[0].tasks.length > 0) {
          taskType.value = learnTypesList[0].tasks[0].key;
        }
      }
    }
  } catch (error) {
    ElMessage.error("获取算法列表失败");
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// 获取预处理数据（保留函数但不在挂载时调用，改为在级联选择时调用）
// 此函数现在已被 handleDatasetChange 替代，可以删除或保留作为备用
const fetchPretreatmentData = async () => {
  try {
    const response = await getLatestTrainingPretreatment();
    if (response.code === 200 && response.data) {
      // 接口返回的是数组，取第一条数据
      const data = Array.isArray(response.data)
        ? response.data[0]
        : response.data;
      pretreatmentData.value = data;

      // 从预处理URL获取文件列名
      if (data && data.pretreatmentUrl) {
        try {
          const fileResponse = await readFilesPage({
            fileUrl: data.pretreatmentUrl,
            pageNum: 1,
            pageSize: 1,
          });

          if (
            fileResponse.code === 200 &&
            fileResponse.data &&
            fileResponse.data.headers
          ) {
            // 使用headers作为目标列选项
            targetColumns.value = fileResponse.data.headers.map((col) => ({
              label: col,
              value: col,
            }));
          }
        } catch (fileError) {
          console.error("读取文件列名失败:", fileError);
          ElMessage.warning("读取文件列名失败，请检查文件路径");
        }
      }
    }
  } catch (error) {
    ElMessage.error("获取预处理数据失败");
    console.error(error);
  }
};

// 组件挂载时只获取算法列表
onMounted(() => {
  fetchAlgorithms();
  // 移除 fetchPretreatmentData() 调用，改为在级联选择后加载
});

// 过滤算法
const filteredAlgorithms = computed(() => {
  if (!taskType.value || !algorithms.value) return [];
  return algorithms.value
    .filter((algo) => algo.type === taskType.value)
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));
});

// 选择任务类型
const selectTask = (learning, task) => {
  learningType.value = learning;
  taskType.value = task;
};

// 选择算法
const selectAlgorithm = async (algo) => {
  selectedAlgorithm.value = algo;
  //   ElMessage.success(`已选择 ${algo.nameCn}`)

  // 获取算法参数
  await fetchAlgorithmParameters(algo.id);

  // 打开配置弹窗
  configDialogVisible.value = true;
  nextTick(() => {
    if (cascaderWrapperRef.value) {
      // 直接从原生的 div 往下找 input，绝对安全，不会报 querySelector 不存在的错误
      cascaderInputEl = cascaderWrapperRef.value.querySelector("input");

      if (cascaderInputEl) {
        cascaderInputEl.addEventListener("input", handleNativeInput);
      }
    }
  });
};

// 获取算法参数
const fetchAlgorithmParameters = async (algorithmId) => {
  loading.value = true;
  try {
    const response = await getModelParameters({ algorithmId });
    if (response.code === 200 && response.data) {
      // 清空现有参数
      modelConfig.params = {};
      algorithmParams.value = [];

      // 解析参数
      response.data.forEach((param) => {
        if (param.parameterType === "int" || param.parameterType === "float") {
          param.defaultValue = param.defaultValue * 1;
        }

        // 判断输入类型
        let inputType = "input";
        let options = [];

        if (param.strType === "select" && param.strValue) {
          inputType = "select";
          options = param.strValue.split(",").map((v) => {
            return { label: v.trim(), val: v.trim() };
          });
        } else if (param.parameterType === "bool") {
          // bool类型使用下拉选择
          param.defaultValue = param.defaultValue === "True" ? true : false;
          inputType = "select";
          options = [
            { label: "True", val: true },
            { label: "False", val: false },
          ];
        }
        // 设置默认值
        if (param.defaultValue) {
          modelConfig.params[param.parameterCode] = param.defaultValue || "";
        }

        // 保存参数配置信息
        algorithmParams.value.push({
          key: param.parameterCode,
          label: param.parameterName,
          defaultValue: param.defaultValue,
          description: param.parameterDesc,
          parameterType: param.parameterType, // int, float, str, bool
          inputType: inputType, // input, select
          options: options,
          id: param.id,
        });
      });
    }
  } catch (error) {
    ElMessage.error("获取算法参数失败");
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// 算法参数列表
const algorithmParams = ref([]);

// 关闭配置弹窗
const handleConfigDialogClose = () => {
  configDialogVisible.value = false;
};

// 关闭训练弹窗
const handleTrainingDialogClose = () => {
  if (!isTraining.value) {
    trainingDialogVisible.value = false;
    selectedAlgorithm.value = null;
    trainingProgress.value = 0;
  }
};

// 返回选择
const backToSelection = () => {
  selectedAlgorithm.value = null;
  isTraining.value = false;
  trainingProgress.value = 0;
  configDialogVisible.value = false;
  trainingDialogVisible.value = false;
};

// 模型配置
const modelConfig = reactive({
  modelName: "",
  targetColumn: "",
  datasetPath: [], // 级联选择器的值 [datasetId, pretreatmentId]
  dataId: "", // 原始数据ID
  pretreatmentId: "", // 预处理ID
  pretreatmentUrl: "",
  params: {},
  randomSeed: 42,
  testSize: "0.2",
});

// --- 新增分页相关状态 ---
const cascaderRef = ref(null);
const cascaderWrapperRef = ref(null);
let cascaderInputEl = null;
// ---------- 分页与数据状态 ----------
const datasetPage = ref(1);
const datasetPageSize = 20;
const hasMoreDatasets = ref(true);
const datasetLoading = ref(false);
const datasetOptions = ref([]);
// 搜索相关状态
const searchKeyword = ref("");
let searchAbortController = null;
let debounceTimer = null;
const debounce = (fn, delay) => {
  return (...args) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => fn(...args), delay);
  };
};
// ---------- 数据加载（支持普通列表和搜索） ----------
const loadDatasets = async (isFirstPage = false, keyword = "") => {
  // 防止重复请求
  if (datasetLoading.value) return;
  // 没有更多数据且不是第一页，停止加载
  if (!hasMoreDatasets.value && !isFirstPage) return;

  if (isFirstPage) {
    datasetPage.value = 1;
    hasMoreDatasets.value = true;
    datasetOptions.value = [];
  }

  datasetLoading.value = true;

  // 取消上一次搜索请求（避免竞态）
  if (searchAbortController) {
    searchAbortController.abort();
  }
  const controller = new AbortController();
  searchAbortController = controller;
  const signal = controller.signal;

  try {
    let response;

    if (keyword.trim()) {
      response = await getTrainingDataSetList(
        {
          pageNum: datasetPage.value,
          pageSize: datasetPageSize,
          fileName: keyword,
        },
        { signal },
      );
    } else {
      response = await getTrainingDataSetList(
        {
          pageNum: datasetPage.value,
          pageSize: datasetPageSize,
        },
        { signal },
      );
    }

    if (signal.aborted) return;

    if (response.code === 200 && response.rows) {
      const newNodes = response.rows.map((item) => ({
        value: item.id,
        label: item.fileName,
        leaf: false,
      }));

      datasetOptions.value = [...datasetOptions.value, ...newNodes];

      // 判断是否还有更多数据
      if (datasetOptions.value.length >= response.total) {
        hasMoreDatasets.value = false;
      } else {
        datasetPage.value++;
      }
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("加载数据集失败:", error);
    }
  } finally {
    if (!signal.aborted) {
      datasetLoading.value = false;
    }
  }
};

// --- 修改 cascaderProps ---
const cascaderProps = {
  lazy: true,
  lazyLoad: async (node, resolve) => {
    const { level, value } = node;

    if (level === 0) {
      // 第一级：数据集列表（由 datasetOptions 提供）
      // 如果还没有数据，触发首次加载（普通列表模式）
      if (datasetOptions.value.length === 0 && searchKeyword.value === "") {
        await loadDatasets(true, "");
      }
      resolve(datasetOptions.value);
    } else if (level === 1) {
      // 第二级：预处理列表（根据数据集 ID 加载）
      try {
        const response = await getTrainingPretreatmentList({ dataId: value });
        if (response.code === 200 && response.data) {
          const nodes = response.data.map((item) => ({
            value: item.id,
            label: item.pretreatmentName,
            leaf: true,
            data: {
              pretreatmentUrl: item.pretreatmentUrl,
              dataId: item.dataId,
            },
          }));
          resolve(nodes);
        } else {
          resolve([]);
        }
      } catch (error) {
        console.error("加载预处理列表失败:", error);
        resolve([]);
      }
    } else {
      resolve([]);
    }
  },
};
const isSearchMode = ref(false);
// ---------- 远程搜索处理（防抖 + before-filter） ----------
const performRemoteSearch = async (keyword) => {
  if (keyword !== "" && keyword === searchKeyword.value) return;

  if (searchAbortController) {
    searchAbortController.abort();
    searchAbortController = null;
  }

  if (keyword === "") {
    searchKeyword.value = "";
    isSearchMode.value = false;
    await loadDatasets(true, "");
    return;
  }
  isSearchMode.value = true;
  searchKeyword.value = keyword;
  await loadDatasets(true, keyword);
};

const debouncedSearch = debounce(performRemoteSearch, 300);

const handleBeforeFilter = (keyword) => {
  if (keyword === "") {
    return false;
  }

  debouncedSearch(keyword);
  // 返回 false 阻止组件默认的本地过滤
  return false;
};

// ---------- 下拉框显示/隐藏时绑定/解绑滚动事件 ----------
const handleVisibleChange = (visible) => {
  if (visible) {
    nextTick(() => {
      const popper = document.querySelector(".dataset-cascader-popper");
      const menu = popper?.querySelector(".el-cascader-menu__wrap");
      if (menu) {
        menu.addEventListener("scroll", handleMenuScroll);
      }
    });
  } else {
    const popper = document.querySelector(".dataset-cascader-popper");
    const menu = popper?.querySelector(".el-cascader-menu__wrap");
    if (menu) {
      menu.removeEventListener("scroll", handleMenuScroll);
    }
  }
};
// 重置到原始数据的函数
const handleNativeInput = (e) => {
  const val = e.target.value || "";

  // 当用户退格将搜索词完全删空时
  if (val === "" && searchKeyword.value !== "") {
    // 1. 清除防抖
    if (debounceTimer) clearTimeout(debounceTimer);

    // 2. 取消搜索请求
    if (searchAbortController) {
      searchAbortController.abort();
      searchAbortController = null;
    }

    // 3. 状态归零并强制请求第一页的原始数据
    searchKeyword.value = "";
    loadDatasets(true, "", true);
  }
};

const handleMenuScroll = (e) => {
  const { scrollTop, clientHeight, scrollHeight } = e.target;
  // 触底阈值 50px
  if (scrollTop + clientHeight >= scrollHeight - 50) {
    if (searchKeyword.value) {
      loadDatasets(false, searchKeyword.value);
    } else {
      loadDatasets(false);
    }
  }
};

// 处理数据集选择变化
const handleDatasetChange = async (value) => {
  if (value && value.length === 2) {
    const nodes = cascaderRef.value?.getCheckedNodes();
    if (nodes && nodes.length > 0) {
      const selectedNode = nodes[0]?.data;
      const pretreatmentId = value[1];
      const pretreatmentUrl = selectedNode.data?.pretreatmentUrl;
      const dataId = selectedNode.data?.dataId;

      modelConfig.dataId = dataId;
      modelConfig.pretreatmentId = pretreatmentId;
      modelConfig.pretreatmentUrl = pretreatmentUrl;

      if (pretreatmentUrl) {
        try {
          const fileResponse = await readFilesPage({
            fileUrl: pretreatmentUrl,
            pageNum: 1,
            pageSize: 1,
          });
          if (
            fileResponse.code === 200 &&
            fileResponse.data &&
            fileResponse.data.headers
          ) {
            targetColumns.value = fileResponse.data.headers.map((col) => ({
              label: col,
              value: col,
            }));
          }
        } catch (fileError) {
          console.error("读取文件列名失败:", fileError);
          ElMessage.warning("读取文件列名失败，请检查文件路径");
        }
      }
    }
  } else {
    modelConfig.dataId = "";
    modelConfig.pretreatmentId = "";
    modelConfig.pretreatmentUrl = "";
    modelConfig.targetColumn = "";
    targetColumns.value = [];
  }
};

// ---------- 组件卸载时清理资源 ----------
onUnmounted(() => {
  if (searchAbortController) {
    searchAbortController.abort();
  }
  const popper = document.querySelector(".dataset-cascader-popper");
  const menu = popper?.querySelector(".el-cascader-menu__wrap");
  if (menu) {
    menu.removeEventListener("scroll", handleMenuScroll);
  }
  if (cascaderInputEl) {
    cascaderInputEl.removeEventListener("input", handleNativeInput);
  }
});
// 当前参数（从API获取）
const currentParams = computed(() => {
  return algorithmParams.value;
});

// 训练状态
const isTraining = ref(false);
const trainingProgress = ref(0);
const currentEpoch = ref(0);
const totalEpochs = ref(100);
const currentScore = ref("0.0000");
const estimatedTime = ref("约2分钟");
const remainingTime = ref("--");
const trainingLogs = ref([]);

// 进度条颜色（渐变）
const progressColors = [
  { color: "#31BAFF", percentage: 0 },
  { color: "#8B7FFF", percentage: 100 },
];

// 进度条颜色（旧的，保留兼容）
const progressColor = computed(() => {
  if (trainingProgress.value < 30) return "#f56c6c";
  if (trainingProgress.value < 70) return "#e6a23c";
  return "#67c23a";
});

// 处理开始训练（从配置弹窗）
const handleStartTraining = () => {
  // 验证必填项
  if (!modelConfig.pretreatmentUrl) {
    ElMessage.error("未找到预处理数据，请先进行数据预处理");
    return;
  }

  if (!modelConfig.modelName) {
    ElMessage.error("请输入模型名称");
    return;
  }

  if (!modelConfig.targetColumn) {
    ElMessage.error("请选择目标列");
    return;
  }

  // 关闭配置弹窗，打开训练弹窗
  // configDialogVisible.value = false
  // trainingDialogVisible.value = true

  // 开始训练
  executeTraining();
};

// 开始训练（执行训练逻辑）
let trainingInterval = null;
const executeTraining = async () => {
  isTraining.value = true;
  trainingProgress.value = 0;
  currentEpoch.value = 0;
  trainingLogs.value = [];

  //   trainingLogs.value.push(
  //     `[${new Date().toLocaleTimeString()}] 开始训练 ${selectedAlgorithm.value.nameCn}...`,
  //   );
  //   trainingLogs.value.push(
  //     `[${new Date().toLocaleTimeString()}] 准备训练参数...`,
  //   );

  try {
    // 构建训练参数
    const trainingParams = {
      pretreatmentId: modelConfig.pretreatmentId,
      algorithmId: selectedAlgorithm.value.id,
      modelId: "", // 后台自动计算
      modelName: modelConfig.modelName,
      trainingDataFilePath: modelConfig.pretreatmentUrl, //
      trainingDataFormat: "csv",
      trainingDataTargetColumn: modelConfig.targetColumn,
      trainingDataParameters: modelConfig.params,
      validationTestSize: modelConfig.testSize * 1,
      validationRandomState: modelConfig.randomSeed,
      dataId: modelConfig.dataId,
      crossValidationMethod: "kfold", // 默认使用kfold
      crossValidationFolds: 5, // 默认5折
    };

    // trainingLogs.value.push(
    //   `[${new Date().toLocaleTimeString()}] 提交训练任务...`,
    // );

    // 调用训练接口
    const response = await executeModelTraining(trainingParams);

    if (response.code === 200) {
      router.push({
        path: "/modelEvaluation",
      });
      isTraining.value = false;
      configDialogVisible.value = false;
      return;
      trainingLogs.value.push(
        `[${new Date().toLocaleTimeString()}] 训练任务已提交`,
      );
      trainingLogs.value.push(
        `[${new Date().toLocaleTimeString()}] 正在训练中...`,
      );

      // 模拟训练进度（实际应该轮询后端获取进度）
      trainingInterval = setInterval(() => {
        if (trainingProgress.value < 100) {
          trainingProgress.value += 2;
          currentEpoch.value = Math.floor(
            (trainingProgress.value / 100) * totalEpochs.value,
          );
          currentScore.value = (0.5 + Math.random() * 0.4).toFixed(4);
          remainingTime.value = `${Math.floor((100 - trainingProgress.value) / 2)}秒`;

          if (trainingProgress.value % 20 === 0) {
            trainingLogs.value.push(
              `[${new Date().toLocaleTimeString()}] Epoch ${currentEpoch.value}: Score = ${currentScore.value}`,
            );
          }
        } else {
          clearInterval(trainingInterval);
          isTraining.value = false;
          trainingLogs.value.push(
            `[${new Date().toLocaleTimeString()}] 训练完成！最终得分: ${currentScore.value}`,
          );
          ElMessage.success("模型训练完成！");
        }
      }, 500);
    } else {
      throw new Error(response.msg || "训练失败");
    }

    isTraining.value = false;
    configDialogVisible.value = false;
  } catch (error) {
    isTraining.value = false;
    trainingProgress.value = 0;
    trainingLogs.value.push(
      `[${new Date().toLocaleTimeString()}] 训练失败: ${error.message}`,
    );
    ElMessage.error(`训练失败: ${error.message}`);
    console.error(error);
  }
};

// 停止训练
const stopTraining = () => {
  clearInterval(trainingInterval);
  isTraining.value = false;
  trainingLogs.value.push(`[${new Date().toLocaleTimeString()}] 训练已停止`);
  ElMessage.warning("训练已停止");
};

// 获取算法图标（根据任务类型）
const getAlgorithmIconByType = (taskType) => {
  // 任务类型映射到图标编号
  const iconMap = {
    分类: 1,
    回归: 2,
    聚类: 3,
    降维: 4,
  };

  const iconNumber = iconMap[taskType] || 1;

  try {
    return new URL(
      `../../assets/images/modelTraining_ico${iconNumber}.svg`,
      import.meta.url,
    ).href;
  } catch (error) {
    console.error("图标加载失败:", error);
    return "";
  }
};
</script>

<style scoped lang="scss">
.algorithm-selection-container {
  border-radius: 12px;
  border: 1px solid #fff;
  background: #fafafa;
  backdrop-filter: blur(8px);
  padding: 24px;
  position: relative;
}

.selection-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.learning-type-card {
  padding: 16px;
  border-radius: 8px;
  background: #eef1f6;
  transition: all 0.3s ease;
}

.task-button {
  flex: 1;
  min-width: 80px;
  padding: 8px 16px;
  border-radius: 8px;
  background: #fff;
  color: rgba(0, 0, 0, 0.88);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  position: relative;
  box-sizing: content-box;
  &:hover {
    //    border-radius: 8px;
    border: 1px solid #6182ff;
    background: #fff;
    box-shadow: 0 0 8px 0 rgba(239, 251, 255, 0.2);
  }
}

.task-selected-icon {
  position: absolute;
  top: -1px;
  left: -1px;
  width: 24px;
  height: auto;
  z-index: 1;
}

.task-button-selected {
  border: 1px solid #6182ff !important;
  background: #fff;
  box-shadow: 0 0 8px 0 rgba(239, 251, 255, 0.2) !important;
  //   padding-left: 24px !important;
}

.algorithm-card {
  border-radius: 8px;

  border: 1px solid rgba(5, 5, 5, 0.06);
  background: linear-gradient(180deg, #edf1ff 0%, #fff 100%);
  padding: 20px;
  transition: all 0.3s ease;
  min-height: 120px;

  &:hover {
    box-shadow: 0 0 12px 0 rgba(189, 172, 255, 0.4);
    transform: translateY(-2px);
  }
}

.algorithm-grid {
  min-height: 200px;
}

// 过渡动画
.algorithm-list-enter-active,
.algorithm-list-leave-active {
  transition: all 0.3s ease;
}

.algorithm-list-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.algorithm-list-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.algorithm-list-move {
  transition: transform 0.3s ease;
}

.algorithm-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.algorithm-select-btn {
  width: 60px;
  height: 32px;
  padding: 0;
  border-radius: 8px;
  background: #4d6de4;
  color: #fff;
  // border: 1px solid #BDACFF;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  flex-shrink: 0;

  &:hover {
    background: #6182ff;
    // box-shadow: 0 0 8px 0 rgba(239, 251, 255, 0.20);
  }
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

// 已选择算法卡片样式
.selected-algorithm-card {
  border: 1px solid #bdacff;

  padding: 20px;
  position: relative;
  border-radius: 8px;
  border-radius: 8px;
  border: 1px solid #6182ff;
  background: linear-gradient(180deg, #edf1ff 0%, #fff 100%);
  box-shadow: 0 0 8px 0 rgba(239, 251, 255, 0.2);
}

.selected-algorithm-icon {
  position: absolute;
  top: -1px;
  left: -1px;
  width: 24px;
  height: 24px;
  z-index: 1;
}

.selected-badge {
  padding: 4px 12px;
  border-radius: 8px;
  background: rgba(49, 186, 255, 0.2);
  border: 1px solid #31baff;
  color: #31baff;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

// 训练进度容器
.training-progress-container {
  padding: 24px 0;
}

.hourglass-icon {
  width: 24px;
  height: 24px;
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }

  50% {
    transform: rotate(180deg);
  }

  100% {
    transform: rotate(180deg);
  }
}

// 自定义进度条样式
:deep(.el-progress-bar__outer) {
  background: rgba(255, 255, 255, 0.1) !important;
  border-radius: 6px;
}

:deep(.el-progress-bar__inner) {
  border-radius: 6px;
  background: linear-gradient(90deg, #31baff 0%, #8b7fff 100%) !important;
}

// 高级模式切换按钮
.advanced-toggle-btn {
  display: flex;
  align-items: center;
  color: #3172ff;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: opacity 0.3s ease;

  &:hover {
    opacity: 0.8;
  }
}

// 虚线分隔线
.dotted-divider {
  width: 100%;
  height: 1px;
  background-image: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 50%
  );
  background-size: 8px 1px;
  background-repeat: repeat-x;
}
</style>

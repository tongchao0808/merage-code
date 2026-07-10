<template>
    <div class="p-5 min-h-[calc(100vh-100px)]">
        <div class="full-files-container">
            <div class="flex justify-between items-center mb-4">
                <span class="text-[20px] font-medium text-[#000]">上传文件列表</span>
                <!-- <el-link :underline="false" @click="goBack">
                    <el-icon><ArrowLeft /></el-icon>
                    返回
                </el-link> -->
            </div>

            <div class="card-container">
                <div v-loading="allFilesLoading">
                    <div class="overflow-x-auto">
                        <el-table :data="allFilesList" style="width: 100%" class="custom-table" stripe>
                            <el-table-column prop="fileName" label="文件名称" min-width="200" show-overflow-tooltip>
                                <template #default="{ row }">
                                    <div class="flex items-center gap-2">
                                        <svg-icon icon-class="csv-icon" class-name="csv-icon"></svg-icon>
                                        <span class="text-[#000000e0] text-[14px]">{{ row.fileName }}</span>
                                    </div>
                                </template>
                            </el-table-column>
                            <el-table-column prop="fileType" label="文件类型" width="100" />
                            <el-table-column prop="fileSize" label="文件大小" width="120" />
                            <el-table-column prop="fileLine" label="行数" width="100" />
                            <el-table-column prop="fileRow" label="列数" width="100" />
                            <el-table-column prop="createTime" label="上传时间" width="180" />
                            <el-table-column label="操作" width="320" fixed="right">
                                <template #default="{ row }">
                                    <el-button link type="primary" @click="viewFileData(row)">
                                        <svg-icon icon-class="eye-view" class-name='icon-class'></svg-icon>
                                        <span>预览</span>
                                    </el-button>
                                    <el-button link type="primary" @click="goToNextStep(row)">
                                        <svg-icon icon-class="next-arrow" class-name='icon-class'></svg-icon>
                                        <span>下一步</span>
                                    </el-button>
                                    <el-button @click="downloadFile(row)" link type="primary">
                                        <el-icon class="action-icon"><Download /></el-icon>
                                        <span>下载</span>
                                    </el-button>

                                    <el-button class="action-btn delete-btn" @click="handleDelete(row)">
                                        <img src="@/assets/images/dataExploration-del.svg" alt="删除" class="action-icon" />
                                        <span>删除</span>
                                    </el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>

                    <!-- 分页 -->
                    <div class="flex justify-end mt-4">
                        <el-pagination 
                            v-model:current-page="allFilesQuery.pageNum" 
                            v-model:page-size="allFilesQuery.pageSize"
                            :page-sizes="[10, 20, 50, 100]" 
                            :total="allFilesTotal"
                            layout="total, sizes, prev, pager, next, jumper" 
                            @size-change="handleAllFilesSizeChange"
                            @current-change="handleAllFilesPageChange" 
                        />
                    </div>
                </div>
            </div>
        </div>

        <!-- 查看文件数据弹窗 -->
        <el-dialog v-model="viewDialogVisible" :title="viewDialogTitle" width="85%" :close-on-click-modal="false"
            destroy-on-close>
            <DataPreview v-if="viewDialogVisible" ref="dialogPreviewRef" :file-url="currentViewFileUrl"
                :max-height="600" />
            <template #footer>
                <!-- <el-button @click="viewDialogVisible = false">关闭</el-button> -->
            </template>
        </el-dialog>
    </div>
</template>

<script setup name="DataFileList">
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowLeft, Download } from "@element-plus/icons-vue";
import {
    listDatasets,
    deleteDataset,
} from "@/api/machineLearning";
import DataPreview from "@/components/DataPreview/index.vue";
import { downloadGet } from '@/utils/request'

const router = useRouter();

// 查看文件弹窗
const viewDialogVisible = ref(false);
const viewDialogTitle = ref("数据预览");
const currentViewFileUrl = ref("");
const dialogPreviewRef = ref();

// 所有文件列表
const allFilesList = ref([]);
const allFilesLoading = ref(false);
const allFilesTotal = ref(0);
const allFilesQuery = reactive({
    pageNum: 1,
    pageSize: 10,
});

// 初始化加载
onMounted(() => {
    loadAllFiles();
});

// 返回上一页
const goBack = () => {
    router.back();
};

// 加载所有文件列表
const loadAllFiles = async () => {
    allFilesLoading.value = true;
    try {
        const res = await listDatasets({
            pageNum: allFilesQuery.pageNum,
            pageSize: allFilesQuery.pageSize,
        });

        if (res.code === 200) {
            allFilesList.value =
                res.rows.map((item) => ({
                    ...item,
                    fileSize: formatFileSize(item.fileSize || 0),
                })) || [];
            allFilesTotal.value = res.total || 0;
        }
    } catch (error) {
        console.error("Load all files error:", error);
        ElMessage.error("加载文件列表失败");
    } finally {
        allFilesLoading.value = false;
    }
};

// 分页大小改变
const handleAllFilesSizeChange = (size) => {
    allFilesQuery.pageSize = size;
    allFilesQuery.pageNum = 1;
    loadAllFiles();
};

// 页码改变
const handleAllFilesPageChange = (page) => {
    allFilesQuery.pageNum = page;
    loadAllFiles();
};

// 查看文件数据
const viewFileData = async (file) => {
    try {
        // 设置弹窗信息并打开
        viewDialogTitle.value = `${file.fileName} - 数据预览`;
        currentViewFileUrl.value = file.filePath;
        viewDialogVisible.value = true;
    } catch (error) {
        ElMessage.error("查看文件失败");
        console.error("View file error:", error);
    }
};

// 跳转到下一步（数据探查）
const goToNextStep = (file) => {
    router.push({
        path: "/dataDetails",
        query: {
            id: file.id,
        },
    });
};

// 下载文件
const downloadFile = (file) => {
    downloadGet(file.filePath, file.fileName);
};

// 删除数据集
const handleDelete = async (row) => {
    try {
        await ElMessageBox.confirm(
            `确定要删除数据集"${row.fileName}"吗？`,
            "删除确认",
            {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
            }
        );

        await deleteDataset(row.id);
        ElMessage.success("删除成功");

        // 刷新列表
        loadAllFiles();
    } catch (error) {
        if (error !== "cancel") {
            ElMessage.error("删除失败");
        }
    }
};

// 格式化文件大小
const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + sizes[i];
};
</script>

<style scoped lang="scss">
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
    background: transparent;

    .action-icon {
        width: 16px;
        height: 16px;
    }

    &:hover {
        opacity: 0.8;
    }
}

.csv-icon {
    width: 32px;
    height: 32px;
}

.icon-class {
    width: 16px;
    height: 16px;
    margin-right: 4px;
}

.delete-btn {
    color: #bf1d1d;

    &:hover {
        background: rgba(191, 29, 29, 0.1);
    }
}

.card-container {
    background: transparent;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 16px;
}

/* 全部文件容器样式 */
.full-files-container {
    border-radius: 12px;
    border: 1px solid #FFF;
    background: #FAFAFA;
    backdrop-filter: blur(8px);
    padding: 24px;
}
</style>

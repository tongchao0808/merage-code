<template>
    <div class="p-5 min-h-[calc(100vh-100px)]">
        <div class="flex gap-[12px]">
            <!-- 左侧内容区 -->
            <div class="flex-1 flex flex-col gap-[12px] min-w-0" :class="currentFile ? 'max-w-[calc(100vw-400px-200px)]' : ''" style="border-radius: 12px;border: 1px solid #fff;background:#FAFAFA;backdrop-filter: blur(8px);padding: 0 16px 16px 16px;">
                <div class="">
                        <div class="flex justify-between items-center pt-[12px]">
                            <span class="text-[16px] text-[#000]">最近上传数据</span>
                            <el-link :underline="false" @click="goToFileList">
                                查看更多 
                                <el-icon><ArrowRight /></el-icon>
                            </el-link>
                        </div>
                </div>
                <!-- 上传模块 -->
                <div shadow="hover" class="">
                    <DatasetUpload ref="uploadRef" :file-size="100" :file-type="['csv']" action="/minIo/upload"
                        @success="handleUploadSuccess" @error="handleUploadError" />
                </div>

                <!-- 数据预览 -->
                <div v-if="currentPreviewUrl" class="card-container">
                    <div class="card-header">
                        <div class="flex justify-between items-center">
                            <span class="">数据预览</span>
                            <el-button link type="primary" @click="viewFullData">查看完整数据 →</el-button>
                        </div>
                    </div>
                    <div class="card-body overflow-x-auto">
                        <DataPreview :file-url="currentPreviewUrl" :limit="20" :max-height="300" />
                    </div>
                </div>

                <!-- 最近上传的文件列表 -->
                <div class="card-container">
                    <div class="">
                        <div v-if="recentFiles.length === 0" class="py-10">
                            <el-empty description="暂无上传记录" />
                        </div>
                        <div v-else class="overflow-x-auto">
                            <el-table :data="recentFiles" style="width: 100%" class="custom-table" stripe>
                                <el-table-column prop="fileName" label="文件名称" min-width="200" show-overflow-tooltip>
                                    <template #default="{ row }">
                                        <div class="flex items-center gap-2">
                                            <svg-icon icon-class="csv-icon" class-name="csv-icon"></svg-icon>
                                            <span class="text-[#000000e0] text-[14px]">{{ row.fileName }}</span>
                                        </div>
                                    </template>
                                </el-table-column>
                                <el-table-column prop="uploadTime" label="上传时间" width="180" />
                                <el-table-column prop="fileSize" label="文件大小" width="120" />
                                <el-table-column label="操作" width="240">
                                    <template #default="{ row }">
                                        <el-button link type="primary" @click="viewFileData(row)">
                                            <svg-icon icon-class="eye-view" class-name='icon-class'></svg-icon>
                                            <span>预览</span>
                                        </el-button>
                                       
                                        <el-button link type="primary" @click="goToNextStep(row)">
                                           <svg-icon icon-class="next-arrow" class-name='icon-class'></svg-icon>
                                            <span>下一步</span>
                                        </el-button>
                                    </template>
                                </el-table-column>
                            </el-table>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右侧快速操作区 - 仅在有当前文件时显示 -->
            <div v-if="currentFile" class="w-80 flex flex-col gap-[12px]">
                <!-- 文件信息 -->
                <div v-if="currentFile" class="card-container info-card">
                    <div class="card-header">
                        <span>文件信息</span>
                    </div>
                    <div class="card-body">
                        <div class="flex justify-between py-3">
                            <span class="text-sm -50 w-[60px]">文件名:</span>
                            <span class="text-sm font-medium ">{{
                                currentFile.fileName
                                }}</span>
                        </div>
                        <div class="flex justify-between py-3">
                            <span class="text-sm -50 w-[80px]">大小:</span>
                            <span class="text-sm font-medium ">{{
                                currentFile.fileSize
                                }}</span>
                        </div>
                        <div class="flex justify-between py-3">
                            <span class="text-sm -50 w-[80px]">格式:</span>
                            <span class="text-sm font-medium ">{{
                                currentFile.format
                                }}</span>
                        </div>
                        <div class="flex justify-between py-3">
                            <span class="text-sm -50 w-[80px]">行数:</span>
                            <span class="text-sm font-medium ">{{
                                currentFile.rows
                                }}</span>
                        </div>
                        <div class="flex justify-between py-3">
                            <span class="text-sm -50 w-[80px]">列数:</span>
                            <span class="text-sm font-medium ">{{
                                currentFile.columns
                                }}</span>
                        </div>
                    </div>
                </div>

                <!-- 文件凭证 -->
                <div v-if="currentFile" class="card-container info-card">
                    <div class="card-header">
                        <span>文件凭证</span>
                    </div>
                    <div class="card-body">
                        <div class="text-xs -50 mb-2">file ID</div>
                        <el-input v-model="currentFile.fileId" readonly class="mb-2 credential-input">
                            <template #suffix>
                                <el-button :icon="CopyDocument" link type="primary" @click="copyFileId" />
                            </template>
                        </el-input>
                        <div class="text-xs -50">该文件凭证用于后续操作</div>
                    </div>
                </div>

                <!-- 快速操作 -->
                <div v-if="false" class="card-container">
                    <div class="card-header">
                        <span>快速操作</span>
                    </div>
                    <div class="card-body">
                        <div class="flex flex-col gap-3">
                            <button @click="loadSampleData"
                                class="w-full p-5 border border-gray-200 rounded-lg bg-white hover:border-blue-500 hover:bg-blue-50 transition-all text-left">
                                <div class="text-base font-medium text-gray-800 mb-1">
                                    加载示例数据
                                </div>
                                <div class="text-xs text-gray-500">体验平台功能</div>
                            </button>
                            <button @click="showDatabaseDialog"
                                class="w-full p-5 border border-gray-200 rounded-lg bg-white hover:border-blue-500 hover:bg-blue-50 transition-all text-left">
                                <div class="text-base font-medium text-gray-800 mb-1">
                                    连接数据库
                                </div>
                                <div class="text-xs text-gray-500">MySQL、Postgre SQL</div>
                            </button>
                        </div>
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



        <!-- 连接数据库弹窗 -->
        <el-dialog v-model="databaseDialogVisible" title="连接数据库" width="600px" :close-on-click-modal="false">
            <el-form :model="databaseForm" label-width="100px">
                <el-form-item label="数据库类型">
                    <el-select v-model="databaseForm.type" placeholder="请选择数据库类型">
                        <el-option label="MySQL" value="mysql" />
                        <el-option label="PostgreSQL" value="postgresql" />
                    </el-select>
                </el-form-item>
                <el-form-item label="主机地址">
                    <el-input v-model="databaseForm.host" placeholder="例如: 192.168.1.100" />
                </el-form-item>
                <el-form-item label="端口">
                    <el-input v-model="databaseForm.port" placeholder="例如: 3306" />
                </el-form-item>
                <el-form-item label="数据库名">
                    <el-input v-model="databaseForm.database" placeholder="请输入数据库名称" />
                </el-form-item>
                <el-form-item label="用户名">
                    <el-input v-model="databaseForm.username" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="密码">
                    <el-input v-model="databaseForm.password" type="password" placeholder="请输入密码" show-password />
                </el-form-item>
                <el-form-item label="备注说明">
                    <el-input v-model="databaseForm.remark" type="textarea" placeholder="例如: 生产环境 订单数据库" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="databaseDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="connectDatabase">连接测试</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup name="DataAccess">
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { CopyDocument, ArrowRight, Download } from "@element-plus/icons-vue";
import {
    listDatasets,
    addDataset,
    getDatasetInfo,
    deleteDataset,
} from "@/api/machineLearning";
import DatasetUpload from "@/components/DatasetUpload/index.vue";
import DataPreview from "@/components/DataPreview/index.vue";
import { downloadGet } from '@/utils/request'
const router = useRouter();

// 上传相关
const uploadRef = ref();

// 当前文件信息
const currentFile = ref(null);

// 当前预览URL
const currentPreviewUrl = ref("");

// 最近上传的文件列表
const recentFiles = ref([]);

// 查看文件弹窗
const viewDialogVisible = ref(false);
const viewDialogTitle = ref("数据预览");
const currentViewFileUrl = ref("");
const dialogPreviewRef = ref();

// 数据库连接弹窗
const databaseDialogVisible = ref(false);
const databaseForm = reactive({
    type: "mysql",
    host: "",
    port: "3306",
    database: "",
    username: "",
    password: "",
    remark: "",
});

// 初始化加载最近上传的文件
onMounted(() => {
    loadRecentFiles();
});

// 上传成功处理
const handleUploadSuccess = async (fileInfo) => {
    try {
        // fileInfo 结构: {filename, fileSize, colCount, rowCount, fileType, url, status}

        // 保存数据集信息
        const datasetData = {
            fileName: fileInfo.filename,
            fileType: fileInfo.fileType,
            fileSize: fileInfo.fileSize,
            fileLine: fileInfo.rowCount, // 行数
            fileRow: fileInfo.colCount, // 列数
            filePath: fileInfo.url,
        };

        const addRes = await addDataset(datasetData);

        if (addRes.code !== 200) {
            throw new Error(addRes.msg || "数据集保存失败");
        }

        // 获取保存后的数据集ID
        const datasetId = addRes.data?.id || addRes.data;

        // 设置当前文件信息
        currentFile.value = {
            fileId: datasetId,
            fileName: fileInfo.filename,
            fileSize: formatFileSize(fileInfo.fileSize),
            format: fileInfo.fileType.toUpperCase(),
            rows: fileInfo.rowCount,
            columns: fileInfo.colCount,
            uploadTime: formatDateTime(new Date()),
        };

        // 保存当前预览的文件URL，触发预览组件加载
        currentPreviewUrl.value = fileInfo.url;

        // 刷新最近上传列表
        loadRecentFiles();
    } catch (error) {
        ElMessage.error(error.message || "保存数据集失败");
        console.error("Save dataset error:", error);
    }
};

// 上传失败处理
const handleUploadError = (error) => {
    console.error("Upload error:", error);
};

// 查看完整数据
const viewFullData = () => {
    if (!currentFile.value) return;

    viewDialogTitle.value = `${currentFile.value.fileName} - 完整数据`;
    currentViewFileUrl.value = currentPreviewUrl.value;
    viewDialogVisible.value = true;
};

// 加载最近上传的文件列表
const loadRecentFiles = async () => {
    try {
        const res = await listDatasets({
            pageNum: 1,
            pageSize: 5,
        });

        if (res.code === 200 && res.rows) {
            recentFiles.value = res.rows.map((item) => ({
                id: item.id,
                fileId: item.id,
                fileName: item.fileName,
                filePath: item.filePath, // 使用filePath
                uploadTime: item.createTime || formatDateTime(new Date()),
                fileSize: formatFileSize(item.fileSize || 0),
            }));
        }
    } catch (error) {
        console.error("Load recent files error:", error);
    }
};

// 查看文件数据
const viewFileData = async (file) => {
    try {
        // 获取数据集详情
        const detailRes = await getDatasetInfo(file.id);

        if (detailRes.code !== 200) {
            throw new Error(detailRes.msg || "获取数据集信息失败");
        }

        const fileUrl = detailRes.data.filePath;

        // 设置弹窗信息并打开
        viewDialogTitle.value = `${file.fileName} - 数据预览`;
        currentViewFileUrl.value = fileUrl;
        viewDialogVisible.value = true;
    } catch (error) {
        ElMessage.error(error.message || "查看文件失败");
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

// 跳转到文件列表页面
const goToFileList = () => {
    router.push('/dataFileList');
};

// 复制文件ID
const copyFileId = () => {
    if (currentFile.value?.fileId) {
        navigator.clipboard.writeText(currentFile.value.fileId);
        ElMessage.success("文件凭证已复制到剪贴板");
    }
};

// 加载示例数据
const loadSampleData = () => {
    ElMessage.info("示例数据功能开发中...");
    // TODO: 实现示例数据加载逻辑
};

// 显示数据库连接弹窗
const showDatabaseDialog = () => {
    databaseDialogVisible.value = true;
};

// 连接数据库
const connectDatabase = () => {
    ElMessage.success("正在连接数据库...");
    // 这里添加实际的数据库连接逻辑
    setTimeout(() => {
        ElMessage.success("数据库连接成功!");
        databaseDialogVisible.value = false;
    }, 1000);
};

// 格式化文件大小
const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + sizes[i];
};

// 格式化日期时间
const formatDateTime = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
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
        loadRecentFiles();
    } catch (error) {
        if (error !== "cancel") {
            ElMessage.error("删除失败");
        }
    }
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
    //   margin-right: 8px;
    background: transparent;

    .action-icon {
        width: 16px;
        height: 16px;
    }

    &:hover {
        opacity: 0.8;
    }
}
.csv-icon{
    width: 32px;
    height: 32px;
}
.icon-class{
    width: 16px;
height: 16px;
margin-right: 4px;
}
.view-btn {
    &:hover {
        background: rgba(49, 186, 255, 0.1);
    }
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
    // margin-bottom: 16px;
}

.card-header {
    padding: 18px 20px;
    font-weight: 500;
    font-size: 16px;
    font-weight: 400;
    color: #000;
}

.card-body {
    padding: 20px;
}

/* 全部文件容器样式 */
.full-files-container {
    border-radius: 12px;
    border: 1px solid #FFF;
    background: #FAFAFA;
    backdrop-filter: blur(8px);
    padding: 12px 16px 16px 16px;
}

/* 文件信息和文件凭证特殊样式 */
.info-card {
    border-radius: 12px;
    border: 1px solid #FFF;
    background: #FAFAFA;
    backdrop-filter: blur(8px);
}

.info-card .card-header {
    border-bottom: none;
}




</style>

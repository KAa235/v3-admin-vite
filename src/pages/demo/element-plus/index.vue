<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Rank } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 拖动相关状态
const isDragging = ref<boolean>(false)
const draggedRows = ref<TableData[]>([])
const isDropZoneActive = ref<boolean>(false)
const selectedRows = ref<TableData[]>([])
const tableRef = useTemplateRef("tableRef")

// #region 增
const DEFAULT_FORM_DATA: CreateOrUpdateTableRequestData = {
  id: undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref<CreateOrUpdateTableRequestData>(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<CreateOrUpdateTableRequestData> = {
  username: [{ required: true, trigger: "blur", message: "请输入用户名" }],
  password: [{ required: true, trigger: "blur", message: "请输入密码" }]
}

function handleCreateOrUpdate() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    const api = formData.value.id === undefined ? createTableDataApi : updateTableDataApi
    api(formData.value).then(() => {
      ElMessage.success("操作成功")
      dialogVisible.value = false
      getTableData()
    }).finally(() => {
      loading.value = false
    })
  })
}

function resetForm() {
  formRef.value?.clearValidate()
  formData.value = cloneDeep(DEFAULT_FORM_DATA)
}
// #endregion

// #region 删
function handleDelete(row: TableData) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 前端模拟删除
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      tableData.value.splice(index, 1)
      ElMessage.success("删除成功")
    }
  })
}

// 批量删除功能
function handleBatchDelete() {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要删除的数据")
    return
  }
  
  ElMessageBox.confirm(`正在删除 ${selectedRows.value.length} 条数据，确认删除？`, "批量删除", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 前端模拟批量删除
    const selectedIds = selectedRows.value.map(row => row.id)
    tableData.value = tableData.value.filter(item => !selectedIds.includes(item.id))
    ElMessage.success("批量删除成功")
    selectedRows.value = []
  })
}

// 拖动开始 - 支持单行和多行拖动
function handleDragStart(event: DragEvent, row?: TableData) {
  isDragging.value = true
  
  // 如果传入了row参数，且当前行未被选中，则只拖动这一行
  if (row && !selectedRows.value.some(selectedRow => selectedRow.id === row.id)) {
    draggedRows.value = [row]
  } 
  // 否则拖动所有选中的行
  else {
    draggedRows.value = [...selectedRows.value]
    // 如果没有选中任何行，但拖动了某一行，则拖动该行
    if (draggedRows.value.length === 0 && row) {
      draggedRows.value = [row]
    }
  }
  
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', JSON.stringify(draggedRows.value))
  }
}

// 拖动结束
function handleDragEnd() {
  isDragging.value = false
  draggedRows.value = []
  isDropZoneActive.value = false
}

// 拖动到删除区域
function handleDragOver(event: DragEvent) {
  event.preventDefault()
  isDropZoneActive.value = true
}

// 离开删除区域
function handleDragLeave() {
  isDropZoneActive.value = false
}

// 放置到删除区域 - 批量删除
function handleDrop(event: DragEvent) {
  event.preventDefault()
  isDropZoneActive.value = false
  
  if (draggedRows.value.length > 0) {
    // 前端模拟删除
    const draggedIds = draggedRows.value.map(row => row.id)
    const deletedCount = draggedRows.value.length
    
    tableData.value = tableData.value.filter(item => !draggedIds.includes(item.id))
    
    // 清空选中状态
    selectedRows.value = selectedRows.value.filter(row => !draggedIds.includes(row.id))
    
    ElMessage.success(deletedCount > 1 ? `成功删除 ${deletedCount} 条数据` : "删除成功")
    
    isDragging.value = false
    draggedRows.value = []
  }
}

// 选择行变化
function handleSelectionChange(selection: TableData[]) {
  selectedRows.value = selection
}

// 表格行类名函数，添加拖动功能
function getRowClassName({ row }: { row: TableData }) {
  const isSelected = selectedRows.value.some(selectedRow => selectedRow.id === row.id)
  const isDragging = draggedRows.value.some(draggedRow => draggedRow.id === row.id)
  
  return isSelected ? 'selected-row' : isDragging ? 'dragging-row' : ''
}
// #endregion

// #region 改
function handleUpdate(row: TableData) {
  dialogVisible.value = true
  formData.value = cloneDeep(row)
}
// #endregion

// #region 查
const tableData = ref<TableData[]>([])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function getTableData() {
  loading.value = true
  getTableDataApi({
    currentPage: paginationData.currentPage,
    size: paginationData.pageSize,
    username: searchData.username,
    phone: searchData.phone
  }).then(({ data }) => {
    paginationData.total = data.total
    tableData.value = data.list
  }).catch(() => {
    tableData.value = []
  }).finally(() => {
    loading.value = false
  })
}

function handleSearch() {
  paginationData.currentPage === 1 ? getTableData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 监听分页参数的变化
watch([() => paginationData.currentPage, () => paginationData.pageSize], getTableData, { immediate: true })
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="由 Apifox 提供在线 Mock，数据不具备真实性，仅供简单的 CRUD 操作演示"
      show-icon
    />
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="searchData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="phone" label="手机号">
          <el-input v-model="searchData.phone" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetSearch">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <div>
          <el-button type="primary" :icon="CirclePlus" @click="dialogVisible = true">
            新增用户
          </el-button>
          <el-button type="danger" :icon="Delete" @click="handleBatchDelete">
            批量删除
          </el-button>
        </div>
        <div>
          <el-tooltip content="下载">
            <el-button type="primary" :icon="Download" circle />
          </el-tooltip>
          <el-tooltip content="刷新当前页">
            <el-button type="primary" :icon="RefreshRight" circle @click="getTableData" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table 
          ref="tableRef"
          :data="tableData"
          @selection-change="handleSelectionChange"
          row-key="id"
          :row-class-name="getRowClassName"
        >
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column label="拖动" width="60" align="center">
            <template #default="scope">
              <div 
                class="drag-handle"
                draggable="true"
                @dragstart="handleDragStart($event, scope.row)"
                @dragend="handleDragEnd"
              >
                <el-icon><Rank /></el-icon>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="username" label="用户名" align="center" />
          <el-table-column prop="roles" label="角色" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                admin
              </el-tag>
              <el-tag v-else type="warning" effect="plain" disable-transitions>
                {{ scope.row.roles }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="手机号" align="center" />
          <el-table-column prop="email" label="邮箱" align="center" />
          <el-table-column prop="status" label="状态" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success" effect="plain" disable-transitions>
                启用
              </el-tag>
              <el-tag v-else type="danger" effect="plain" disable-transitions>
                禁用
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" align="center" />
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdate(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDelete(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pager-wrapper">
        <el-pagination
          background
          :layout="paginationData.layout"
          :page-sizes="paginationData.pageSizes"
          :total="paginationData.total"
          :page-size="paginationData.pageSize"
          :current-page="paginationData.currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 删除区域 -->
    <div 
      class="delete-zone"
      :class="{ 'active': isDropZoneActive }"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      v-show="isDragging || selectedRows.length > 0"
    >
      <el-icon class="delete-icon"><Delete /></el-icon>
      <span>{{ selectedRows.length > 0 ? `拖动选中的 ${selectedRows.length} 条数据到此处删除` : '拖放到此处删除' }}</span>
    </div>
    
    <!-- 新增/修改 -->
    <el-dialog
      v-model="dialogVisible"
      :title="formData.id === undefined ? '新增用户' : '修改用户'"
      width="30%"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" label-position="left">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="formData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="formData.id === undefined" prop="password" label="密码">
          <el-input v-model="formData.password" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdate">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.el-alert {
  margin-bottom: 20px;
}

.search-wrapper {
  margin-bottom: 20px;
  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

// 拖动相关样式
:deep(.selected-row) {
  background-color: var(--el-color-primary-light-8);
}

:deep(.dragging-row) {
  opacity: 0.6;
  background-color: var(--el-color-primary-light-7);
}

.drag-handle {
  cursor: move;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
  }
  
  &:active {
    transform: scale(0.9);
  }
}

// 删除区域样式
.delete-zone {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 300px;
  height: 80px;
  background-color: #f5f5f5;
  border: 2px dashed #ccc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  z-index: 1000;
  
  &.active {
    background-color: #fef0f0;
    border-color: var(--el-color-danger);
    transform: translateX(-50%) scale(1.05);
    
    .delete-icon {
      color: var(--el-color-danger);
    }
    
    span {
      color: var(--el-color-danger);
      font-weight: bold;
    }
  }
  
  .delete-icon {
    font-size: 24px;
    color: #999;
  }
  
  span {
    color: #666;
    font-size: 14px;
  }
}
</style>

<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// #region 多选和拖动删除功能
const isDragging = ref<boolean>(false)
const isOverDeleteZone = ref<boolean>(false)
const draggedRow = ref<TableData | null>(null)
const selectedRows = ref<TableData[]>([])

function handleSelectionChange(selection: TableData[]) {
  selectedRows.value = selection
}

function handleDragStart(row: TableData) {
  isDragging.value = true
  draggedRow.value = row
}

function handleDragEnd() {
  isDragging.value = false
  draggedRow.value = null
  isOverDeleteZone.value = false
}

function handleDeleteZoneDragOver(event: DragEvent) {
  event.preventDefault()
  isOverDeleteZone.value = true
}

function handleDeleteZoneDragLeave() {
  isOverDeleteZone.value = false
}

function handleDeleteZoneDrop(event: DragEvent) {
  event.preventDefault()
  isOverDeleteZone.value = false

  // 如果有选中的数据，删除所有选中的数据
  if (selectedRows.value.length > 0) {
    handleBatchDeleteByDrag()
  } else if (draggedRow.value) {
    // 如果没有选中数据，只删除拖动的这一条
    handleSingleDelete(draggedRow.value)
  }
}

// 单条删除（前端模拟）
function handleSingleDelete(row: TableData) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 前端模拟删除，过滤掉要删除的数据
    console.log("删除的数据编号:", row.id)
    tableData.value = tableData.value.filter(item => item.id !== row.id)
    paginationData.total = paginationData.total - 1
    ElMessage.success("删除成功")
  })
}

// 批量删除（通过拖动，前端模拟）
function handleBatchDeleteByDrag() {
  const deleteIds = selectedRows.value.map(row => row.id)
  ElMessageBox.confirm(`正在删除 ${selectedRows.value.length} 条数据，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 前端模拟批量删除，过滤掉要删除的数据
    console.log("删除的数据编号:", deleteIds)
    tableData.value = tableData.value.filter(item => !deleteIds.includes(item.id))
    paginationData.total = paginationData.total - selectedRows.value.length
    ElMessage.success("批量删除成功")
    selectedRows.value = []
  })
}
// #endregion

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

// #region 删（操作列删除按钮，前端模拟）
function handleDelete(row: TableData) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 前端模拟删除
    console.log("删除的数据编号:", row.id)
    tableData.value = tableData.value.filter(item => item.id !== row.id)
    paginationData.total = paginationData.total - 1
    ElMessage.success("删除成功")
  })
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
          <el-tag v-if="selectedRows.length > 0" type="danger" effect="plain">
            已选择 {{ selectedRows.length }} 条数据，拖动任意一行到删除区域进行批量删除
          </el-tag>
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
        <el-table :data="tableData" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="username" label="用户名" align="center">
            <template #default="scope">
              <div
                draggable="true"
                class="draggable-cell"
                @dragstart="handleDragStart(scope.row)"
                @dragend="handleDragEnd"
              >
                {{ scope.row.username }}
              </div>
            </template>
          </el-table-column>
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
      v-show="isDragging"
      class="delete-zone"
      :class="{ 'delete-zone-active': isOverDeleteZone }"
      @dragover="handleDeleteZoneDragOver"
      @dragleave="handleDeleteZoneDragLeave"
      @drop="handleDeleteZoneDrop"
    >
      <el-icon class="delete-icon">
        <Delete />
      </el-icon>
      <span class="delete-text">
        {{ selectedRows.length > 0 ? `拖放删除已选中的 ${selectedRows.length} 条数据` : '拖放到此处删除' }}
      </span>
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
.draggable-cell {
  cursor: move;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--el-fill-color-light);
  }
}

.delete-zone {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 300px;
  height: 80px;
  background-color: #fef0f0;
  border: 2px dashed #f56c6c;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
  z-index: 1000;

  .delete-icon {
    font-size: 28px;
    color: #f56c6c;
  }

  .delete-text {
    font-size: 14px;
    color: #f56c6c;
  }
}

.delete-zone-active {
  background-color: #f56c6c;
  transform: translateX(-50%) scale(1.05);

  .delete-icon,
  .delete-text {
    color: #fff;
  }
}
</style>

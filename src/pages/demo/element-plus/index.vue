<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Lock } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 冻结列相关状态
const frozenColumns = ref<Set<string>>(new Set())
const originalColumnOrder = ref<string[]>([])

// 初始化原始列顺序
onMounted(() => {
  originalColumnOrder.value = ['selection', 'username', 'roles', 'phone', 'email', 'status', 'createTime', 'operation']
})

// 切换列冻结状态
function toggleColumnFreeze(columnKey: string) {
  if (frozenColumns.value.has(columnKey)) {
    // 解冻列
    frozenColumns.value.delete(columnKey)
  } else {
    // 冻结列
    frozenColumns.value.add(columnKey)
  }
}

// 获取列的固定属性
function getColumnFixed(columnKey: string) {
  if (frozenColumns.value.has(columnKey)) {
    return 'left'
  }
  return columnKey === 'operation' ? 'right' : false
}

// 获取列的样式
function getColumnCellStyle(columnKey: string) {
  if (frozenColumns.value.has(columnKey)) {
    return {
      backgroundColor: '#f5f5f5'
    }
  }
  return {}
}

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
    deleteTableDataApi(row.id).then(() => {
      ElMessage.success("删除成功")
      getTableData()
    })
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
          <el-button type="danger" :icon="Delete">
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
        <el-table :data="tableData">
          <!-- 选择列 -->
          <el-table-column 
            type="selection" 
            width="50" 
            align="center"
            :fixed="getColumnFixed('selection')"
            :cell-style="getColumnCellStyle('selection')"
          >
            <template #header>
              <div class="column-header">
                <span>选择</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('selection') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('selection')"
                  title="冻结在左侧"
                />
              </div>
            </template>
          </el-table-column>
          
          <!-- 用户名列 -->
          <el-table-column 
            prop="username" 
            label="用户名" 
            align="center" 
            :fixed="getColumnFixed('username')"
            :cell-style="getColumnCellStyle('username')"
          >
            <template #header>
              <div class="column-header">
                <span>用户名</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('username') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('username')"
                  title="冻结在左侧"
                />
              </div>
            </template>
          </el-table-column>
          
          <!-- 角色列 -->
          <el-table-column 
            prop="roles" 
            label="角色" 
            align="center" 
            :fixed="getColumnFixed('roles')"
            :cell-style="getColumnCellStyle('roles')"
          >
            <template #header>
              <div class="column-header">
                <span>角色</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('roles') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('roles')"
                  title="冻结在左侧"
                />
              </div>
            </template>
            <template #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                admin
              </el-tag>
              <el-tag v-else type="warning" effect="plain" disable-transitions>
                {{ scope.row.roles }}
              </el-tag>
            </template>
          </el-table-column>
          
          <!-- 手机号列 -->
          <el-table-column 
            prop="phone" 
            label="手机号" 
            align="center" 
            :fixed="getColumnFixed('phone')"
            :cell-style="getColumnCellStyle('phone')"
          >
            <template #header>
              <div class="column-header">
                <span>手机号</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('phone') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('phone')"
                  title="冻结在左侧"
                />
              </div>
            </template>
          </el-table-column>
          
          <!-- 邮箱列 -->
          <el-table-column 
            prop="email" 
            label="邮箱" 
            align="center" 
            :fixed="getColumnFixed('email')"
            :cell-style="getColumnCellStyle('email')"
          >
            <template #header>
              <div class="column-header">
                <span>邮箱</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('email') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('email')"
                  title="冻结在左侧"
                />
              </div>
            </template>
          </el-table-column>
          
          <!-- 状态列 -->
          <el-table-column 
            prop="status" 
            label="状态" 
            align="center" 
            :fixed="getColumnFixed('status')"
            :cell-style="getColumnCellStyle('status')"
          >
            <template #header>
              <div class="column-header">
                <span>状态</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('status') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('status')"
                  title="冻结在左侧"
                />
              </div>
            </template>
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success" effect="plain" disable-transitions>
                启用
              </el-tag>
              <el-tag v-else type="danger" effect="plain" disable-transitions>
                禁用
              </el-tag>
            </template>
          </el-table-column>
          
          <!-- 创建时间列 -->
          <el-table-column 
            prop="createTime" 
            label="创建时间" 
            align="center" 
            :fixed="getColumnFixed('createTime')"
            :cell-style="getColumnCellStyle('createTime')"
          >
            <template #header>
              <div class="column-header">
                <span>创建时间</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('createTime') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('createTime')"
                  title="冻结在左侧"
                />
              </div>
            </template>
          </el-table-column>
          
          <!-- 操作列 -->
          <el-table-column 
            label="操作" 
            width="150" 
            align="center" 
            :fixed="getColumnFixed('operation')"
            :cell-style="getColumnCellStyle('operation')"
          >
            <template #header>
              <div class="column-header">
                <span>操作</span>
                <el-button
                  :icon="Lock"
                  :type="frozenColumns.has('operation') ? 'primary' : 'default'"
                  size="small"
                  circle
                  @click="toggleColumnFreeze('operation')"
                  title="冻结在左侧"
                />
              </div>
            </template>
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
  
  .column-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    
    span {
      flex: 1;
      text-align: center;
    }
    
    .el-button {
      flex-shrink: 0;
      transition: all 0.3s ease;
      
      &:hover {
        transform: scale(1.1);
      }
    }
  }
  
  // 冻结列样式
  :deep(.el-table__body-wrapper) {
    .el-table__row {
      td {
        transition: background-color 0.3s ease;
      }
    }
  }
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}
</style>

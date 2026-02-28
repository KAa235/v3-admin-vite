<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Setting } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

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

// #region 列设置
interface ColumnConfig {
  prop: string
  label: string
  visible: boolean
  required: boolean
}

const columnConfig = ref<ColumnConfig[]>([
  { prop: "id", label: "编号", visible: false, required: false },
  { prop: "username", label: "用户名", visible: true, required: true },
  { prop: "gender", label: "性别", visible: true, required: false },
  { prop: "roles", label: "角色", visible: true, required: true },
  { prop: "phone", label: "手机号", visible: false, required: false },
  { prop: "email", label: "邮箱", visible: false, required: false },
  { prop: "status", label: "状态", visible: true, required: false },
  { prop: "address", label: "地址", visible: false, required: false },
  { prop: "createTime", label: "创建时间", visible: true, required: false }
])

const columnDialogVisible = ref<boolean>(false)

function isColumnVisible(prop: string): boolean {
  const column = columnConfig.value.find((col) => col.prop === prop)
  return column?.visible ?? false
}

function handleColumnChange(column: ColumnConfig) {
  if (column.required && !column.visible) {
    column.visible = true
    ElMessage.warning(`${column.label}列不允许隐藏`)
  }
}

function formatCellValue(row: TableData, prop: string): string {
  const value = row[prop as keyof TableData]
  if (value === undefined || value === null || value === "") {
    return "暂无数据"
  }
  return String(value)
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
          <el-tooltip content="列设置">
            <el-button type="primary" :icon="Setting" circle @click="columnDialogVisible = true" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table :data="tableData">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column v-if="isColumnVisible('id')" prop="id" label="编号" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'id') }}
            </template>
          </el-table-column>
          <el-table-column prop="username" label="用户名" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'username') }}
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('gender')" prop="gender" label="性别" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'gender') }}
            </template>
          </el-table-column>
          <el-table-column prop="roles" label="角色" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                admin
              </el-tag>
              <el-tag v-else-if="scope.row.roles" type="warning" effect="plain" disable-transitions>
                {{ scope.row.roles }}
              </el-tag>
              <span v-else>暂无数据</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('phone')" prop="phone" label="手机号" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'phone') }}
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('email')" prop="email" label="邮箱" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'email') }}
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success" effect="plain" disable-transitions>
                启用
              </el-tag>
              <el-tag v-else type="danger" effect="plain" disable-transitions>
                禁用
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('address')" prop="address" label="地址" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'address') }}
            </template>
          </el-table-column>
          <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" align="center">
            <template #default="scope">
              {{ formatCellValue(scope.row, 'createTime') }}
            </template>
          </el-table-column>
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
    <!-- 列设置 -->
    <el-dialog v-model="columnDialogVisible" title="列设置" width="400px">
      <div class="column-setting-wrapper">
        <el-checkbox
          v-for="column in columnConfig"
          :key="column.prop"
          v-model="column.visible"
          :disabled="column.required"
          @change="handleColumnChange(column)"
        >
          {{ column.label }}
          <span v-if="column.required" class="required-tag">(必显)</span>
        </el-checkbox>
      </div>
      <template #footer>
        <el-button @click="columnDialogVisible = false">
          关闭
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
</style>

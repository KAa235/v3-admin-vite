<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import type { Component } from "vue"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Lock, Refresh, RefreshRight, Search, Unlock } from "@element-plus/icons-vue"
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

interface TableColumn {
  prop?: string
  label: string
  align?: string
  width?: string | number
  fixed?: string | boolean
  type?: string
  renderCell?: (row: TableData) => Component | string | null
  originalIndex: number
}

const originalColumns: TableColumn[] = [
  { type: "selection", label: "", width: 50, align: "center", originalIndex: 0 },
  { prop: "username", label: "用户名", align: "center", originalIndex: 1 },
  { prop: "roles", label: "角色", align: "center", originalIndex: 2 },
  { prop: "phone", label: "手机号", align: "center", originalIndex: 3 },
  { prop: "email", label: "邮箱", align: "center", originalIndex: 4 },
  { prop: "status", label: "状态", align: "center", originalIndex: 5 },
  { prop: "createTime", label: "创建时间", align: "center", originalIndex: 6 },
  { label: "操作", width: 150, align: "center", fixed: "right", originalIndex: 7 }
]

const tableColumns = ref<TableColumn[]>([...originalColumns])
const frozenColumns = ref<Set<number>>(new Set())

function toggleFrozen(column: TableColumn) {
  const originalIndex = column.originalIndex
  if (frozenColumns.value.has(originalIndex)) {
    frozenColumns.value.delete(originalIndex)
  } else {
    frozenColumns.value.add(originalIndex)
  }
  reorderColumns()
}

function reorderColumns() {
  const frozen: TableColumn[] = []
  const normal: TableColumn[] = []
  const selection = originalColumns[0]
  const action = originalColumns[7]

  originalColumns.forEach((col, index) => {
    if (index === 0 || index === 7) return
    if (frozenColumns.value.has(col.originalIndex)) {
      frozen.push({ ...col, fixed: "left" })
    } else {
      normal.push({ ...col, fixed: false })
    }
  })

  const actionFixed = frozenColumns.value.has(7)
  tableColumns.value = [
    selection,
    ...frozen,
    ...normal,
    { ...action, fixed: actionFixed ? "left" : "right" }
  ]
}

function isFrozen(column: TableColumn) {
  return frozenColumns.value.has(column.originalIndex)
}

function renderCell(column: TableColumn, row: TableData) {
  if (column.prop === "roles") {
    return row.roles === "admin" ? "admin" : row.roles
  }
  if (column.prop === "status") {
    return row.status ? "启用" : "禁用"
  }
  return row[column.prop as keyof TableData]
}

function getTableCellClassName({
  column
}: {
  row: TableData
  column: { property?: string; label?: string; type?: string }
  rowIndex: number
  columnIndex: number
}) {
  if (column.type === "selection") return ""
  const col = tableColumns.value.find(
    (c) =>
      (column.property && c.prop === column.property) ||
      (column.label === c.label && c.label !== "")
  )
  if (col && frozenColumns.value.has(col.originalIndex)) {
    return "frozen-cell"
  }
  return ""
}

function getHeaderCellClassName(column: {
  column?: { property?: string, label?: string, originalIndex?: number }
}) {
  const col = tableColumns.value.find(
    c =>
      (column.column?.property && c.prop === column.column?.property)
      || (column.column?.label === c.label && c.label !== "")
  )
  if (col && frozenColumns.value.has(col.originalIndex)) {
    return "frozen-cell"
  }
  return ""
}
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
        <el-table :data="tableData" :header-cell-class-name="getHeaderCellClassName" :cell-class-name="getTableCellClassName">
          <template v-for="column in tableColumns" :key="column.label + (column.prop || column.type)">
            <el-table-column
              :type="column.type"
              :prop="column.prop"
              :label="column.label"
              :width="column.width"
              :align="column.align"
              :fixed="column.fixed"
            >
              <template #header v-if="column.type !== 'selection'">
                <div class="header-wrapper">
                  <span v-if="column.label">{{ column.label }}</span>
                  <el-button
                    v-if="column.label"
                    class="freeze-btn"
                    :icon="isFrozen(column) ? Lock : Unlock"
                    circle
                    size="small"
                    :type="isFrozen(column) ? 'warning' : 'info'"
                    @click.stop="toggleFrozen(column)"
                  />
                </div>
              </template>
              <template #default="scope">
                <template v-if="column.label === '操作'">
                  <el-button type="primary" text bg size="small" @click="handleUpdate(scope.row)">
                    修改
                  </el-button>
                  <el-button type="danger" text bg size="small" @click="handleDelete(scope.row)">
                    删除
                  </el-button>
                </template>
                <template v-else-if="column.prop === 'roles'">
                  <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                    admin
                  </el-tag>
                  <el-tag v-else type="warning" effect="plain" disable-transitions>
                    {{ scope.row.roles }}
                  </el-tag>
                </template>
                <template v-else-if="column.prop === 'status'">
                  <el-tag v-if="scope.row.status" type="success" effect="plain" disable-transitions>
                    启用
                  </el-tag>
                  <el-tag v-else type="danger" effect="plain" disable-transitions>
                    禁用
                  </el-tag>
                </template>
                <template v-else>
                  {{ renderCell(column, scope.row) }}
                </template>
              </template>
            </el-table-column>
          </template>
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
}

.header-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.freeze-btn {
  padding: 0;
}

:deep(.frozen-cell) {
  background-color: #e5e7eb !important;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}
</style>

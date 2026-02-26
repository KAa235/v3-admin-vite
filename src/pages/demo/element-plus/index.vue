<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

// 列配置接口
interface ColumnConfig {
  prop: string
  label: string
  width?: string | number
  align?: string
  fixed?: boolean
  originalIndex: number
  isFrozen?: boolean
}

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

// #region 列冻结功能
// 原始列配置
const originalColumns: ColumnConfig[] = [
  { prop: "selection", label: "", width: 50, align: "center", originalIndex: 0 },
  { prop: "username", label: "用户名", align: "center", originalIndex: 1 },
  { prop: "roles", label: "角色", align: "center", originalIndex: 2 },
  { prop: "phone", label: "手机号", align: "center", originalIndex: 3 },
  { prop: "email", label: "邮箱", align: "center", originalIndex: 4 },
  { prop: "status", label: "状态", align: "center", originalIndex: 5 },
  { prop: "createTime", label: "创建时间", align: "center", originalIndex: 6 },
  { prop: "operation", label: "操作", width: 150, align: "center", originalIndex: 7 }
]

// 当前列顺序（响应式）
const currentColumns = ref<ColumnConfig[]>(cloneDeep(originalColumns))

// 冻结列的 prop 集合
const frozenColumns = ref<Set<string>>(new Set())

// 切换列冻结状态
function toggleFreezeColumn(column: ColumnConfig) {
  const isFrozen = frozenColumns.value.has(column.prop)

  if (isFrozen) {
    // 取消冻结：恢复原始位置
    frozenColumns.value.delete(column.prop)
    // 按 originalIndex 排序恢复原始顺序
    currentColumns.value = cloneDeep(originalColumns).sort((a, b) => a.originalIndex - b.originalIndex)
  } else {
    // 冻结：移到最左侧（除了选择框列）
    frozenColumns.value.add(column.prop)
    // 将冻结列移到选择框列之后
    const frozenCols = currentColumns.value.filter(col => frozenColumns.value.has(col.prop) && col.prop !== "selection")
    const unfrozenCols = currentColumns.value.filter(col => !frozenColumns.value.has(col.prop) && col.prop !== "selection")
    const selectionCol = currentColumns.value.find(col => col.prop === "selection")

    currentColumns.value = [
      ...(selectionCol ? [selectionCol] : []),
      ...frozenCols,
      ...unfrozenCols
    ]
  }
}
// #endregion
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
          <el-table-column
            v-for="col in currentColumns"
            :key="col.prop"
            :prop="col.prop === 'selection' || col.prop === 'operation' ? undefined : col.prop"
            :label="col.label"
            :width="col.width"
            :align="col.align"
            :fixed="col.fixed"
            :class-name="frozenColumns.has(col.prop) && col.prop !== 'selection' ? 'frozen-column' : ''"
            :type="col.prop === 'selection' ? 'selection' : undefined"
          >
            <!-- 自定义表头，添加冻结按钮 -->
            <template v-if="col.prop !== 'selection'" #header>
              <div class="header-with-action">
                <span>{{ col.label }}</span>
                <el-button
                  type="primary"
                  link
                  size="small"
                  class="freeze-btn" :class="[{ 'is-frozen': frozenColumns.has(col.prop) }]"
                  @click.stop="toggleFreezeColumn(col)"
                >
                  {{ frozenColumns.has(col.prop) ? '取消冻结' : '冻结在左侧' }}
                </el-button>
              </div>
            </template>

            <!-- 角色列 -->
            <template v-if="col.prop === 'roles'" #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                admin
              </el-tag>
              <el-tag v-else type="warning" effect="plain" disable-transitions>
                {{ scope.row.roles }}
              </el-tag>
            </template>

            <!-- 状态列 -->
            <template v-else-if="col.prop === 'status'" #default="scope">
              <el-tag v-if="scope.row.status" type="success" effect="plain" disable-transitions>
                启用
              </el-tag>
              <el-tag v-else type="danger" effect="plain" disable-transitions>
                禁用
              </el-tag>
            </template>

            <!-- 操作列 -->
            <template v-else-if="col.prop === 'operation'" #default="scope">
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
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

// 表头样式
.header-with-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  .freeze-btn {
    font-size: 12px;
    padding: 0;
    height: auto;

    &.is-frozen {
      color: #f56c6c;
    }
  }
}

// 冻结列样式
:deep(.frozen-column) {
  background-color: #f5f7fa !important;

  .cell {
    background-color: #f5f7fa !important;
  }
}

// 表头冻结列样式
:deep(.frozen-column .cell) {
  background-color: #f5f7fa !important;
}
</style>

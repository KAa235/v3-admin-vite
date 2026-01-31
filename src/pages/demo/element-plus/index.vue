<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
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

// 敏感数据遮罩状态管理
const sensitiveDataState = reactive({
  activeCell: {
    rowId: null as number | null,
    column: null as string | null
  }
})

// 判断是否为敏感数据列
function isSensitiveColumn(column: string) {
  return column === "phone" || column === "email"
}

// 获取显示的文本（遮罩或原始数据）
function getDisplayText(row: TableData, column: string) {
  console.log('getDisplayText called:', { 
    rowId: row.id, 
    column, 
    isSensitive: isSensitiveColumn(column),
    activeCell: sensitiveDataState.activeCell,
    isActive: sensitiveDataState.activeCell.rowId === row.id && 
             sensitiveDataState.activeCell.column === column
  })
  
  if (!isSensitiveColumn(column)) {
    return row[column as keyof TableData]
  }
  
  const isActive = sensitiveDataState.activeCell.rowId === row.id && 
                   sensitiveDataState.activeCell.column === column
  
  const result = isActive ? row[column as keyof TableData] : "*****"
  console.log('Result:', result)
  
  return result
}

// 处理单元格点击
function handleCellClick(row: TableData, column: any) {
  console.log('Cell clicked:', { 
    rowId: row.id, 
    columnProperty: column.property, 
    isSensitive: isSensitiveColumn(column.property),
    activeCell: sensitiveDataState.activeCell
  })
  
  if (!isSensitiveColumn(column.property)) {
    console.log('Not a sensitive column, returning')
    return
  }
  
  // 如果点击的是当前激活的单元格，则取消激活
  if (sensitiveDataState.activeCell.rowId === row.id && 
      sensitiveDataState.activeCell.column === column.property) {
    console.log('Deactivating cell')
    sensitiveDataState.activeCell.rowId = null
    sensitiveDataState.activeCell.column = null
  } else {
    // 否则激活当前单元格
    console.log('Activating cell')
    sensitiveDataState.activeCell.rowId = row.id
    sensitiveDataState.activeCell.column = column.property
  }
  
  console.log('New active cell state:', sensitiveDataState.activeCell)
}

// 处理全局点击事件，点击其他区域时隐藏敏感数据
function handleGlobalClick(event: MouseEvent) {
  // 检查点击的元素是否在表格内
  const target = event.target as HTMLElement
  const tableElement = target.closest('.el-table')
  
  // 如果点击的不是表格内的元素，则隐藏敏感数据
  if (!tableElement) {
    sensitiveDataState.activeCell.rowId = null
    sensitiveDataState.activeCell.column = null
    return
  }
  
  // 检查点击的是否是敏感数据单元格
  const cellElement = target.closest('.el-table__cell')
  if (!cellElement) {
    // 如果点击的是表格但不是单元格，也隐藏敏感数据
    sensitiveDataState.activeCell.rowId = null
    sensitiveDataState.activeCell.column = null
    return
  }
  
  // 获取表格行的所有单元格
  const cells = Array.from(cellElement.parentNode?.children || [])
  const columnIndex = cells.indexOf(cellElement)
  
  // 根据表格结构判断是否是敏感数据列（手机号是第4列，邮箱是第5列）
  if (columnIndex !== 4 && columnIndex !== 5) {
    sensitiveDataState.activeCell.rowId = null
    sensitiveDataState.activeCell.column = null
  }
}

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

// 生命周期钩子
onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
})

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
})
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
          <el-table-column type="selection" width="50" align="center" />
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
          <el-table-column prop="phone" label="手机号" align="center">
            <template #default="scope">
              <span @click="handleCellClick(scope.row, { property: 'phone' })">{{ getDisplayText(scope.row, "phone") }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" align="center">
            <template #default="scope">
              <span @click="handleCellClick(scope.row, { property: 'email' })">{{ getDisplayText(scope.row, "email") }}</span>
            </template>
          </el-table-column>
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
</style>

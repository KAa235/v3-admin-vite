<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import * as XLSX from 'xlsx'

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()
// 设置每页显示5条数据
paginationData.pageSize = 5
paginationData.pageSizes = [5] // 只显示5条的选项

// #region 硬编码测试数据
const allTableData: TableData[] = [
  { id: 1, username: 'admin', roles: 'admin', phone: '13800138001', email: 'admin@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: 'user1', roles: 'editor', phone: '13800138002', email: 'user1@example.com', status: true, createTime: '2023-01-02 10:00:00' },
  { id: 3, username: 'user2', roles: 'user', phone: '13800138003', email: 'user2@example.com', status: true, createTime: '2023-01-03 10:00:00' },
  { id: 4, username: 'user3', roles: 'editor', phone: '13800138004', email: 'user3@example.com', status: false, createTime: '2023-01-04 10:00:00' },
  { id: 5, username: 'user4', roles: 'user', phone: '13800138005', email: 'user4@example.com', status: true, createTime: '2023-01-05 10:00:00' },
  { id: 6, username: 'user5', roles: 'editor', phone: '13800138006', email: 'user5@example.com', status: true, createTime: '2023-01-06 10:00:00' },
  { id: 7, username: 'user6', roles: 'user', phone: '13800138007', email: 'user6@example.com', status: false, createTime: '2023-01-07 10:00:00' },
  { id: 8, username: 'user7', roles: 'editor', phone: '13800138008', email: 'user7@example.com', status: true, createTime: '2023-01-08 10:00:00' },
  { id: 9, username: 'user8', roles: 'user', phone: '13800138009', email: 'user8@example.com', status: true, createTime: '2023-01-09 10:00:00' },
  { id: 10, username: 'user9', roles: 'editor', phone: '13800138010', email: 'user9@example.com', status: false, createTime: '2023-01-10 10:00:00' },
  { id: 11, username: 'user10', roles: 'user', phone: '13800138011', email: 'user10@example.com', status: true, createTime: '2023-01-11 10:00:00' },
  { id: 12, username: 'user11', roles: 'editor', phone: '13800138012', email: 'user11@example.com', status: true, createTime: '2023-01-12 10:00:00' },
  { id: 13, username: 'user12', roles: 'user', phone: '13800138013', email: 'user12@example.com', status: false, createTime: '2023-01-13 10:00:00' },
  { id: 14, username: 'user13', roles: 'editor', phone: '13800138014', email: 'user13@example.com', status: true, createTime: '2023-01-14 10:00:00' },
  { id: 15, username: 'user14', roles: 'user', phone: '13800138015', email: 'user14@example.com', status: true, createTime: '2023-01-15 10:00:00' }
]

const filteredTableData = ref<TableData[]>(allTableData)

const tableData = ref<TableData[]>([])

// #region 跨页选择功能
const selectedIds = ref<number[]>([])

// 检查是否选中
function isSelected(row: TableData) {
  return selectedIds.value.includes(row.id)
}

// 切换选中状态
function handleSelectionChange(rows: TableData[]) {
  // 先清空选中的ID数组
  selectedIds.value = []
  // 然后添加当前所有选中的行ID
  rows.forEach(row => {
    selectedIds.value.push(row.id)
  })
}

// 获取所有选中的数据
function getSelectedRows() {
  return allTableData.filter(row => selectedIds.value.includes(row.id))
}
// #endregion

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
const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function getTableData() {
  loading.value = true
  // 过滤数据
  filteredTableData.value = allTableData.filter(item => {
    const matchesUsername = !searchData.username || item.username.includes(searchData.username)
    const matchesPhone = !searchData.phone || item.phone.includes(searchData.phone)
    return matchesUsername && matchesPhone
  })
  paginationData.total = filteredTableData.value.length
  // 分页处理
  const startIndex = (paginationData.currentPage - 1) * paginationData.pageSize
  const endIndex = startIndex + paginationData.pageSize
  tableData.value = filteredTableData.value.slice(startIndex, endIndex)
  loading.value = false
  
  // 恢复选中状态
  nextTick(() => {
    if (tableRef.value) {
      tableData.value.forEach(row => {
        if (isSelected(row)) {
          tableRef.value.toggleRowSelection(row, true)
        }
      })
    }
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

// #region 导出Excel
const tableRef = useTemplateRef("tableRef")

function handleExportExcel() {
  const selectedRows = getSelectedRows()
  if (selectedRows.length === 0) {
    ElMessage.warning('请先选择要导出的数据')
    return
  }
  
  // 转换数据格式
  const exportData = selectedRows.map(row => ({
    ID: row.id,
    用户名: row.username,
    角色: row.roles,
    手机号: row.phone,
    邮箱: row.email,
    状态: row.status ? '启用' : '禁用',
    创建时间: row.createTime
  }))
  
  // 创建工作簿和工作表
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '用户列表')
  
  // 导出文件
  XLSX.writeFile(workbook, 'user_list.xlsx')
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
          <el-button type="primary" :icon="Download" @click="handleExportExcel">
            导出Excel
          </el-button>
          <el-tooltip content="刷新当前页">
            <el-button type="primary" :icon="RefreshRight" circle @click="getTableData" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table ref="tableRef" :data="tableData" :row-key="(row) => row.id" :reserve-selection="true" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="50" align="center" :reserve-selection="true" />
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

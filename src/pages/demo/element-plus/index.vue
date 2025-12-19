<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import * as XLSX from 'xlsx'

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

// 定义用户数据类型
interface TableData {
  id: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
}

// 本地定义15条用户数据
const mockUserData: TableData[] = [
  { id: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2023-01-02 11:00:00' },
  { id: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2023-01-03 12:00:00' },
  { id: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2023-01-04 13:00:00' },
  { id: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: true, createTime: '2023-01-05 14:00:00' },
  { id: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: false, createTime: '2023-01-06 15:00:00' },
  { id: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: true, createTime: '2023-01-07 16:00:00' },
  { id: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: true, createTime: '2023-01-08 17:00:00' },
  { id: 9, username: '刘一', roles: 'user', phone: '13800138009', email: 'liuyi@example.com', status: true, createTime: '2023-01-09 18:00:00' },
  { id: 10, username: '陈二', roles: 'admin', phone: '13800138010', email: 'chener@example.com', status: false, createTime: '2023-01-10 19:00:00' },
  { id: 11, username: '杨三', roles: 'user', phone: '13800138011', email: 'yangsan@example.com', status: true, createTime: '2023-01-11 20:00:00' },
  { id: 12, username: '黄四', roles: 'user', phone: '13800138012', email: 'huangsi@example.com', status: true, createTime: '2023-01-12 21:00:00' },
  { id: 13, username: '朱五', roles: 'admin', phone: '13800138013', email: 'zhuwu@example.com', status: true, createTime: '2023-01-13 22:00:00' },
  { id: 14, username: '林六', roles: 'user', phone: '13800138014', email: 'linliu@example.com', status: false, createTime: '2023-01-14 23:00:00' },
  { id: 15, username: '何七', roles: 'user', phone: '13800138015', email: 'heqi@example.com', status: true, createTime: '2023-01-15 00:00:00' }
]

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination({ 
  total: mockUserData.length,
  pageSize: 5,
  layout: "total, prev, pager, next, jumper" 
})

// #region 增
interface CreateOrUpdateTableRequestData {
  id?: number
  username: string
  password: string
}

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
    ElMessage.success("操作成功")
    dialogVisible.value = false
    getTableData()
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
    ElMessage.success("删除成功")
    getTableData()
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

// 前端分页处理
function getTableData() {
  const startIndex = (paginationData.currentPage - 1) * paginationData.pageSize
  const endIndex = startIndex + paginationData.pageSize
  tableData.value = mockUserData.slice(startIndex, endIndex)
  
  // 保持选择状态同步
  selectedData.value = mockUserData.filter(item => selectedIds.value.has(item.id))
}

function handleSearch() {
  paginationData.currentPage === 1 ? getTableData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 表格选择项（用于跨页保存选择状态）
const selectedData = ref<TableData[]>([])
const selectedIds = ref<Set<number>>(new Set())

// 处理表格选择变化
function handleSelectionChange(selection: TableData[]) {
  // 更新当前页的选择状态
  const currentPageIds = tableData.value.map(item => item.id)
  
  // 移除当前页之前选择的项
  selectedIds.value.forEach(id => {
    if (currentPageIds.includes(id)) {
      selectedIds.value.delete(id)
    }
  })
  
  // 添加当前页新选择的项
  selection.forEach(item => {
    selectedIds.value.add(item.id)
  })
  
  // 更新 selectedData
  selectedData.value = mockUserData.filter(item => selectedIds.value.has(item.id))
}

// 表格行选中状态判断
function isRowSelected(row: TableData) {
  return selectedIds.value.has(row.id)
}

// 导出Excel功能
function exportToExcel() {
  if (selectedData.value.length === 0) {
    ElMessage({ type: 'error', message: '请选择要导出的数据' })
    return
  }
  // 转换数据格式
  const exportData = selectedData.value.map(item => ({
    用户名: item.username,
    角色: item.roles,
    手机号: item.phone,
    邮箱: item.email,
    状态: item.status ? '启用' : '禁用',
    创建时间: item.createTime
  }))
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '用户列表')
  XLSX.writeFile(workbook, 'user_list.xlsx')
}

// 监听分页参数的变化
watch([() => paginationData.currentPage], getTableData, { immediate: true })
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="本地模拟数据，包含15条用户信息，仅供演示使用"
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
        <el-table :data="tableData" @selection-change="handleSelectionChange">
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
        <el-button type="success" :icon="Download" @click="exportToExcel">
          导出 Excel
        </el-button>
        <el-pagination
          background
          :layout="paginationData.layout"
          :total="paginationData.total"
          :page-size="paginationData.pageSize"
          :current-page="paginationData.currentPage"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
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
  gap: 16px;
  align-items: center;
}
</style>

<script lang="ts" setup>
import type { FormRules } from "element-plus"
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

// 本地用户数据常量数组（15条）
const mockUserData: TableData[] = [
  { id: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2023-01-02 11:00:00' },
  { id: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2023-01-03 12:00:00' },
  { id: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2023-01-04 13:00:00' },
  { id: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: true, createTime: '2023-01-05 14:00:00' },
  { id: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: false, createTime: '2023-01-06 15:00:00' },
  { id: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: true, createTime: '2023-01-07 16:00:00' },
  { id: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: true, createTime: '2023-01-08 17:00:00' },
  { id: 9, username: '冯一', roles: 'user', phone: '13800138009', email: 'fengyi@example.com', status: true, createTime: '2023-01-09 18:00:00' },
  { id: 10, username: '陈二', roles: 'admin', phone: '13800138010', email: 'chener@example.com', status: false, createTime: '2023-01-10 19:00:00' },
  { id: 11, username: '褚三', roles: 'user', phone: '13800138011', email: 'chusan@example.com', status: true, createTime: '2023-01-11 20:00:00' },
  { id: 12, username: '卫四', roles: 'user', phone: '13800138012', email: 'weisi@example.com', status: true, createTime: '2023-01-12 21:00:00' },
  { id: 13, username: '蒋五', roles: 'admin', phone: '13800138013', email: 'jiangwu@example.com', status: true, createTime: '2023-01-13 22:00:00' },
  { id: 14, username: '沈六', roles: 'user', phone: '13800138014', email: 'shenliu@example.com', status: false, createTime: '2023-01-14 23:00:00' },
  { id: 15, username: '韩七', roles: 'user', phone: '13800138015', email: 'hanqi@example.com', status: true, createTime: '2023-01-15 00:00:00' }
]

const loading = ref<boolean>(false)

// 分页数据
const paginationData = reactive({
  currentPage: 1,
  pageSize: 5,
  total: mockUserData.length,
  layout: 'total, prev, pager, next, jumper'
})

const tableData = ref<TableData[]>([])
const selectedData = ref<TableData[]>([])

// 用于跟踪所有已选择的记录ID
const selectedRowKeys = ref<number[]>([])

// 前端分页处理
function paginateData() {
  const start = (paginationData.currentPage - 1) * paginationData.pageSize
  const end = start + paginationData.pageSize
  tableData.value = mockUserData.slice(start, end)
}

// 处理选择变化
function handleSelectionChange(val: TableData[]) {
  // 更新已选择的记录
  selectedData.value = []
  selectedRowKeys.value = []
  // 遍历所有用户数据，找到所有被选择的记录
  for (const user of mockUserData) {
    for (const selected of val) {
      if (user.id === selected.id) {
        selectedData.value.push(user)
        selectedRowKeys.value.push(user.id)
        break
      }
    }
  }
}

// 用于判断当前行是否被选择
function isSelected(row: TableData) {
  return selectedRowKeys.value.includes(row.id)
}

// 分页变化处理
function handleCurrentChange(val: number) {
  paginationData.currentPage = val
  paginateData()
}

// #region 增
const DEFAULT_FORM_DATA = {
  id: undefined as number | undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<any> = {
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
    resetForm()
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
  })
}
// #endregion

// #region 改
function handleUpdate(row: TableData) {
  dialogVisible.value = true
  formData.value = { ...cloneDeep(row), password: "" }
}
// #endregion

// #region 查
const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function handleSearch() {
  ElMessage.info("搜索功能已保留，如需实现请根据本地数据筛选")
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 更新选择数据
function updateSelection() {
  selectedData.value = mockUserData.filter(user => selectedRowKeys.value.includes(user.id))
}

// 导出Excel功能
function exportToExcel() {
  if (selectedData.value.length === 0) {
    ElMessage.error("请选择要导出的数据")
    return
  }
  // 准备导出数据
  const exportData = selectedData.value.map(item => ({
    用户名: item.username,
    角色: item.roles,
    手机号: item.phone,
    邮箱: item.email,
    状态: item.status ? '启用' : '禁用',
    创建时间: item.createTime
  }))
  // 创建工作簿和工作表
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '用户列表')
  // 导出文件
  XLSX.writeFile(workbook, 'user_list.xlsx')
}

// 初始化数据
paginateData()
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
            <el-button type="primary" :icon="RefreshRight" circle @click="paginateData" />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table :data="tableData" @selection-change="handleSelectionChange" row-key="id">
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

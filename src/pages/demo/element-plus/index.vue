<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Grid, List } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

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
    // 模拟异步请求
    setTimeout(() => {
      if (formData.value.id === undefined) {
        // 新增用户
        const newId = Math.max(...tableData.value.map(item => item.id)) + 1
        const newUser: TableData = {
          id: newId,
          username: formData.value.username,
          roles: 'user',
          phone: '13800138000',
          email: `${formData.value.username}@example.com`,
          status: true,
          createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }
        tableData.value.push(newUser)
      } else {
        // 更新用户
        const index = tableData.value.findIndex(item => item.id === formData.value.id)
        if (index > -1) {
          tableData.value[index].username = formData.value.username
        }
      }
      ElMessage.success("操作成功")
      dialogVisible.value = false
      loading.value = false
    }, 500)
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
    loading.value = true
    // 模拟异步请求
    setTimeout(() => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index > -1) {
        tableData.value.splice(index, 1)
      }
      ElMessage.success("删除成功")
      loading.value = false
    }, 500)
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
// 硬编码10条数据
const tableData = ref<TableData[]>([
  { id: 1, username: 'admin', roles: 'admin', phone: '13800138000', email: 'admin@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: 'user1', roles: 'user', phone: '13800138001', email: 'user1@example.com', status: true, createTime: '2023-01-02 10:00:00' },
  { id: 3, username: 'user2', roles: 'user', phone: '13800138002', email: 'user2@example.com', status: false, createTime: '2023-01-03 10:00:00' },
  { id: 4, username: 'user3', roles: 'user', phone: '13800138003', email: 'user3@example.com', status: true, createTime: '2023-01-04 10:00:00' },
  { id: 5, username: 'user4', roles: 'user', phone: '13800138004', email: 'user4@example.com', status: false, createTime: '2023-01-05 10:00:00' },
  { id: 6, username: 'user5', roles: 'user', phone: '13800138005', email: 'user5@example.com', status: true, createTime: '2023-01-06 10:00:00' },
  { id: 7, username: 'user6', roles: 'user', phone: '13800138006', email: 'user6@example.com', status: false, createTime: '2023-01-07 10:00:00' },
  { id: 8, username: 'user7', roles: 'user', phone: '13800138007', email: 'user7@example.com', status: true, createTime: '2023-01-08 10:00:00' },
  { id: 9, username: 'user8', roles: 'user', phone: '13800138008', email: 'user8@example.com', status: false, createTime: '2023-01-09 10:00:00' },
  { id: 10, username: 'user9', roles: 'user', phone: '13800138009', email: 'user9@example.com', status: true, createTime: '2023-01-10 10:00:00' }
])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function getTableData() {
  loading.value = true
  // 模拟异步请求
  setTimeout(() => {
    loading.value = false
  }, 500)
}

function handleSearch() {
  // 过滤数据
  const filteredData = tableData.value.filter(item => {
    const matchesUsername = item.username.includes(searchData.username)
    const matchesPhone = item.phone.includes(searchData.phone)
    return matchesUsername && matchesPhone
  })
  tableData.value = filteredData
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  // 重置为原始数据
  tableData.value = [
    { id: 1, username: 'admin', roles: 'admin', phone: '13800138000', email: 'admin@example.com', status: true, createTime: '2023-01-01 10:00:00' },
    { id: 2, username: 'user1', roles: 'user', phone: '13800138001', email: 'user1@example.com', status: true, createTime: '2023-01-02 10:00:00' },
    { id: 3, username: 'user2', roles: 'user', phone: '13800138002', email: 'user2@example.com', status: false, createTime: '2023-01-03 10:00:00' },
    { id: 4, username: 'user3', roles: 'user', phone: '13800138003', email: 'user3@example.com', status: true, createTime: '2023-01-04 10:00:00' },
    { id: 5, username: 'user4', roles: 'user', phone: '13800138004', email: 'user4@example.com', status: false, createTime: '2023-01-05 10:00:00' },
    { id: 6, username: 'user5', roles: 'user', phone: '13800138005', email: 'user5@example.com', status: true, createTime: '2023-01-06 10:00:00' },
    { id: 7, username: 'user6', roles: 'user', phone: '13800138006', email: 'user6@example.com', status: false, createTime: '2023-01-07 10:00:00' },
    { id: 8, username: 'user7', roles: 'user', phone: '13800138007', email: 'user7@example.com', status: true, createTime: '2023-01-08 10:00:00' },
    { id: 9, username: 'user8', roles: 'user', phone: '13800138008', email: 'user8@example.com', status: false, createTime: '2023-01-09 10:00:00' },
    { id: 10, username: 'user9', roles: 'user', phone: '13800138009', email: 'user9@example.com', status: true, createTime: '2023-01-10 10:00:00' }
  ]
}
// #endregion

// 视图切换
const viewMode = ref<'list' | 'card'>('list')
const selectedCards = ref<number[]>([])

function toggleViewMode() {
  viewMode.value = viewMode.value === 'list' ? 'card' : 'list'
}

function toggleCardSelection(id: number) {
  const index = selectedCards.value.indexOf(id)
  if (index > -1) {
    selectedCards.value.splice(index, 1)
  } else {
    selectedCards.value.push(id)
  }
}

function isCardSelected(id: number) {
  return selectedCards.value.includes(id)
}

// 监听搜索数据变化
watch([() => searchData.username, () => searchData.phone], handleSearch)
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
          <el-button :icon="viewMode === 'list' ? Grid : List" @click="toggleViewMode">
            {{ viewMode === 'list' ? '卡片视图' : '列表视图' }}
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
      <!-- 列表视图 -->
      <div v-if="viewMode === 'list'" class="table-wrapper">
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

      <!-- 卡片视图 -->
      <div v-else class="card-grid">
        <el-card
          v-for="item in tableData"
          :key="item.id"
          :class="{ 'selected-card': isCardSelected(item.id) }"
          shadow="hover"
          @click="toggleCardSelection(item.id)"
        >
          <div class="card-header">
            <span class="username">{{ item.username }}</span>
            <el-tag
              :type="item.status ? 'success' : 'danger'"
              effect="plain"
              size="small"
              style="position: absolute; top: 10px; right: 10px;"
            >
              {{ item.status ? '启用' : '禁用' }}
            </el-tag>
          </div>
          <div class="card-content">
            <div class="info-row">
              <span class="label">手机号：</span>
              <span class="value">{{ item.phone }}</span>
            </div>
            <div class="info-row">
              <span class="label">邮箱：</span>
              <span class="value">{{ item.email }}</span>
            </div>
            <div class="info-row">
              <span class="label">角色：</span>
              <span class="value">{{ item.roles }}</span>
            </div>
            <div class="info-row">
              <span class="label">创建时间：</span>
              <span class="value">{{ item.createTime }}</span>
            </div>
          </div>
          <div class="card-actions">
            <el-button type="primary" icon="Edit" size="small" @click.stop="handleUpdate(item)">
              编辑
            </el-button>
            <el-button type="danger" icon="Delete" size="small" @click.stop="handleDelete(item)">
              删除
            </el-button>
          </div>
        </el-card>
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

/* 卡片网格布局 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.card-header {
  text-align: center;
  margin-bottom: 15px;
  position: relative;
}

.username {
  font-weight: bold;
  font-size: 16px;
}

.card-content {
  margin-bottom: 20px;
}

.info-row {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.label {
  width: 80px;
  font-weight: 500;
  margin-right: 10px;
}

.value {
  flex: 1;
}

.card-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

/* 选中卡片样式 */
.selected-card {
  border: 2px solid #67c23a;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .card-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>

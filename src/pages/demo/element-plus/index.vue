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

const frozenColumns = ref<string[]>([])

function toggleFrozen(prop: string) {
  const index = frozenColumns.value.indexOf(prop)
  if (index > -1) {
    frozenColumns.value.splice(index, 1)
  } else {
    frozenColumns.value.unshift(prop)
  }
}

function isFrozen(prop: string) {
  return frozenColumns.value.includes(prop)
}

function getColumnClass(prop: string) {
  return isFrozen(prop) ? "frozen-column" : ""
}

function getColumnFixed(prop: string) {
  return isFrozen(prop) ? "left" : undefined
}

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
          <el-table-column type="selection" width="50" align="center" fixed="left" />
          <el-table-column prop="username" label="用户名" align="center" :class-name="getColumnClass('username')" :fixed="getColumnFixed('username')">
            <template #header>
              <div class="header-with-freeze">
                <span>用户名</span>
                <el-button :icon="Lock" :type="isFrozen('username') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('username')" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="roles" label="角色" align="center" :class-name="getColumnClass('roles')" :fixed="getColumnFixed('roles')">
            <template #header>
              <div class="header-with-freeze">
                <span>角色</span>
                <el-button :icon="Lock" :type="isFrozen('roles') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('roles')" />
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
          <el-table-column prop="phone" label="手机号" align="center" :class-name="getColumnClass('phone')" :fixed="getColumnFixed('phone')">
            <template #header>
              <div class="header-with-freeze">
                <span>手机号</span>
                <el-button :icon="Lock" :type="isFrozen('phone') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('phone')" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" align="center" :class-name="getColumnClass('email')" :fixed="getColumnFixed('email')">
            <template #header>
              <div class="header-with-freeze">
                <span>邮箱</span>
                <el-button :icon="Lock" :type="isFrozen('email') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('email')" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" align="center" :class-name="getColumnClass('status')" :fixed="getColumnFixed('status')">
            <template #header>
              <div class="header-with-freeze">
                <span>状态</span>
                <el-button :icon="Lock" :type="isFrozen('status') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('status')" />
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
          <el-table-column prop="createTime" label="创建时间" align="center" :class-name="getColumnClass('createTime')" :fixed="getColumnFixed('createTime')">
            <template #header>
              <div class="header-with-freeze">
                <span>创建时间</span>
                <el-button :icon="Lock" :type="isFrozen('createTime') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('createTime')" />
              </div>
            </template>
          </el-table-column>
          <el-table-column :fixed="isFrozen('action') ? 'left' : 'right'" label="操作" width="150" align="center" :class-name="getColumnClass('action')">
            <template #header>
              <div class="header-with-freeze">
                <span>操作</span>
                <el-button :icon="Lock" :type="isFrozen('action') ? 'primary' : 'default'" size="small" circle @click.stop="toggleFrozen('action')" />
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
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

.header-with-freeze {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;

  .el-button {
    padding: 2px;
  }
}

:deep(.frozen-column) {
  background-color: #f0f0f0 !important;
}
</style>

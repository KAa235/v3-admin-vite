<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Key } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// #region 模拟数据
interface TableData {
  id: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
}

// 模拟表格数据
const tableData = ref<TableData[]>([
  { id: 1, username: 'admin', roles: 'admin', phone: '13800138000', email: 'admin@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: 'editor1', roles: 'editor', phone: '13800138001', email: 'editor1@example.com', status: true, createTime: '2023-01-02 11:00:00' },
  { id: 3, username: 'user1', roles: 'user', phone: '13800138002', email: 'user1@example.com', status: true, createTime: '2023-01-03 12:00:00' },
  { id: 4, username: 'editor2', roles: 'editor', phone: '13800138003', email: 'editor2@example.com', status: false, createTime: '2023-01-04 13:00:00' },
  { id: 5, username: 'user2', roles: 'user', phone: '13800138004', email: 'user2@example.com', status: true, createTime: '2023-01-05 14:00:00' },
  { id: 6, username: 'admin2', roles: 'admin', phone: '13800138005', email: 'admin2@example.com', status: true, createTime: '2023-01-06 15:00:00' }
])

// 权限树数据
interface PermissionNode {
  id: number
  label: string
  children?: PermissionNode[]
}

const permissionTreeData: PermissionNode[] = [
  {
    id: 1,
    label: '系统管理',
    children: [
      {
        id: 11,
        label: '用户管理',
        children: [
          { id: 111, label: '查看' },
          { id: 112, label: '新增' },
          { id: 113, label: '修改' },
          { id: 114, label: '删除' }
        ]
      },
      {
        id: 12,
        label: '角色管理',
        children: [
          { id: 121, label: '查看' },
          { id: 122, label: '分配权限' }
        ]
      },
      {
        id: 13,
        label: '审计日志',
        children: [
          { id: 131, label: '查看' },
          { id: 132, label: '导出' }
        ]
      }
    ]
  }
]

// 角色-权限映射
const rolePermissions: Record<string, number[]> = {
  admin: [1, 11, 111, 112, 113, 114, 12, 121, 122, 13, 131, 132],
  editor: [1, 11, 111, 112, 113, 12, 121, 13, 131],
  user: [111, 121, 131]
}
// #endregion

// #region 权限分配面板
const drawerVisible = ref<boolean>(false)
const currentUser = ref<TableData | null>(null)
const checkedPermissions = ref<number[]>([])

function handleAssignPermissions(row: TableData) {
  currentUser.value = row
  // 根据用户角色设置默认权限
  checkedPermissions.value = cloneDeep(rolePermissions[row.roles])
  drawerVisible.value = true
}

function handleCheckChange(data: PermissionNode, checked: boolean, indeterminate: boolean) {
  // 处理树形结构的选中状态变化
  // 由于我们使用了默认的父子节点关联联动，这里不需要额外处理
}

function handleSavePermissions() {
  // 输出选中的所有节点ID（包括半选状态的父节点ID）
  console.log('选中的权限ID:', checkedPermissions.value)
  ElMessage.success('用户权限分配成功')
  drawerVisible.value = false
}
// #endregion

// #region 增
interface CreateOrUpdateTableRequestData {
  id?: number
  username: string
  password?: string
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
    loading.value = true
    // 模拟创建或更新操作
    setTimeout(() => {
      ElMessage.success("操作成功")
      dialogVisible.value = false
      resetForm()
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
    // 模拟删除操作
    setTimeout(() => {
      ElMessage.success("删除成功")
      // 从模拟数据中删除
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index > -1) {
        tableData.value.splice(index, 1)
      }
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
const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function getTableData() {
  // 模拟获取数据操作
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}

function handleSearch() {
  // 模拟搜索操作
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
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
      description="模拟数据，仅供权限分配功能演示"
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
              <el-tag v-else-if="scope.row.roles === 'editor'" type="warning" effect="plain" disable-transitions>
                editor
              </el-tag>
              <el-tag v-else type="info" effect="plain" disable-transitions>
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
          <el-table-column fixed="right" label="操作" width="250" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small" @click="handleUpdate(scope.row)">
                修改
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDelete(scope.row)">
                删除
              </el-button>
              <el-button type="info" text bg size="small" :icon="Key" @click="handleAssignPermissions(scope.row)">
                分配权限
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
          :total="tableData.length"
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
    <!-- 权限分配面板 -->
    <el-drawer
      v-model="drawerVisible"
      title="分配用户权限"
      direction="rtl"
      size="400px"
    >
      <div v-if="currentUser" class="permission-drawer">
        <div class="user-info">
          <span class="label">用户名：</span>
          <span class="value">{{ currentUser.username }}</span>
        </div>
        <div class="user-info">
          <span class="label">当前角色：</span>
          <el-tag :type="currentUser.roles === 'admin' ? 'primary' : currentUser.roles === 'editor' ? 'warning' : 'info'" effect="plain">
            {{ currentUser.roles }}
          </el-tag>
        </div>
        <div class="permission-tree">
          <el-tree
            :data="permissionTreeData"
            :props="{ label: 'label', children: 'children' }"
            show-checkbox
            node-key="id"
            :default-checked-keys="checkedPermissions"
            :check-strictly="false"
            @check-change="handleCheckChange"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="drawerVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleSavePermissions">
          保存配置
        </el-button>
      </template>
    </el-drawer>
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

.permission-drawer {
  .user-info {
    margin-bottom: 20px;
    .label {
      font-weight: bold;
      margin-right: 10px;
    }
    .value {
      color: #666;
    }
  }

  .permission-tree {
    max-height: 400px;
    overflow-y: auto;
    margin-top: 20px;
  }
}
</style>

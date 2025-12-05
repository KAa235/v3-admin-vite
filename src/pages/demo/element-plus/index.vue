<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Edit } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

// 定义本地用户数据类型
interface UserData {
  id: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
}

// 本地用户数据常量数组
const LOCAL_USER_DATA: UserData[] = [
  { id: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2023-01-02 11:00:00' },
  { id: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2023-01-03 12:00:00' },
  { id: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2023-01-04 13:00:00' },
  { id: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: true, createTime: '2023-01-05 14:00:00' },
  { id: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: false, createTime: '2023-01-06 15:00:00' },
  { id: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: true, createTime: '2023-01-07 16:00:00' },
  { id: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: true, createTime: '2023-01-08 17:00:00' },
  { id: 9, username: '冯十一', roles: 'user', phone: '13800138009', email: 'fengshiyi@example.com', status: false, createTime: '2023-01-09 18:00:00' },
  { id: 10, username: '陈十二', roles: 'admin', phone: '13800138010', email: 'chenshier@example.com', status: true, createTime: '2023-01-10 19:00:00' }
]

// 编辑状态管理
const editingCell = ref<{ rowId: number; field: string } | null>(null)
const editValue = ref<string>('')

// #region 增
const DEFAULT_FORM_DATA: Partial<UserData> = {
  id: undefined,
  username: "",
  password: "",
  roles: 'user',
  phone: '',
  email: '',
  status: true,
  createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref<Partial<UserData>>(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<Partial<UserData>> = {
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
      if (formData.value.id === undefined) {
        // 创建新用户
        const newUser: UserData = {
          ...formData.value as Omit<UserData, 'id'>,
          id: tableData.value.length + 1
        }
        tableData.value.push(newUser)
      } else {
        // 更新现有用户
        const index = tableData.value.findIndex(user => user.id === formData.value.id)
        if (index !== -1) {
          tableData.value[index] = { ...tableData.value[index], ...formData.value }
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
function handleDelete(row: UserData) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 模拟删除操作
    setTimeout(() => {
      const index = tableData.value.findIndex(user => user.id === row.id)
      if (index !== -1) {
        tableData.value.splice(index, 1)
      }
      ElMessage.success("删除成功")
    }, 500)
  })
}
// #endregion

// #region 改
function handleUpdate(row: UserData) {
  dialogVisible.value = true
  formData.value = cloneDeep(row)
}
// #endregion

// #region 查
const tableData = ref<UserData[]>(cloneDeep(LOCAL_USER_DATA))

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function handleSearch() {
  // 模拟搜索操作
  loading.value = true
  setTimeout(() => {
    let filteredData = cloneDeep(LOCAL_USER_DATA)
    if (searchData.username) {
      filteredData = filteredData.filter(user => user.username.includes(searchData.username))
    }
    if (searchData.phone) {
      filteredData = filteredData.filter(user => user.phone.includes(searchData.phone))
    }
    tableData.value = filteredData
    loading.value = false
  }, 500)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// #region 行内编辑
function startEditing(row: UserData, field: string) {
  editingCell.value = { rowId: row.id, field }
  editValue.value = row[field as keyof UserData] as string
}

function cancelEditing() {
  editingCell.value = null
  editValue.value = ''
}

function saveEditing(row: UserData, field: string) {
  // 校验逻辑
  let isValid = true
  let errorMessage = ''

  if (field === 'username') {
    // 用户名不能重复
    const isDuplicate = tableData.value.some(user => user.username === editValue.value && user.id !== row.id)
    if (isDuplicate) {
      isValid = false
      errorMessage = '用户名已存在'
    }
  } else if (field === 'phone') {
    // 手机号必须11位
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(editValue.value)) {
      isValid = false
      errorMessage = '手机号必须是11位数字'
    }
  } else if (field === 'email') {
    // 邮箱必须包含@
    if (!editValue.value.includes('@')) {
      isValid = false
      errorMessage = '邮箱格式不正确'
    }
  }

  if (!isValid) {
    ElMessage.error(errorMessage)
    return
  }

  // 保存修改
  row[field as keyof UserData] = editValue.value as any
  cancelEditing()
  ElMessage.success('修改成功')
}

function handleEditKeydown(row: UserData, field: string, event: KeyboardEvent) {
  if (event.key === 'Enter') {
    saveEditing(row, field)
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
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="username" label="用户名" align="center">
            <template #default="scope">
              <div class="editable-cell" @click="startEditing(scope.row, 'username')">
                <span v-if="!editingCell || editingCell.rowId !== scope.row.id || editingCell.field !== 'username'">
                  {{ scope.row.username }}
                </span>
                <el-input
                  v-else
                  v-model="editValue"
                  @blur="saveEditing(scope.row, 'username')"
                  @keydown="handleEditKeydown(scope.row, 'username', $event)"
                  autofocus
                  class="editable-input"
                />
                <el-icon class="edit-icon">
                  <Edit />
                </el-icon>
              </div>
            </template>
          </el-table-column>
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
              <div class="editable-cell" @click="startEditing(scope.row, 'phone')">
                <span v-if="!editingCell || editingCell.rowId !== scope.row.id || editingCell.field !== 'phone'">
                  {{ scope.row.phone }}
                </span>
                <el-input
                  v-else
                  v-model="editValue"
                  @blur="saveEditing(scope.row, 'phone')"
                  @keydown="handleEditKeydown(scope.row, 'phone', $event)"
                  autofocus
                  class="editable-input"
                />
                <el-icon class="edit-icon">
                  <Edit />
                </el-icon>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" align="center">
            <template #default="scope">
              <div class="editable-cell" @click="startEditing(scope.row, 'email')">
                <span v-if="!editingCell || editingCell.rowId !== scope.row.id || editingCell.field !== 'email'">
                  {{ scope.row.email }}
                </span>
                <el-input
                  v-else
                  v-model="editValue"
                  @blur="saveEditing(scope.row, 'email')"
                  @keydown="handleEditKeydown(scope.row, 'email', $event)"
                  autofocus
                  class="editable-input"
                />
                <el-icon class="edit-icon">
                  <Edit />
                </el-icon>
              </div>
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

.editable-cell {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f7fa;
  }
}

.edit-icon {
  margin-left: 5px;
  color: #909399;
  font-size: 14px;
  transition: color 0.2s;

  &:hover {
    color: #409eff;
  }
}

.editable-input {
  width: 150px;
}
</style>

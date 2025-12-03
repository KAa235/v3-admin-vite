<script lang="ts" setup>
import type { TableData } from "@@/apis/tables/type"

import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, User, Plus } from "@element-plus/icons-vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

// 表格数据
const tableData = ref<TableData[]>([
  {
    id: 1,
    username: 'admin',
    roles: 'admin',
    phone: '13800138000',
    email: 'admin@example.com',
    status: true,
    createTime: '2023-01-01 00:00:00',
    avatar: undefined
  },
  {
    id: 2,
    username: 'user',
    roles: 'user',
    phone: '13800138001',
    email: 'user@example.com',
    status: true,
    createTime: '2023-01-02 00:00:00',
    avatar: undefined
  }
])

// 筛选后的数据
const filteredTableData = ref<TableData[]>(cloneDeep(tableData.value))

// 搜索表单数据
const searchData = ref({
  username: '',
  phone: '',
  roles: [] as string[],
  createTime: [] as string[]
})

// 弹窗可见性
const dialogVisible = ref(false)

// 表单数据
const formData = ref<TableData & { password?: string; avatar?: string }>({
  id: undefined,
  username: '',
  password: '',
  roles: 'user',
  phone: '',
  email: '',
  status: true,
  createTime: '',
  avatar: undefined
})

// 默认表单数据
const DEFAULT_FORM_DATA = {
  id: undefined,
  username: '',
  password: '',
  roles: 'user',
  phone: '',
  email: '',
  status: true,
  createTime: '',
  avatar: undefined
}

// 表单规则
const formRules = ref({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' },
    { validator: (rule: any, value: string, callback: (error?: Error) => void) => {
        if (value.includes('admin')) {
          callback(new Error('用户名不能包含"admin"字符'))
        } else {
          const isDuplicate = tableData.value.some(item => item.username === value && item.id !== formData.value.id)
          if (isDuplicate) {
            callback(new Error('用户名已存在'))
          } else {
            callback()
          }
        }
      }, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 11, message: '密码长度不少于 11 个字符', trigger: 'blur' },
    { validator: (rule: any, value: string, callback: (error?: Error) => void) => {
        const hasUpperCase = /[A-Z]/.test(value)
        const hasNumber = /[0-9]/.test(value)
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value)
        if (!hasUpperCase) {
          callback(new Error('密码必须包含大写英文字母'))
        } else if (!hasNumber) {
          callback(new Error('密码必须包含数字'))
        } else if (!hasSpecialChar) {
          callback(new Error('密码必须包含特殊字符'))
        } else {
          callback()
        }
      }, trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email' as const, message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
})

// 表单引用
const formRef = ref()

// 新增或编辑用户
function handleCreateOrUpdate() {
  _handleSave()
}

// 获取表格数据
function getTableData() {
  // 模拟请求数据
  loading.value = true
  setTimeout(() => {
    // 这里可以替换为实际的API请求
    tableData.value = [
      {
        id: 1,
        username: 'admin',
        roles: 'admin',
        phone: '13800138000',
        email: 'admin@example.com',
        status: true,
        createTime: '2023-01-01 00:00:00',
        avatar: undefined
      },
      {
        id: 2,
        username: 'user',
        roles: 'user',
        phone: '13800138001',
        email: 'user@example.com',
        status: true,
        createTime: '2023-01-02 00:00:00',
        avatar: undefined
      }
    ]
    filteredTableData.value = cloneDeep(tableData.value)
    loading.value = false
    ElMessage.success('数据刷新成功')
  }, 500)
}

// 打开新增弹窗
function _handleCreate() {
  dialogVisible.value = true
  formData.value = cloneDeep(DEFAULT_FORM_DATA)
}

// 打开编辑弹窗
function handleUpdate(row: TableData) {
  dialogVisible.value = true
  formData.value = cloneDeep(row)
}

// 保存用户（新增或编辑）
function _handleSave() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }

    if (formData.value.id === undefined) {
      // 新增用户
      const newUser: TableData & { avatar?: string } = {
        id: Date.now(),
        username: formData.value.username,
        roles: formData.value.roles || "user",
        phone: formData.value.phone || "",
        email: formData.value.email || "",
        status: formData.value.status || true,
        createTime: new Date().toISOString().slice(0, 19).replace("T", " "),
        avatar: formData.value.avatar
      }
      tableData.value.unshift(newUser)
      ElMessage.success("新增成功")
    } else {
      // 编辑用户
      const index = tableData.value.findIndex(item => item.id === formData.value.id)
      if (index !== -1) {
        tableData.value[index] = {
          ...tableData.value[index],
          username: formData.value.username,
          roles: formData.value.roles || "user",
          phone: formData.value.phone || "",
          email: formData.value.email || "",
          status: formData.value.status || true,
          avatar: formData.value.avatar
        }
        ElMessage.success("修改成功")
      }
    }

    dialogVisible.value = false
    resetForm()
    handleSearch() // 重新筛选数据
  })
}

// 重置表单
function resetForm() {
  formRef.value?.clearValidate()
  formData.value = cloneDeep(DEFAULT_FORM_DATA)
}

// 删除用户
function handleDelete(row: TableData) {
  ElMessageBox.confirm(`确定要删除用户 ${row.username} 吗？`, "删除确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value.splice(index, 1)
      ElMessage.success("删除成功")
      handleSearch() // 重新筛选数据
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 筛选数据
function handleSearch() {
  let filtered = cloneDeep(tableData.value)

  // 姓名关键词搜索
  if (searchData.value.username) {
    filtered = filtered.filter(item => item.username.includes(searchData.value.username))
  }

  // 手机号搜索
  if (searchData.value.phone) {
    filtered = filtered.filter(item => item.phone.includes(searchData.value.phone))
  }

  // 角色筛选
  if (searchData.value.roles.length > 0) {
    filtered = filtered.filter(item => searchData.value.roles.includes(item.roles))
  }

  // 创建时间范围筛选
  if (searchData.value.createTime.length === 2) {
    const startDate = new Date(searchData.value.createTime[0])
    const endDate = new Date(searchData.value.createTime[1])
    filtered = filtered.filter((item) => {
      const createTime = new Date(item.createTime)
      return createTime >= startDate && createTime <= endDate
    })
  }

  filteredTableData.value = filtered
}

// 重置筛选条件
function resetSearch() {
  searchData.value.username = ""
  searchData.value.phone = ""
  searchData.value.roles = []
  searchData.value.createTime = []
  handleSearch()
}

// 头像上传处理
function _handleAvatarUpload(options: { file: File }) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.value.avatar = e.target?.result as string
      resolve(true)
    }
    reader.readAsDataURL(options.file)
  })
}

// 表格行样式
function tableRowClassName({ row }: { row: TableData & { avatar?: string } }) {
  return row.status ? "" : "disabled-row"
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
      <el-form :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="searchData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="roles" label="角色">
          <el-select v-model="searchData.roles" multiple placeholder="请选择" style="width: 200px">
            <el-option label="admin" value="admin" />
            <el-option label="user" value="user" />
            <el-option label="editor" value="editor" />
          </el-select>
        </el-form-item>
        <el-form-item prop="createTime" label="创建时间">
          <el-date-picker
            v-model="searchData.createTime"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 300px"
          />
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
        <el-table :data="filteredTableData" :row-class-name="tableRowClassName">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="avatar" label="头像" align="center" width="100">
            <template #default="scope">
              <img v-if="scope.row.avatar" :src="scope.row.avatar" class="table-avatar">
              <el-icon v-else class="avatar-placeholder">
                <User />
              </el-icon>
            </template>
          </el-table-column>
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
    </el-card>
    <!-- 新增/修改 -->
    <el-dialog
      v-model="dialogVisible"
      :title="formData.id === undefined ? '新增用户' : '修改用户'"
      width="50%"
      @closed="resetForm"
    >
      <el-form :model="formData" :rules="formRules" label-width="120px" label-position="left">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="formData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="formData.id === undefined" prop="password" label="密码">
          <el-input v-model="formData.password" placeholder="请输入" show-password />
        </el-form-item>
        <el-form-item prop="roles" label="角色">
          <el-select v-model="formData.roles" placeholder="请选择">
            <el-option label="admin" value="admin" />
            <el-option label="user" value="user" />
            <el-option label="editor" value="editor" />
          </el-select>
        </el-form-item>
        <el-form-item prop="phone" label="手机号">
          <el-input v-model="formData.phone" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="email" label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="status" label="状态">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :http-request="_handleAvatarUpload"
            accept="image/*"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar">
            <el-icon v-else class="avatar-uploader-icon">
              <Plus />
            </el-icon>
          </el-upload>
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

// 禁用行样式
:deep(.disabled-row) {
  background-color: #f5f5f5 !important;
  color: #999 !important;
}

// 表格头像样式
.table-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 40px;
  color: #d9d9d9;
}

// 头像上传样式
:deep(.avatar-uploader) {
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-uploader-icon {
  font-size: 100px;
  color: #d9d9d9;
}
</style>

<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Edit } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

// 本地用户数据常量数组
const localTableData = [
  { id: 1, username: "admin", roles: "admin", phone: "13800138001", email: "admin@example.com", status: true, createTime: "2024-01-01 10:00:00" },
  { id: 2, username: "user1", roles: "user", phone: "13800138002", email: "user1@example.com", status: true, createTime: "2024-01-02 11:00:00" },
  { id: 3, username: "user2", roles: "user", phone: "13800138003", email: "user2@example.com", status: false, createTime: "2024-01-03 12:00:00" },
  { id: 4, username: "user3", roles: "user", phone: "13800138004", email: "user3@example.com", status: true, createTime: "2024-01-04 13:00:00" },
  { id: 5, username: "user4", roles: "user", phone: "13800138005", email: "user4@example.com", status: true, createTime: "2024-01-05 14:00:00" },
  { id: 6, username: "user5", roles: "user", phone: "13800138006", email: "user5@example.com", status: false, createTime: "2024-01-06 15:00:00" },
  { id: 7, username: "user6", roles: "user", phone: "13800138007", email: "user6@example.com", status: true, createTime: "2024-01-07 16:00:00" },
  { id: 8, username: "user7", roles: "user", phone: "13800138008", email: "user7@example.com", status: true, createTime: "2024-01-08 17:00:00" },
  { id: 9, username: "user8", roles: "user", phone: "13800138009", email: "user8@example.com", status: false, createTime: "2024-01-09 18:00:00" },
  { id: 10, username: "user9", roles: "user", phone: "13800138010", email: "user9@example.com", status: true, createTime: "2024-01-10 19:00:00" }
]

const loading = ref<boolean>(false)
const tableData = ref(cloneDeep(localTableData))

// 编辑状态管理
const editingState = ref<{ rowId: number; column: string } | null>(null)
const editingValue = ref<string>("")

// #region 增
const DEFAULT_FORM_DATA = {
  id: undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<typeof DEFAULT_FORM_DATA> = {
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
    // 模拟新增/修改操作
    setTimeout(() => {
      if (formData.value.id === undefined) {
        // 新增
        const newId = Math.max(...tableData.value.map(item => item.id)) + 1
        tableData.value.push({
          id: newId,
          username: formData.value.username,
          roles: "user",
          phone: "",
          email: "",
          status: true,
          createTime: new Date().toLocaleString()
        })
      } else {
        // 修改
        const index = tableData.value.findIndex(item => item.id === formData.value.id)
        if (index !== -1) {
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
function handleDelete(row: typeof localTableData[0]) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 模拟删除操作
    setTimeout(() => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        tableData.value.splice(index, 1)
      }
      ElMessage.success("删除成功")
    }, 500)
  })
}
// #endregion

// #region 改
function handleUpdate(row: typeof localTableData[0]) {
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

function handleSearch() {
  // 模拟搜索操作
  setTimeout(() => {
    let filteredData = cloneDeep(localTableData)
    if (searchData.username) {
      filteredData = filteredData.filter(item => item.username.includes(searchData.username))
    }
    if (searchData.phone) {
      filteredData = filteredData.filter(item => item.phone.includes(searchData.phone))
    }
    tableData.value = filteredData
  }, 500)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 行内编辑相关函数
function startEditing(row: typeof localTableData[0], column: string) {
  editingState.value = { rowId: row.id, column: column }
  editingValue.value = row[column as keyof typeof row] as string
}

function cancelEditing() {
  editingState.value = null
  editingValue.value = ""
}

function saveEditing(row: typeof localTableData[0], column: string) {
  let isValid = true
  let errorMessage = ""

  // 校验逻辑
  if (column === "username") {
    // 用户名不能重复
    const isDuplicate = tableData.value.some(item => item.id !== row.id && item.username === editingValue.value)
    if (isDuplicate) {
      isValid = false
      errorMessage = "用户名已存在"
    }
  } else if (column === "phone") {
    // 手机号必须11位
    if (!/^1\d{10}$/.test(editingValue.value)) {
      isValid = false
      errorMessage = "手机号必须为11位数字"
    }
  } else if (column === "email") {
    // 邮箱必须包含@
    if (!editingValue.value.includes("@")) {
      isValid = false
      errorMessage = "邮箱格式不正确"
    }
  }

  if (isValid) {
    // 保存修改
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value[index][column as keyof typeof tableData.value[0]] = editingValue.value
    }
    cancelEditing()
  } else {
    // 校验失败，弹出警告
    ElMessage.error(errorMessage)
  }
}

function handleEditKeyDown(event: KeyboardEvent, row: typeof localTableData[0], column: string) {
  if (event.key === "Enter") {
    saveEditing(row, column)
  }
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
              <div v-if="editingState?.rowId !== scope.row.id || editingState?.column !== 'username'" 
                   class="edit-cell" 
                   @click="startEditing(scope.row, 'username')">
                <span>{{ scope.row.username }}</span>
                <el-icon size="16" class="edit-icon"><Edit /></el-icon>
              </div>
              <el-input v-else 
                        v-model="editingValue" 
                        size="small" 
                        @blur="saveEditing(scope.row, 'username')"
                        @keydown="handleEditKeyDown($event, scope.row, 'username')"
                        autofocus />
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
              <div v-if="editingState?.rowId !== scope.row.id || editingState?.column !== 'phone'" class="edit-cell" @click="startEditing(scope.row, 'phone')">
                  <span>{{ scope.row.phone }}</span>
                  <el-icon size="16" class="edit-icon"><Edit /></el-icon>
                </div>
              <el-input v-else 
                        v-model="editingValue" 
                        size="small" 
                        @blur="saveEditing(scope.row, 'phone')"
                        @keydown="handleEditKeyDown($event, scope.row, 'phone')"
                        autofocus />
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" align="center">
            <template #default="scope">
              <div v-if="editingState?.rowId !== scope.row.id || editingState?.column !== 'email'" class="edit-cell" @click="startEditing(scope.row, 'email')">
                  <span>{{ scope.row.email }}</span>
                  <el-icon size="16" class="edit-icon"><Edit /></el-icon>
                </div>
              <el-input v-else 
                        v-model="editingValue" 
                        size="small" 
                        @blur="saveEditing(scope.row, 'email')"
                        @keydown="handleEditKeyDown($event, scope.row, 'email')"
                        autofocus />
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

.edit-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f5f5;
  }
}

.edit-icon {
  color: #909399;
  transition: color 0.2s;

  .edit-cell:hover & {
    color: #409eff;
  }
}
</style>

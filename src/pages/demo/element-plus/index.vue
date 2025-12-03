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
interface FormData extends CreateOrUpdateTableRequestData {
  roles?: string
  phone?: string
  email?: string
  status?: boolean
  avatar?: string
}

const DEFAULT_FORM_DATA: FormData = {
  id: undefined,
  username: "",
  password: "",
  roles: "",
  phone: "",
  email: "",
  status: true,
  avatar: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref<FormData>(cloneDeep(DEFAULT_FORM_DATA))

// 用户名唯一性校验
const validateUsername = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error("请输入用户名"))
  } else if (value.toLowerCase().includes("admin")) {
    callback(new Error("用户名不能包含'admin'字符"))
  } else {
    // 检查用户名是否唯一
    const isUnique = originalTableData.value.every(item => 
      item.id === formData.value.id || item.username !== value
    )
    if (!isUnique) {
      callback(new Error("用户名已存在"))
    } else {
      callback()
    }
  }
}

// 密码复杂度校验
const validatePassword = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error("请输入密码"))
  } else if (value.length < 11) {
    callback(new Error("密码长度不少于11位"))
  } else if (!/[A-Z]/.test(value)) {
    callback(new Error("密码必须包含大写英文字母"))
  } else if (!/\d/.test(value)) {
    callback(new Error("密码必须包含数字"))
  } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
    callback(new Error("密码必须包含特殊字符"))
  } else {
    callback()
  }
}

const formRules: FormRules<FormData> = {
  username: [{ validator: validateUsername, trigger: "blur" }],
  password: [{ validator: validatePassword, trigger: "blur" }],
  roles: [{ required: true, trigger: "change", message: "请选择角色" }],
  phone: [{ required: true, trigger: "blur", message: "请输入手机号" }],
  email: [{ required: true, trigger: "blur", message: "请输入邮箱" }, { type: "email", message: "请输入有效的邮箱地址" }]
}

// 头像上传处理
const handleAvatarUpload = (file: any) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  // 预览头像
  const reader = new FileReader()
  reader.onload = (e: any) => {
    formData.value.avatar = e.target.result
  }
  reader.readAsDataURL(file)
  return false // 阻止自动上传
}

function handleCreateOrUpdate() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    loading.value = true
    setTimeout(() => {
      if (formData.value.id === undefined) {
        // 新增用户
        const newUser: TableData = {
          id: Date.now(),
          username: formData.value.username!,
          roles: formData.value.roles!,
          phone: formData.value.phone!,
          email: formData.value.email!,
          status: formData.value.status!,
          createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }
        // 将新数据push到本地数组顶部
        originalTableData.value.unshift(newUser)
        tableData.value.unshift(newUser)
        paginationData.total++
        ElMessage.success("新增成功")
      } else {
        // 修改用户
        const index = originalTableData.value.findIndex(item => item.id === formData.value.id)
        if (index !== -1) {
          originalTableData.value[index] = {
            ...originalTableData.value[index],
            username: formData.value.username!,
            roles: formData.value.roles!,
            phone: formData.value.phone!,
            email: formData.value.email!,
            status: formData.value.status!
          }
          // 更新表格数据
          const tableIndex = tableData.value.findIndex(item => item.id === formData.value.id)
          if (tableIndex !== -1) {
            tableData.value[tableIndex] = originalTableData.value[index]
          }
          ElMessage.success("修改成功")
        }
      }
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
    loading.value = true
    setTimeout(() => {
      // 从本地数组中移除该条数据
      const originalIndex = originalTableData.value.findIndex(item => item.id === row.id)
      if (originalIndex !== -1) {
        originalTableData.value.splice(originalIndex, 1)
      }
      
      const tableIndex = tableData.value.findIndex(item => item.id === row.id)
      if (tableIndex !== -1) {
        tableData.value.splice(tableIndex, 1)
      }
      
      paginationData.total--
      ElMessage.success("删除成功")
      loading.value = false
    }, 500)
  }).catch(() => {
    ElMessage.info("已取消删除")
  })
}
// #endregion

// #region 改
function handleUpdate(row: TableData) {
  dialogVisible.value = true
  // 数据回显，确保与表格列属性一致
  formData.value = cloneDeep({
    id: row.id,
    username: row.username,
    roles: row.roles,
    phone: row.phone,
    email: row.email,
    status: row.status,
    avatar: ""
  })
}
// #endregion

// #region 查
const tableData = ref<TableData[]>([])
const originalTableData = ref<TableData[]>([]) // 存储原始数据用于筛选

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  roles: [] as string[],
  createTime: [] as [string, string]
})

// 模拟数据
const mockTableData: TableData[] = [
  { id: 1, username: "superuser", roles: "admin", phone: "13800138000", email: "admin@example.com", status: true, createTime: "2023-01-01 10:00:00" },
  { id: 2, username: "editor", roles: "editor", phone: "13800138001", email: "editor@example.com", status: true, createTime: "2023-01-02 11:00:00" },
  { id: 3, username: "user1", roles: "user", phone: "13800138002", email: "user1@example.com", status: true, createTime: "2023-01-03 12:00:00" },
  { id: 4, username: "user2", roles: "user", phone: "13800138003", email: "user2@example.com", status: false, createTime: "2023-01-04 13:00:00" },
  { id: 5, username: "user3", roles: "user", phone: "13800138004", email: "user3@example.com", status: true, createTime: "2023-01-05 14:00:00" }
]

// 角色选项
const roleOptions = [
  { label: "管理员", value: "admin" },
  { label: "编辑", value: "editor" },
  { label: "用户", value: "user" }
]

function getTableData() {
  loading.value = true
  // 使用模拟数据代替接口请求
  setTimeout(() => {
    originalTableData.value = [...mockTableData]
    tableData.value = [...mockTableData]
    paginationData.total = mockTableData.length
    loading.value = false
  }, 500)
}

function handleSearch() {
  paginationData.currentPage = 1
  filterTableData()
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  // 清空所有筛选条件
  searchData.username = ""
  searchData.roles = []
  searchData.createTime = []
  filterTableData()
}

function filterTableData() {
  let filteredData = [...originalTableData.value]

  // 姓名关键词搜索
  if (searchData.username) {
    filteredData = filteredData.filter(item => 
      item.username.toLowerCase().includes(searchData.username.toLowerCase())
    )
  }

  // 角色筛选
  if (searchData.roles.length > 0) {
    filteredData = filteredData.filter(item => 
      searchData.roles.includes(item.roles)
    )
  }

  // 创建时间范围筛选
  if (searchData.createTime.length === 2) {
    const [startTime, endTime] = searchData.createTime
    filteredData = filteredData.filter(item => {
      const itemTime = new Date(item.createTime).getTime()
      const start = new Date(startTime).getTime()
      const end = new Date(endTime).getTime()
      return itemTime >= start && itemTime <= end
    })
  }

  tableData.value = filteredData
  paginationData.total = filteredData.length
}
// #endregion

// 表格行样式函数
function tableRowClassName({ row }: { row: TableData }) {
  return row.status ? '' : 'disabled-row'
}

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
        <el-form-item prop="username" label="姓名关键词">
          <el-input v-model="searchData.username" placeholder="请输入姓名关键词" />
        </el-form-item>
        <el-form-item prop="roles" label="角色">
          <el-select v-model="searchData.roles" multiple placeholder="请选择角色" style="width: 200px;">
            <el-option v-for="option in roleOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="createTime" label="创建时间">
          <el-date-picker
            v-model="searchData.createTime"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD HH:mm:ss"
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
        <el-table :data="tableData" :row-class-name="tableRowClassName">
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
      width="40%"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" label-position="left">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="formData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="formData.id === undefined" prop="password" label="密码">
          <el-input v-model="formData.password" type="password" placeholder="请输入" show-password />
        </el-form-item>
        <el-form-item prop="roles" label="角色">
          <el-select v-model="formData.roles" placeholder="请选择角色">
            <el-option v-for="option in roleOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="phone" label="手机号">
          <el-input v-model="formData.phone" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="email" label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :before-upload="handleAvatarUpload"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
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

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

// 头像上传样式
.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: all 0.3s;
    width: 178px;
    height: 178px;
  }

  :deep(.el-upload:hover) {
    border-color: #409eff;
  }

  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    line-height: 178px;
    text-align: center;
  }

  .avatar {
    width: 178px;
    height: 178px;
    display: block;
  }
}

// 禁用状态灰色标记
:deep(.el-table__row) {
  &.disabled-row {
    background-color: #f5f7fa !important;
    color: #c0c4cc !important;

    .el-tag {
      background-color: #e9ecef !important;
      border-color: #dee2e6 !important;
      color: #adb5bd !important;
    }
  }
}
</style>

<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Upload } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import { ElMessage, ElMessageBox } from "element-plus"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 获取表格数据
async function getTableData() {
  loading.value = true
  try {
    const response = await getTableDataApi({
      currentPage: paginationData.currentPage,
      size: paginationData.pageSize,
    })
    // 这里可以根据实际的API响应结构来处理数据
    // 例如：tableData.value = response.data.list
  } catch (error) {
    ElMessage.error('获取表格数据失败')
  } finally {
    loading.value = false
  }
}

// #region 增
const DEFAULT_FORM_DATA: CreateOrUpdateTableRequestData & { phone?: string; email?: string; roles?: string; status?: boolean; avatar?: string } = {
  id: undefined,
  username: "",
  password: "",
  phone: "",
  email: "",
  roles: "",
  status: true,
  avatar: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref<CreateOrUpdateTableRequestData>(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<CreateOrUpdateTableRequestData & { phone?: string; email?: string; roles?: string; status?: boolean; avatar?: string }> = {
  username: [
    { required: true, trigger: "blur", message: "请输入用户名" },
    { validator: (rule, value, callback) => {
      if (value.includes('admin')) {
        callback(new Error('用户名不能包含"admin"字符'))
      } else if (tableData.value.some(item => item.username === value && item.id !== formData.value.id)) {
        callback(new Error('用户名已存在，请重新输入'))
      } else {
        callback()
      }
    }, trigger: "blur" }
  ],
  password: [
    { required: true, trigger: "blur", message: "请输入密码" },
    { min: 11, trigger: "blur", message: "密码长度不能少于11位" },
    { validator: (rule, value, callback) => {
      const hasUpperCase = /[A-Z]/.test(value)
      const hasNumber = /[0-9]/.test(value)
      const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
      if (!hasUpperCase || !hasNumber || !hasSpecialChar) {
        callback(new Error('密码必须包含大写英文字母、数字和特殊字符'))
      } else {
        callback()
      }
    }, trigger: "blur" }
  ],
  phone: [{ required: true, trigger: "blur", message: "请输入手机号" }],
  email: [{ required: true, trigger: "blur", message: "请输入邮箱" }, { type: "email", trigger: "blur", message: "请输入正确的邮箱格式" }],
  roles: [{ required: true, trigger: "blur", message: "请选择角色" }]
}

function handleCreateOrUpdate() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    
    if (formData.value.id === undefined) {
      // 新增用户
      const newUser: TableData = {
        id: Date.now(),
        username: formData.value.username,
        phone: formData.value.phone || '',
        email: formData.value.email || '',
        roles: formData.value.roles || '',
        status: formData.value.status ?? true,
        createTime: new Date().toISOString(),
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
          phone: formData.value.phone || '',
          email: formData.value.email || '',
          roles: formData.value.roles || '',
          status: formData.value.status ?? true,
        }
        ElMessage.success("修改成功")
      }
    }
    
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
  // 直接显示确认弹窗
  ElMessageBox.confirm(
    `正在删除用户：${row.username}，确认删除？`, 
    "提示", 
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value.splice(index, 1)
      ElMessage.success("删除成功")
    }
  }).catch(() => {
    // 取消删除时不显示提示信息
  })
}
// #endregion

// #region 改
const fileList = ref<any[]>([])

function beforeUpload(file: any) {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
  }
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
  }
  return isImage && isLt2M
}

function handleAvatarUpload(options: any): Promise<unknown> {
  // 纯前端预览，不发送实际的HTTP请求
  const file = options.file
  formData.value.avatar = URL.createObjectURL(file)
  options.onSuccess?.()
  return Promise.resolve()
}

function handleUpdate(row: TableData) {
  dialogVisible.value = true
  formData.value = {
    ...cloneDeep(row),
    avatar: '', // 这里可以添加头像字段，如果数据中有头像的话
    status: row.status, // 确保状态字段正确设置
  }
}

// #endregion

// #region 查
const tableData = ref<TableData[]>([
  { id: 1, username: "user1", phone: "13800138001", email: "user1@example.com", roles: "admin", status: true, createTime: "2023-01-01T00:00:00.000Z" },
  { id: 2, username: "user2", phone: "13800138002", email: "user2@example.com", roles: "user", status: true, createTime: "2023-01-02T00:00:00.000Z" },
  { id: 3, username: "user3", phone: "13800138003", email: "user3@example.com", roles: "user", status: false, createTime: "2023-01-03T00:00:00.000Z" },
])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  roles: [] as string[],
  createTime: [] as string[]
})

function filterTableData() {
  let filtered = [...tableData.value]
  
  // 姓名关键词搜索
  if (searchData.username) {
    filtered = filtered.filter(item => item.username.includes(searchData.username))
  }
  
  // 角色筛选
  if (searchData.roles.length > 0) {
    filtered = filtered.filter(item => searchData.roles.includes(item.roles))
  }
  
  // 创建时间范围
  if (searchData.createTime.length === 2) {
    const startDate = new Date(searchData.createTime[0])
    const endDate = new Date(searchData.createTime[1])
    
    filtered = filtered.filter(item => {
      const createTime = new Date(item.createTime)
      return createTime >= startDate && createTime <= endDate
    })
  }
  
  return filtered
}

function handleSearch() {
  // 这里可以添加分页逻辑，但根据需求，我们只需要过滤本地数据
  const filteredData = filterTableData()
  paginationData.total = filteredData.length
  // 由于是本地数据，我们可以直接处理分页
  const startIndex = (paginationData.currentPage - 1) * paginationData.pageSize
  const endIndex = startIndex + paginationData.pageSize
  tableData.value = filteredData.slice(startIndex, endIndex)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  // 重置到初始数据
  tableData.value = [
    { id: 1, username: "user1", phone: "13800138001", email: "user1@example.com", roles: "admin", status: true, createTime: "2023-01-01T00:00:00.000Z" },
    { id: 2, username: "user2", phone: "13800138002", email: "user2@example.com", roles: "user", status: true, createTime: "2023-01-02T00:00:00.000Z" },
    { id: 3, username: "user3", phone: "13800138003", email: "user3@example.com", roles: "user", status: false, createTime: "2023-01-03T00:00:00.000Z" },
  ]
  paginationData.total = tableData.value.length
  paginationData.currentPage = 1
}
// #endregion

// 监听分页参数的变化
// 由于我们现在使用本地数据，所以不需要监听分页变化来调用 API
// 而是在搜索时处理分页
watch([() => paginationData.currentPage, () => paginationData.pageSize], () => {
  // 当分页变化时，重新过滤数据
  handleSearch()
}, { immediate: false })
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
        <el-form-item prop="roles" label="角色筛选">
          <el-select v-model="searchData.roles" placeholder="请选择角色" multiple collapse-tags style="width: 200px;">
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item prop="createTime" label="创建时间范围">
          <el-date-picker v-model="searchData.createTime" type="datetimerange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" style="width: 300px;" />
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
        <el-table :data="tableData" :border="false" :row-class-name="({ row }) => row.status ? '' : 'disabled-row'">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="username" label="用户名" align="center" />
          <el-table-column prop="roles" label="角色" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                管理员
              </el-tag>
              <el-tag v-else type="warning" effect="plain" disable-transitions>
                普通用户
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
      width="50%"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" label-position="left">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="formData.username" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="password" label="密码">
          <el-input v-model="formData.password" placeholder="请输入" :type="'password'" />
        </el-form-item>
        <el-form-item prop="phone" label="手机号">
          <el-input v-model="formData.phone" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="email" label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="roles" label="角色">
          <el-select v-model="formData.roles" placeholder="请选择角色">
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
        <el-form-item label="用户头像">
          <el-upload
            v-model:file-list="fileList"
            action="#"
            :show-file-list="false"
            :before-upload="beforeUpload"
            :http-request="handleAvatarUpload"
          >
            <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Upload /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleCreateOrUpdate">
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
  
  :deep(.disabled-row) {
    color: #909399;
  }
  
  :deep(.el-table) {
    border: none;
    box-shadow: none;
  }
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
  border: 1px dashed #d9d9d9;
  border-radius: 50%;
  cursor: pointer;
}
</style>

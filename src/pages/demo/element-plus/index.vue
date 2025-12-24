<script lang="ts" setup>
import type { CreateOrUpdateTableRequestData, TableData } from "@@/apis/tables/type"
import type { FormRules } from "element-plus"
import { createTableDataApi, deleteTableDataApi, getTableDataApi, updateTableDataApi } from "@@/apis/tables"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import { Sortable, SortableEvent } from 'sortablejs-vue3'

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

// 硬编码的15条用户数据
const mockTableData: TableData[] = [
  { id: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2023-01-02 10:00:00' },
  { id: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2023-01-03 10:00:00' },
  { id: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2023-01-04 10:00:00' },
  { id: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: false, createTime: '2023-01-05 10:00:00' },
  { id: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: true, createTime: '2023-01-06 10:00:00' },
  { id: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: true, createTime: '2023-01-07 10:00:00' },
  { id: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: false, createTime: '2023-01-08 10:00:00' },
  { id: 9, username: '冯十一', roles: 'user', phone: '13800138009', email: 'fengshiyi@example.com', status: true, createTime: '2023-01-09 10:00:00' },
  { id: 10, username: '陈十二', roles: 'admin', phone: '13800138010', email: 'chenshier@example.com', status: true, createTime: '2023-01-10 10:00:00' },
  { id: 11, username: '褚十三', roles: 'user', phone: '13800138011', email: 'chushisan@example.com', status: false, createTime: '2023-01-11 10:00:00' },
  { id: 12, username: '卫十四', roles: 'user', phone: '13800138012', email: 'weishisi@example.com', status: true, createTime: '2023-01-12 10:00:00' },
  { id: 13, username: '蒋十五', roles: 'admin', phone: '13800138013', email: 'jiangshiwu@example.com', status: true, createTime: '2023-01-13 10:00:00' },
  { id: 14, username: '沈十六', roles: 'user', phone: '13800138014', email: 'shenshiliu@example.com', status: false, createTime: '2023-01-14 10:00:00' },
  { id: 15, username: '韩十七', roles: 'user', phone: '13800138015', email: 'hanshiyi@example.com', status: true, createTime: '2023-01-15 10:00:00' }
]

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
  // 使用本地硬编码数据
  tableData.value = [...mockTableData]
  loading.value = false
}

function handleSearch() {
  getTableData()
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 拖拽结束后的回调函数
const handleSortEnd = (event: SortableEvent) => {
  const { oldIndex, newIndex } = event
  if (oldIndex !== undefined && newIndex !== undefined && oldIndex !== newIndex) {
    // 移动数组元素
    const movedItem = tableData.value.splice(oldIndex, 1)[0]
    tableData.value.splice(newIndex, 0, movedItem)
  }
}

// 初始化数据
onMounted(() => {
  getTableData()
})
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
        <Sortable :list="tableData" @end="handleSortEnd">
          <el-table :data="tableData">
            <el-table-column label="序号" width="60" align="center">
              <template #default="scope">
                {{ scope.$index + 1 }}
              </template>
            </el-table-column>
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
        </Sortable>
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

<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Grid, List } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

// 本地定义的10条用户数据常量数组
const USER_DATA = [
  { id: 1, username: '张三', phone: '13800138001', email: 'zhangsan@example.com', roles: 'admin', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: '李四', phone: '13800138002', email: 'lisi@example.com', roles: 'user', status: true, createTime: '2023-01-02 11:00:00' },
  { id: 3, username: '王五', phone: '13800138003', email: 'wangwu@example.com', roles: 'user', status: false, createTime: '2023-01-03 12:00:00' },
  { id: 4, username: '赵六', phone: '13800138004', email: 'zhaoliu@example.com', roles: 'admin', status: true, createTime: '2023-01-04 13:00:00' },
  { id: 5, username: '孙七', phone: '13800138005', email: 'sunqi@example.com', roles: 'user', status: true, createTime: '2023-01-05 14:00:00' },
  { id: 6, username: '周八', phone: '13800138006', email: 'zhouba@example.com', roles: 'user', status: false, createTime: '2023-01-06 15:00:00' },
  { id: 7, username: '吴九', phone: '13800138007', email: 'wujiu@example.com', roles: 'admin', status: true, createTime: '2023-01-07 16:00:00' },
  { id: 8, username: '郑十', phone: '13800138008', email: 'zhengshi@example.com', roles: 'user', status: true, createTime: '2023-01-08 17:00:00' },
  { id: 9, username: '冯十一', phone: '13800138009', email: 'fengshiyi@example.com', roles: 'user', status: true, createTime: '2023-01-09 18:00:00' },
  { id: 10, username: '陈十二', phone: '13800138010', email: 'chenshier@example.com', roles: 'admin', status: false, createTime: '2023-01-10 19:00:00' }
]

// 列表/卡片视图切换状态
const viewMode = ref<'list' | 'card'>('list')

// 选中的卡片ID
const selectedCardId = ref<number | null>(null)

// #region 增
const DEFAULT_FORM_DATA = {
  id: undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules = {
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
    // 这里可以添加本地数据操作逻辑
    setTimeout(() => {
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
function handleDelete(row: any) {
  ElMessageBox.confirm(`正在删除用户：${row.username}，确认删除？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    // 这里可以添加本地数据删除逻辑
    ElMessage.success("删除成功")
  })
}
// #endregion

// #region 改
function handleUpdate(row: any) {
  dialogVisible.value = true
  formData.value = cloneDeep(row)
}
// #endregion

// #region 查
const tableData = ref([...USER_DATA])

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: "",
  phone: ""
})

function handleSearch() {
  // 这里可以添加本地数据搜索逻辑
  const filteredData = USER_DATA.filter(item => {
    const matchesUsername = item.username.includes(searchData.username)
    const matchesPhone = item.phone.includes(searchData.phone)
    return matchesUsername && matchesPhone
  })
  tableData.value = filteredData
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 切换视图模式
function toggleViewMode() {
  viewMode.value = viewMode.value === 'list' ? 'card' : 'list'
}

// 切换卡片选中状态
function toggleCardSelection(id: number) {
  selectedCardId.value = selectedCardId.value === id ? null : id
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
      <div class="table-wrapper" v-if="viewMode === 'list'">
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
      <div class="card-grid" v-else>
        <el-card
          v-for="item in tableData"
          :key="item.id"
          class="user-card"
          :class="{ 'selected': selectedCardId === item.id }"
          @click="toggleCardSelection(item.id)"
        >
          <div class="card-header">
            <h3>{{ item.username }}</h3>
            <el-tag
              :type="item.status ? 'success' : 'danger'"
              effect="plain"
              disable-transitions
              class="status-tag"
            >
              {{ item.status ? '启用' : '禁用' }}
            </el-tag>
          </div>
          <div class="card-info">
            <p><strong>手机号：</strong>{{ item.phone }}</p>
            <p><strong>邮箱：</strong>{{ item.email }}</p>
            <p><strong>角色：</strong>{{ item.roles }}</p>
            <p><strong>创建时间：</strong>{{ item.createTime }}</p>
          </div>
          <div class="card-actions">
            <el-button type="primary" icon="Edit" circle size="small" @click.stop="handleUpdate(item)">
            </el-button>
            <el-button type="danger" icon="Delete" circle size="small" @click.stop="handleDelete(item)">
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

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.user-card {
  cursor: pointer;
  transition: all 0.3s ease;
  
  :deep(.el-card__body) {
    padding: 20px;
  }
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  &.selected {
    border: 2px solid #67c23a;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  
  h3 {
    margin: 0;
    font-weight: bold;
    text-align: center;
    flex: 1;
  }
}

.status-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.card-info {
  margin-bottom: 20px;
  
  p {
    margin: 5px 0;
  }
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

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

<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import { usePagination } from "@@/composables/usePagination"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

// 定义用户数据类型
interface TableData {
  id: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
}

// 本地定义20条用户数据
const localTableData: TableData[] = [
  { id: 1, username: "张三", roles: "admin", phone: "13800138001", email: "zhangsan@example.com", status: true, createTime: "2023-01-01 10:00:00" },
  { id: 2, username: "李四", roles: "user", phone: "13800138002", email: "lisi@example.com", status: true, createTime: "2023-01-02 11:00:00" },
  { id: 3, username: "王五", roles: "user", phone: "13800138003", email: "wangwu@example.com", status: false, createTime: "2023-01-03 12:00:00" },
  { id: 4, username: "赵六", roles: "admin", phone: "13800138004", email: "zhaoliu@example.com", status: true, createTime: "2023-01-04 13:00:00" },
  { id: 5, username: "孙七", roles: "user", phone: "13800138005", email: "sunqi@example.com", status: true, createTime: "2023-01-05 14:00:00" },
  { id: 6, username: "周八", roles: "user", phone: "13800138006", email: "zhouba@example.com", status: false, createTime: "2023-01-06 15:00:00" },
  { id: 7, username: "吴九", roles: "admin", phone: "13800138007", email: "wujiu@example.com", status: true, createTime: "2023-01-07 16:00:00" },
  { id: 8, username: "郑十", roles: "user", phone: "13800138008", email: "zhengshi@example.com", status: true, createTime: "2023-01-08 17:00:00" },
  { id: 9, username: "冯十一", roles: "user", phone: "13800138009", email: "fengshiyi@example.com", status: true, createTime: "2023-01-09 18:00:00" },
  { id: 10, username: "陈十二", roles: "admin", phone: "13800138010", email: "chenshier@example.com", status: false, createTime: "2023-01-10 19:00:00" },
  { id: 11, username: "褚十三", roles: "user", phone: "13800138011", email: "chushisan@example.com", status: true, createTime: "2023-01-11 20:00:00" },
  { id: 12, username: "卫十四", roles: "user", phone: "13800138012", email: "weishisi@example.com", status: true, createTime: "2023-01-12 21:00:00" },
  { id: 13, username: "蒋十五", roles: "admin", phone: "13800138013", email: "jiangshiwu@example.com", status: true, createTime: "2023-01-13 22:00:00" },
  { id: 14, username: "沈十六", roles: "user", phone: "13800138014", email: "shenshiliu@example.com", status: false, createTime: "2023-01-14 23:00:00" },
  { id: 15, username: "韩十七", roles: "user", phone: "13800138015", email: "hanshiqi@example.com", status: true, createTime: "2023-01-15 00:00:00" },
  { id: 16, username: "杨十八", roles: "admin", phone: "13800138016", email: "yangshiba@example.com", status: true, createTime: "2023-01-16 01:00:00" },
  { id: 17, username: "朱十九", roles: "user", phone: "13800138017", email: "zhushijiu@example.com", status: true, createTime: "2023-01-17 02:00:00" },
  { id: 18, username: "秦二十", roles: "user", phone: "13800138018", email: "qinershi@example.com", status: false, createTime: "2023-01-18 03:00:00" },
  { id: 19, username: "尤二十一", roles: "admin", phone: "13800138019", email: "youshieryi@example.com", status: true, createTime: "2023-01-19 04:00:00" },
  { id: 20, username: "许二十二", roles: "user", phone: "13800138020", email: "xuerershi@example.com", status: true, createTime: "2023-01-20 05:00:00" }
]

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// #region 增
const DEFAULT_FORM_DATA: Partial<TableData> = {
  id: undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref<Partial<TableData>>(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<Partial<TableData>> = {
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
    // 模拟异步操作
    setTimeout(() => {
      ElMessage.success("操作成功")
      dialogVisible.value = false
      resetForm()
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
    // 模拟异步操作
    setTimeout(() => {
      ElMessage.success("删除成功")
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
const tableData = ref<TableData[]>(localTableData)
const filteredTableData = ref<TableData[]>(localTableData)

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: ""
})

// 编辑距离算法（Levenshtein距离）
function calculateEditDistance(s1: string, s2: string): number {
  const m = s1.length
  const n = s2.length
  const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0))

  // 初始化边界条件
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j
  }

  // 填充DP表
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // 删除
        dp[i][j - 1] + 1, // 插入
        dp[i - 1][j - 1] + cost // 替换
      )
    }
  }

  return dp[m][n]
}

// 智能自动补全相关
const suggestions = ref<string[]>([])
const showSuggestions = ref<boolean>(false)

function handleInputChange(value: string) {
  console.log('Input value:', value)
  if (!value.trim()) {
    suggestions.value = []
    showSuggestions.value = false
    console.log('No value, hiding suggestions')
    return
  }

  // 计算输入词与所有用户名的编辑距离
  const distances = localTableData.map(user => ({
    username: user.username,
    distance: calculateEditDistance(value, user.username)
  }))

  // 筛选并返回编辑距离最小的TOP 3用户名
  distances.sort((a, b) => a.distance - b.distance)
  suggestions.value = distances.slice(0, 3).map(item => item.username)
  showSuggestions.value = true
  console.log('Suggestions:', suggestions.value)
  console.log('Show suggestions:', showSuggestions.value)
}

function handleSuggestionClick(username: string) {
  searchData.username = username
  suggestions.value = []
  showSuggestions.value = false
}

function handleSearch() {
  const searchTerm = searchData.username.trim()
  if (!searchTerm) {
    filteredTableData.value = localTableData
    paginationData.total = localTableData.length
    return
  }

  // 计算输入词与所有用户名的编辑距离
  const distances = localTableData.map(user => ({
    user,
    distance: calculateEditDistance(searchTerm, user.username)
  }))

  // 按编辑距离从小到大排序，截取TOP 5
  distances.sort((a, b) => a.distance - b.distance)
  const top5 = distances.slice(0, 5)

  // 更新筛选后的数据
  filteredTableData.value = top5.map(item => item.user)
  paginationData.total = top5.length

  // 打印筛选信息
  console.log("筛选结果：")
  top5.forEach((item, index) => {
    console.log(`${index + 1} - ${searchTerm} - ${item.user.username} - ${item.distance}`)
  })
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  filteredTableData.value = localTableData
  paginationData.total = localTableData.length
}

// 监听分页参数的变化
watch([() => paginationData.currentPage, () => paginationData.pageSize], () => {
  const start = (paginationData.currentPage - 1) * paginationData.pageSize
  const end = start + paginationData.pageSize
  tableData.value = filteredTableData.value.slice(start, end)
}, { immediate: true })
// #endregion
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="本地模拟数据，包含20条用户信息，支持智能搜索和自动补全功能"
      show-icon
    />
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户名">
          <div class="search-input-wrapper" ref="searchInputWrapper">
            <el-input
              v-model="searchData.username"
              placeholder="请输入用户名"
              @input="handleInputChange"
              @blur="showSuggestions = false"
              @focus="searchData.username && handleInputChange(searchData.username)"
            />
            <div
              v-if="showSuggestions && suggestions.length > 0"
              class="suggestions-dropdown"
            >
              <div class="suggestions-list">
                <div
                  v-for="(suggestion, index) in suggestions"
                  :key="index"
                  class="suggestion-item"
                  @click="handleSuggestionClick(suggestion)"
                >
                  {{ suggestion }}
                </div>
              </div>
            </div>
          </div>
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
            <el-button type="primary" :icon="RefreshRight" circle @click="resetSearch" />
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

.search-input-wrapper {
  position: relative;
  display: inline-block;
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background-color: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.suggestions-list {
  max-height: 200px;
  overflow-y: auto;
}

.suggestion-item {
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 14px;

  &:hover {
    background-color: #f5f7fa;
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

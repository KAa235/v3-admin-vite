<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import { usePagination } from "@@/composables/usePagination"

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

// 本地20条用户数据
const mockData: TableData[] = [
  { id: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2023-01-01' },
  { id: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2023-01-02' },
  { id: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2023-01-03' },
  { id: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2023-01-04' },
  { id: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: true, createTime: '2023-01-05' },
  { id: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: false, createTime: '2023-01-06' },
  { id: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: true, createTime: '2023-01-07' },
  { id: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: true, createTime: '2023-01-08' },
  { id: 9, username: '陈一', roles: 'user', phone: '13800138009', email: 'chenyi@example.com', status: true, createTime: '2023-01-09' },
  { id: 10, username: '刘二', roles: 'admin', phone: '13800138010', email: 'liuer@example.com', status: false, createTime: '2023-01-10' },
  { id: 11, username: '杨三', roles: 'user', phone: '13800138011', email: 'yangsan@example.com', status: true, createTime: '2023-01-11' },
  { id: 12, username: '黄四', roles: 'user', phone: '13800138012', email: 'huangsi@example.com', status: true, createTime: '2023-01-12' },
  { id: 13, username: '朱五', roles: 'admin', phone: '13800138013', email: 'zhuwu@example.com', status: true, createTime: '2023-01-13' },
  { id: 14, username: '林六', roles: 'user', phone: '13800138014', email: 'linliu@example.com', status: false, createTime: '2023-01-14' },
  { id: 15, username: '何七', roles: 'user', phone: '13800138015', email: 'heqi@example.com', status: true, createTime: '2023-01-15' },
  { id: 16, username: '罗八', roles: 'admin', phone: '13800138016', email: 'luoba@example.com', status: true, createTime: '2023-01-16' },
  { id: 17, username: '高九', roles: 'user', phone: '13800138017', email: 'gaojiu@example.com', status: true, createTime: '2023-01-17' },
  { id: 18, username: '梁十', roles: 'user', phone: '13800138018', email: 'liangshi@example.com', status: false, createTime: '2023-01-18' },
  { id: 19, username: '宋一', roles: 'admin', phone: '13800138019', email: 'songyi@example.com', status: true, createTime: '2023-01-19' },
  { id: 20, username: '唐二', roles: 'user', phone: '13800138020', email: 'tanger@example.com', status: true, createTime: '2023-01-20' }
]

// 编辑距离算法 (Levenshtein Distance)
function calculateEditDistance(s1: string, s2: string): number {
  const m = s1.length
  const n = s2.length
  
  // 创建二维数组存储距离
  const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0))
  
  // 初始化边界条件
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j
  }
  
  // 计算编辑距离
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      // 如果字符相同，则距离不变
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        // 否则取插入、删除、替换中的最小值 + 1
        dp[i][j] = Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1
      }
    }
  }
  
  return dp[m][n]
}

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 搜索建议相关
const searchSuggestions = ref<string[]>([])
const showSuggestions = ref<boolean>(false)

// 表格数据
const tableData = ref<TableData[]>(mockData)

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
const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: ""
})

// 监听输入变化，实时提供搜索建议
watch(() => searchData.username, (newValue) => {
  if (newValue.trim() === "") {
    searchSuggestions.value = []
    showSuggestions.value = false
    return
  }
  
  // 计算输入词与所有用户名的编辑距离
  const distances = mockData.map(user => ({
    username: user.username,
    distance: calculateEditDistance(newValue, user.username)
  }))
  
  // 按编辑距离从小到大排序，取前3个
  distances.sort((a, b) => a.distance - b.distance)
  searchSuggestions.value = distances.slice(0, 3).map(item => item.username)
  showSuggestions.value = true
})

// 选择搜索建议项
function selectSuggestion(username: string) {
  searchData.username = username
  showSuggestions.value = false
}

// 处理输入框失去焦点
function handleInputBlur() {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

function getTableData() {
  // 这里不需要实际请求数据，因为我们已经有了本地数据
  // 计算分页数据
  const startIndex = (paginationData.currentPage - 1) * paginationData.pageSize
  const endIndex = startIndex + paginationData.pageSize
  tableData.value = mockData.slice(startIndex, endIndex)
}

function handleSearch() {
  const searchTerm = searchData.username.trim()
  
  if (searchTerm === "") {
    // 如果搜索框为空，显示所有数据
    tableData.value = mockData
    paginationData.total = mockData.length
    return
  }
  
  // 计算输入词与所有用户名的编辑距离
  const distances = mockData.map(user => ({
    ...user,
    distance: calculateEditDistance(searchTerm, user.username)
  }))
  
  // 按编辑距离从小到大排序，取前5个
  distances.sort((a, b) => a.distance - b.distance)
  const top5 = distances.slice(0, 5)
  
  // 更新表格数据
  tableData.value = top5
  paginationData.total = top5.length
  
  // 打印筛选出的5个用户的详细比对信息
  console.log("搜索结果：")
  top5.forEach((item, index) => {
    console.log(`${index + 1} - ${searchTerm} - ${item.username} - ${item.distance}`)
  })
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  tableData.value = mockData
  paginationData.total = mockData.length
  searchSuggestions.value = []
  showSuggestions.value = false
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
          <div class="search-input-wrapper" style="position: relative;">
            <el-input 
              v-model="searchData.username" 
              placeholder="请输入" 
              @blur="handleInputBlur" 
            />
            <el-dropdown 
              v-model:visible="showSuggestions" 
              trigger="manual" 
              placement="bottom-start" 
              :show-arrow="false"
            >
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item 
                    v-for="suggestion in searchSuggestions" 
                    :key="suggestion" 
                    @click="selectSuggestion(suggestion)"
                  >
                    {{ suggestion }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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

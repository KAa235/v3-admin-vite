<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 本地定义的20条用户数据
const localUserData = [
  { id: 1, username: "张三", roles: "admin", phone: "13800138000", email: "zhangsan@example.com", status: true, createTime: "2023-01-01 10:00:00" },
  { id: 2, username: "李四", roles: "user", phone: "13800138001", email: "lisi@example.com", status: true, createTime: "2023-01-02 11:00:00" },
  { id: 3, username: "王五", roles: "user", phone: "13800138002", email: "wangwu@example.com", status: false, createTime: "2023-01-03 12:00:00" },
  { id: 4, username: "赵六", roles: "admin", phone: "13800138003", email: "zhaoliu@example.com", status: true, createTime: "2023-01-04 13:00:00" },
  { id: 5, username: "钱七", roles: "user", phone: "13800138004", email: "qianqi@example.com", status: true, createTime: "2023-01-05 14:00:00" },
  { id: 6, username: "孙八", roles: "user", phone: "13800138005", email: "sunba@example.com", status: false, createTime: "2023-01-06 15:00:00" },
  { id: 7, username: "周九", roles: "admin", phone: "13800138006", email: "zhoujiu@example.com", status: true, createTime: "2023-01-07 16:00:00" },
  { id: 8, username: "吴十", roles: "user", phone: "13800138007", email: "wushi@example.com", status: true, createTime: "2023-01-08 17:00:00" },
  { id: 9, username: "郑一", roles: "user", phone: "13800138008", email: "zhengyi@example.com", status: true, createTime: "2023-01-09 18:00:00" },
  { id: 10, username: "冯二", roles: "admin", phone: "13800138009", email: "fenger@example.com", status: false, createTime: "2023-01-10 19:00:00" },
  { id: 11, username: "陈三", roles: "user", phone: "13800138010", email: "chensan@example.com", status: true, createTime: "2023-01-11 20:00:00" },
  { id: 12, username: "褚四", roles: "user", phone: "13800138011", email: "chusi@example.com", status: true, createTime: "2023-01-12 21:00:00" },
  { id: 13, username: "卫五", roles: "admin", phone: "13800138012", email: "weiwu@example.com", status: true, createTime: "2023-01-13 22:00:00" },
  { id: 14, username: "蒋六", roles: "user", phone: "13800138013", email: "jiangliu@example.com", status: false, createTime: "2023-01-14 23:00:00" },
  { id: 15, username: "沈七", roles: "user", phone: "13800138014", email: "shenqi@example.com", status: true, createTime: "2023-01-15 10:00:00" },
  { id: 16, username: "韩八", roles: "admin", phone: "13800138015", email: "hanba@example.com", status: true, createTime: "2023-01-16 11:00:00" },
  { id: 17, username: "杨九", roles: "user", phone: "13800138016", email: "yangjiu@example.com", status: true, createTime: "2023-01-17 12:00:00" },
  { id: 18, username: "朱十", roles: "user", phone: "13800138017", email: "zhushi@example.com", status: false, createTime: "2023-01-18 13:00:00" },
  { id: 19, username: "秦一", roles: "admin", phone: "13800138018", email: "qinyi@example.com", status: true, createTime: "2023-01-19 14:00:00" },
  { id: 20, username: "尤二", roles: "user", phone: "13800138019", email: "youer@example.com", status: true, createTime: "2023-01-20 15:00:00" }
]

// 编辑距离算法（Levenshtein距离）
function calculateEditDistance(s1: string, s2: string): number {
  const m = s1.length
  const n = s2.length
  const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0))

  for (let i = 0; i <= m; i++) {
    dp[i][0] = i
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1
      }
    }
  }

  return dp[m][n]
}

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
    setTimeout(() => {
      ElMessage.success("操作成功")
      dialogVisible.value = false
      getTableData()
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
    setTimeout(() => {
      ElMessage.success("删除成功")
      getTableData()
    }, 500)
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
const tableData = ref<any[]>([])
const filteredData = ref<any[]>(localUserData)

const searchFormRef = useTemplateRef("searchFormRef")

const searchData = reactive({
  username: ""
})

// 智能自动补全相关
const autocompleteOptions = ref<string[]>([])

// 实时计算编辑距离并生成建议列表
watch(() => searchData.username, (newVal) => {
  if (typeof newVal !== 'string' || newVal.trim() === "") {
    autocompleteOptions.value = []
    return
  }

  // 计算输入词与所有用户名的编辑距离
  const distances = localUserData.map(user => ({
    username: user.username,
    distance: calculateEditDistance(newVal, user.username)
  }))

  // 按编辑距离排序，取前3个
  const sorted = distances.sort((a, b) => a.distance - b.distance)
  autocompleteOptions.value = sorted.slice(0, 3).map(item => item.username)
})

// 选择自动补全项
function selectAutocompleteItem(username: string) {
  searchData.username = username
}

// 自动补全搜索函数
function querySearch(queryString: string, cb: (results: any[]) => void) {
  if (queryString.trim() === "") {
    cb([])
    return
  }

  // 计算输入词与所有用户名的编辑距离
  const distances = localUserData.map(user => ({
    username: user.username,
    distance: calculateEditDistance(queryString, user.username)
  }))

  // 按编辑距离排序，取前3个
  const sorted = distances.sort((a, b) => a.distance - b.distance)
  const top3 = sorted.slice(0, 3)

  // 转换为ElAutocomplete需要的格式
  const results = top3.map(item => ({
    value: item.username,
    label: item.username
  }))

  cb(results)
}

// 分页逻辑
function getPagedData() {
  const startIndex = (paginationData.currentPage - 1) * paginationData.pageSize
  const endIndex = startIndex + paginationData.pageSize
  tableData.value = filteredData.value.slice(startIndex, endIndex)
}

function getTableData() {
  loading.value = true
  setTimeout(() => {
    filteredData.value = localUserData
    paginationData.total = localUserData.length
    getPagedData()
    loading.value = false
  }, 500)
}

function handleSearch() {
  const searchTerm = searchData.username.trim()
  if (searchTerm === "") {
    getTableData()
    return
  }

  // 计算输入词与所有用户名的编辑距离
  const distances = localUserData.map(user => ({
    user,
    distance: calculateEditDistance(searchTerm, user.username)
  }))

  // 按编辑距离排序，取前5个
  const sorted = distances.sort((a, b) => a.distance - b.distance)
  const top5 = sorted.slice(0, 5)

  // 更新过滤后的数据
  filteredData.value = top5.map(item => item.user)
  paginationData.total = top5.length
  paginationData.currentPage = 1
  getPagedData()

  // 打印详细比对信息到控制台
  console.log("搜索结果比对信息：")
  top5.forEach((item, index) => {
    console.log(`${index + 1} - ${searchTerm} - ${item.user.username} - ${item.distance}`)
  })
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  searchData.username = ""
  autocompleteOptions.value = []
  handleSearch()
}

// 监听分页参数的变化
watch([() => paginationData.currentPage, () => paginationData.pageSize], getPagedData, { immediate: true })
// #endregion
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="本地模拟数据，仅供演示"
      show-icon
    />
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户名">
          <el-autocomplete
            v-model="searchData.username"
            :fetch-suggestions="querySearch"
            placeholder="请输入用户名"
            @select="selectAutocompleteItem"
            class="w-60"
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

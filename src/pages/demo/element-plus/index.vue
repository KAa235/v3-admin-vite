<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"
import draggable from 'vuedraggable'
import Sortable from 'sortablejs'

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

// 定义用户数据类型
interface TableData {
  id: number
  serial: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
}

const loading = ref<boolean>(false)

// 定义本地用户数据常量数组（15条）
const localTableData: TableData[] = [
  { id: 1, serial: 1, username: '张三', roles: 'admin', phone: '13800138001', email: 'zhangsan@example.com', status: true, createTime: '2024-01-01' },
  { id: 2, serial: 2, username: '李四', roles: 'user', phone: '13800138002', email: 'lisi@example.com', status: true, createTime: '2024-01-02' },
  { id: 3, serial: 3, username: '王五', roles: 'user', phone: '13800138003', email: 'wangwu@example.com', status: false, createTime: '2024-01-03' },
  { id: 4, serial: 4, username: '赵六', roles: 'admin', phone: '13800138004', email: 'zhaoliu@example.com', status: true, createTime: '2024-01-04' },
  { id: 5, serial: 5, username: '孙七', roles: 'user', phone: '13800138005', email: 'sunqi@example.com', status: true, createTime: '2024-01-05' },
  { id: 6, serial: 6, username: '周八', roles: 'user', phone: '13800138006', email: 'zhouba@example.com', status: true, createTime: '2024-01-06' },
  { id: 7, serial: 7, username: '吴九', roles: 'admin', phone: '13800138007', email: 'wujiu@example.com', status: false, createTime: '2024-01-07' },
  { id: 8, serial: 8, username: '郑十', roles: 'user', phone: '13800138008', email: 'zhengshi@example.com', status: true, createTime: '2024-01-08' },
  { id: 9, serial: 9, username: '刘一', roles: 'user', phone: '13800138009', email: 'liuyi@example.com', status: true, createTime: '2024-01-09' },
  { id: 10, serial: 10, username: '陈二', roles: 'admin', phone: '13800138010', email: 'chener@example.com', status: true, createTime: '2024-01-10' },
  { id: 11, serial: 11, username: '杨三', roles: 'user', phone: '13800138011', email: 'yangsan@example.com', status: false, createTime: '2024-01-11' },
  { id: 12, serial: 12, username: '黄四', roles: 'user', phone: '13800138012', email: 'huangsi@example.com', status: true, createTime: '2024-01-12' },
  { id: 13, serial: 13, username: '朱五', roles: 'admin', phone: '13800138013', email: 'zhuwu@example.com', status: true, createTime: '2024-01-13' },
  { id: 14, serial: 14, username: '林六', roles: 'user', phone: '13800138014', email: 'linliu@example.com', status: true, createTime: '2024-01-14' },
  { id: 15, serial: 15, username: '何七', roles: 'user', phone: '13800138015', email: 'heqi@example.com', status: false, createTime: '2024-01-15' }
]

// 表格数据
const tableData = ref<TableData[]>(cloneDeep(localTableData))

// #region 增
const DEFAULT_FORM_DATA = {
  id: undefined,
  username: "",
  password: ""
}

const dialogVisible = ref<boolean>(false)

const formRef = useTemplateRef("formRef")

const formData = ref(cloneDeep(DEFAULT_FORM_DATA))

const formRules: FormRules<any> = {
  username: [{ required: true, trigger: "blur", message: "请输入用户名" }],
  password: [{ required: true, trigger: "blur", message: "请输入密码" }]
}

function handleCreateOrUpdate() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      ElMessage.error("表单校验不通过")
      return
    }
    ElMessage.success("操作成功")
    dialogVisible.value = false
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
    ElMessage.success("删除成功")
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
  username: "",
  phone: ""
})

function handleSearch() {
  console.log('搜索功能')
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// 更新序号
function updateSerialNumbers() {
  tableData.value.forEach((item, index) => {
    item.serial = index + 1
  })
}


// 使用 Sortable.js 实现表格拖拽排序
const tableRef = ref<any>(null)

function initDragSort() {
  nextTick(() => {
    if (tableRef.value) {
      const tbody = tableRef.value.$el.querySelector('.el-table__body-wrapper tbody')
      if (tbody) {
        new Sortable(tbody, {
          animation: 150,
          onEnd: (evt) => {
            // 重新排序数据
            const item = tableData.value.splice(evt.oldIndex!, 1)[0]
            tableData.value.splice(evt.newIndex!, 0, item)
            updateSerialNumbers()
            ElMessage.success('排序已更新')
          }
        })
      }
    }
  })
}

// 组件挂载后初始化拖拽
onMounted(() => {
  initDragSort()
})
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="本地模拟数据，共15条用户信息，支持拖拽排序"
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
            <el-button type="primary" :icon="RefreshRight" circle />
          </el-tooltip>
        </div>
      </div>
      <div class="table-wrapper">
        <el-table ref="tableRef" :data="tableData" border stripe style="width: 100%">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="serial" label="序号" align="center" />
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

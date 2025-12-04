<script lang="ts" setup>
import type { FormRules } from "element-plus"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, Download, Refresh, RefreshRight, Search, Setting } from "@element-plus/icons-vue"
import { cloneDeep } from "lodash-es"

// 模拟用户数据
interface TableData {
  id: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
  permissions?: number[] // 用户的自定义权限
}

// 权限树节点类型
interface PermissionNode {
  id: number
  label: string
  children?: PermissionNode[]
}

// 角色权限映射
const rolePermissions: Record<string, number[]> = {
  admin: [1, 11, 111, 112, 113, 114, 12, 121, 122, 13, 131, 132],
  editor: [111, 112, 113],
  user: [111, 121, 131]
}

// 权限树数据
const permissionTreeData: PermissionNode[] = [
  {
    id: 1,
    label: '系统管理',
    children: [
      {
        id: 11,
        label: '用户管理',
        children: [
          { id: 111, label: '查看' },
          { id: 112, label: '新增' },
          { id: 113, label: '修改' },
          { id: 114, label: '删除' }
        ]
      },
      {
        id: 12,
        label: '角色管理',
        children: [
          { id: 121, label: '查看' },
          { id: 122, label: '分配权限' }
        ]
      },
      {
        id: 13,
        label: '审计日志',
        children: [
          { id: 131, label: '查看' },
          { id: 132, label: '导出' }
        ]
      }
    ]
  }
]

defineOptions({
  // 命名当前组件
  name: "ElementPlus"
})

const loading = ref<boolean>(false)

const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 模拟用户数据
const mockTableData: TableData[] = [
  { id: 1, username: 'admin', roles: 'admin', phone: '13800138001', email: 'admin@example.com', status: true, createTime: '2023-01-01 10:00:00' },
  { id: 2, username: 'editor1', roles: 'editor', phone: '13800138002', email: 'editor1@example.com', status: true, createTime: '2023-01-02 10:00:00' },
  { id: 3, username: 'user1', roles: 'user', phone: '13800138003', email: 'user1@example.com', status: true, createTime: '2023-01-03 10:00:00' },
  { id: 4, username: 'editor2', roles: 'editor', phone: '13800138004', email: 'editor2@example.com', status: false, createTime: '2023-01-04 10:00:00' },
  { id: 5, username: 'user2', roles: 'user', phone: '13800138005', email: 'user2@example.com', status: true, createTime: '2023-01-05 10:00:00' },
  { id: 6, username: 'user3', roles: 'user', phone: '13800138006', email: 'user3@example.com', status: true, createTime: '2023-01-06 10:00:00' }
]

const tableData = ref<TableData[]>(mockTableData)

// 权限分配面板相关
const permissionDrawerVisible = ref<boolean>(false)
const selectedUser = ref<TableData | null>(null)
const checkedPermissions = ref<number[]>([])
const defaultCheckedPermissions = ref<number[]>([])

// 打开权限分配面板
function openPermissionDrawer(row: TableData) {
  selectedUser.value = row
  // 优先使用用户自己的权限，如果没有则使用角色默认权限
  if (row.permissions && row.permissions.length > 0) {
    checkedPermissions.value = [...row.permissions]
  } else {
    checkedPermissions.value = rolePermissions[row.roles as keyof typeof rolePermissions] || []
  }
  permissionDrawerVisible.value = true
}

// 保存权限配置
function savePermissions() {
  if (!selectedUser.value) return
  
  // 输出选中的所有节点ID（包括半选状态的父节点）
  console.log('选中的权限ID:', checkedPermissions.value)
  
  // 保存权限到用户数据
  const userIndex = tableData.value.findIndex(user => user.id === selectedUser.value!.id)
  if (userIndex !== -1) {
    tableData.value[userIndex].permissions = [...checkedPermissions.value]
    console.log('用户权限已保存:', tableData.value[userIndex].username, tableData.value[userIndex].permissions)
  }
  
  // 提示成功
  ElMessage.success('用户权限分配成功')
  
  // 关闭面板
  permissionDrawerVisible.value = false
}

// 关闭权限分配面板
function closePermissionDrawer() {
  permissionDrawerVisible.value = false
  selectedUser.value = null
  checkedPermissions.value = []
  defaultCheckedPermissions.value = []
}
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="使用本地模拟数据，包含Admin、Editor、User三种角色用户，支持权限分配功能演示"
      show-icon
    />
    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <div>
          <el-button type="primary" :icon="CirclePlus">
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
        <el-table :data="tableData">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="username" label="用户名" align="center" />
          <el-table-column prop="roles" label="角色" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.roles === 'admin'" type="primary" effect="plain" disable-transitions>
                Admin
              </el-tag>
              <el-tag v-else-if="scope.row.roles === 'editor'" type="warning" effect="plain" disable-transitions>
                Editor
              </el-tag>
              <el-tag v-else type="info" effect="plain" disable-transitions>
                User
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
          <el-table-column fixed="right" label="操作" width="200" align="center">
            <template #default="scope">
              <el-button type="primary" text bg size="small">
                修改
              </el-button>
              <el-button type="danger" text bg size="small">
                删除
              </el-button>
              <el-button type="info" text bg size="small" :icon="Setting" @click="openPermissionDrawer(scope.row)">
                分配权限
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
          :total="tableData.length"
          :page-size="paginationData.pageSize"
          :current-page="paginationData.currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    <!-- 权限分配抽屉 -->
    <el-drawer
      v-model="permissionDrawerVisible"
      title="分配用户权限"
      direction="rtl"
      width="400px"
      @close="closePermissionDrawer"
    >
      <div v-if="selectedUser" class="permission-drawer-content">
        <div class="user-info">
          <h3>用户信息</h3>
          <p>用户名：{{ selectedUser.username }}</p>
          <p>角色：{{ selectedUser.roles }}</p>
        </div>
        <div class="permission-tree">
          <h3>权限设置</h3>
          <el-tree
            :data="permissionTreeData"
            show-checkbox
            node-key="id"
            :default-checked-keys="defaultCheckedPermissions"
            :checked-keys="checkedPermissions"
            @check-change="(data, checked, indeterminate) => {}"
            @check="(data, node) => { checkedPermissions.value = node.checkedKeys as number[] }"
            class="tree-wrapper"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="closePermissionDrawer">
          取消
        </el-button>
        <el-button type="primary" @click="savePermissions">
          保存配置
        </el-button>
      </template>
    </el-drawer>
  </div>
</template>

<style lang="scss" scoped>
.el-alert {
  margin-bottom: 20px;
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

.permission-drawer-content {
  padding: 20px 0;
}

.user-info {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
  h3 {
    margin-bottom: 15px;
    font-size: 16px;
    font-weight: 600;
  }
  p {
    margin-bottom: 5px;
    font-size: 14px;
    color: #606266;
  }
}

.permission-tree {
  h3 {
    margin-bottom: 15px;
    font-size: 16px;
    font-weight: 600;
  }
  .tree-wrapper {
    max-height: 400px;
    overflow-y: auto;
  }
}
</style>

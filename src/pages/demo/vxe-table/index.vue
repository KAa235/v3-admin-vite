<script lang="ts" setup>
import type { TableResponseData } from "@@/apis/tables/type"
import type { ElMessageBoxOptions } from "element-plus"
import type { VxeFormInstance, VxeFormProps, VxeGridInstance, VxeGridProps, VxeModalInstance, VxeModalProps } from "vxe-table"
import { deleteTableDataApi, getTableDataApi } from "@@/apis/tables"
import { Plus } from "@element-plus/icons-vue"

defineOptions({
  // 命名当前组件
  name: "VxeTable"
})

// #region vxe-grid
interface RowMeta {
  id?: number
  username: string
  roles: string
  phone: string
  email: string
  status: boolean
  createTime: string
  avatar?: string
  /** vxe-table 自动添加上去的属性 */
  _VXE_ID?: string
}

const xGridDom = useTemplateRef<VxeGridInstance>("xGridDom")

const xGridOpt: VxeGridProps = reactive({
  loading: true,
  autoResize: true,
  /** 分页配置项 */
  pagerConfig: {
    align: "right"
  },
  /** 表单配置项 */
  formConfig: {
    items: [
      {
        field: "username",
        itemRender: {
          name: "VxeInput",
          props: {
            placeholder: "用户名",
            clearable: true
          }
        }
      },
      {
        field: "roles",
        itemRender: {
          name: "VxeSelect",
          props: {
            placeholder: "角色",
            multiple: true,
            clearable: true,
            options: [
              { label: "admin", value: "admin" },
              { label: "user", value: "user" },
              { label: "editor", value: "editor" }
            ]
          }
        }
      },
      {
        field: "createTime",
        itemRender: {
          name: "VxeDatePicker",
          props: {
            placeholder: "创建时间",
            type: "daterange",
            rangeSeparator: "至",
            startPlaceholder: "开始日期",
            endPlaceholder: "结束日期",
            format: "YYYY-MM-DD HH:mm:ss",
            valueFormat: "YYYY-MM-DD HH:mm:ss",
            clearable: true
          }
        }
      },
      {
        itemRender: {
          name: "VxeButtonGroup",
          options: [
            {
              type: "submit",
              content: "查询",
              status: "primary",
              icon: "vxe-icon-search"
            },
            {
              type: "reset",
              content: "重置",
              icon: "vxe-icon-refresh"
            }
          ]
        }
      }
    ]
  },
  /** 工具栏配置 */
  toolbarConfig: {
    refresh: true,
    custom: true,
    slots: {
      buttons: "toolbar-btns"
    }
  },
  /** 自定义列配置项 */
  customConfig: {
    /** 是否允许列选中  */
    checkMethod: ({ column }) => !["username"].includes(column.field)
  },
  /** 列配置 */
  columns: [
    {
      type: "checkbox",
      width: "50px"
    },
    {
      field: "avatar",
      title: "头像",
      width: "100px",
      align: "center",
      slots: {
        default: "avatar-column"
      }
    },
    {
      field: "username",
      title: "用户名"
    },
    {
      field: "roles",
      title: "角色",
      slots: {
        default: "role-column"
      }
    },
    {
      field: "phone",
      title: "手机号"
    },
    {
      field: "email",
      title: "邮箱"
    },
    {
      field: "status",
      title: "状态",
      slots: {
        default: "status-column"
      }
    },
    {
      field: "createTime",
      title: "创建时间"
    },
    {
      title: "操作",
      width: "150px",
      fixed: "right",
      showOverflow: false,
      slots: {
        default: "row-operate"
      }
    }
  ],
  /** 数据代理配置项（基于 Promise API） */
  proxyConfig: {
    /** 启用动态序号代理 */
    seq: true,
    /** 是否代理表单 */
    form: true,
    /** 是否自动加载，默认为 true */
    autoLoad: true,
    props: {
      total: "total"
    },
    ajax: {
      query: ({ page, form }) => {
        xGridOpt.loading = true
        crudStore.clearTable()
        return new Promise((resolve) => {
          let total = 0
          let result: RowMeta[] = []
          // 加载数据
          const callback = (res: TableResponseData) => {
            if (res?.data) {
              // 总数
              total = res.data.total
              // 列表数据
              result = res.data.list
            }
            xGridOpt.loading = false
            // 返回值有格式要求，详情见 vxe-table 官方文档
            resolve({ total, result })
          }
          // 接口需要的参数
          const params = {
            username: form.username || "",
            roles: form.roles || [],
            createTime: form.createTime || [],
            size: page.pageSize,
            currentPage: page.currentPage
          }
          // 调用接口
          getTableDataApi(params).then(callback).catch(callback)
        })
      }
    }
  }
})
// #endregion

// #region vxe-modal
const xModalDom = useTemplateRef<VxeModalInstance>("xModalDom")

const xModalOpt: VxeModalProps = reactive({
  title: "",
  showClose: true,
  escClosable: true,
  maskClosable: true,
  beforeHideMethod: () => {
    xFormDom.value?.clearValidate()
    return Promise.resolve()
  }
})
// #endregion

// #region vxe-form
const xFormDom = useTemplateRef<VxeFormInstance>("xFormDom")

const xFormOpt: VxeFormProps = reactive({
  span: 24,
  titleWidth: "100px",
  loading: false,
  /** 是否显示标题冒号 */
  titleColon: false,
  /** 表单数据 */
  data: {
    username: "",
    password: "",
    roles: "user",
    phone: "",
    email: "",
    status: true,
    avatar: ""
  },
  /** 项列表 */
  items: [
    {
      field: "username",
      title: "用户名",
      itemRender: {
        name: "$input",
        props: {
          placeholder: "请输入"
        }
      }
    },
    {
      field: "password",
      title: "密码",
      itemRender: {
        name: "$input",
        props: {
          placeholder: "请输入",
          showPassword: true
        }
      },
      visibleMethod: () => !crudStore.isUpdate
    },
    {
      field: "roles",
      title: "角色",
      itemRender: {
        name: "$select",
        props: {
          placeholder: "请选择",
          options: [
            { label: "admin", value: "admin" },
            { label: "user", value: "user" },
            { label: "editor", value: "editor" }
          ]
        }
      }
    },
    {
      field: "phone",
      title: "手机号",
      itemRender: {
        name: "$input",
        props: {
          placeholder: "请输入"
        }
      }
    },
    {
      field: "email",
      title: "邮箱",
      itemRender: {
        name: "$input",
        props: {
          placeholder: "请输入"
        }
      }
    },
    {
      field: "status",
      title: "状态",
      itemRender: {
        name: "$switch",
        props: {
          activeText: "启用",
          inactiveText: "禁用"
        }
      }
    },
    {
      field: "avatar",
      title: "头像",
      itemRender: {
        name: "$upload",
        props: {
          action: "#",
          showFileList: false,
          accept: "image/*",
          httpRequest: (options: { file: File }) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              xFormOpt.data.avatar = e.target?.result as string
            }
            reader.readAsDataURL(options.file)
          }
        }
      }
    },
    {
      align: "right",
      itemRender: {
        name: "$buttons",
        children: [
          {
            props: {
              content: "取消"
            },
            events: {
              click: () => xModalDom.value?.close()
            }
          },
          {
            props: {
              type: "submit",
              content: "确定",
              status: "primary"
            },
            events: {
              click: () => crudStore.onSubmitForm()
            }
          }
        ]
      }
    }
  ],
  /** 校验规则 */
  rules: {
    username: [
      {
        required: true,
        validator: ({ itemValue }) => {
          switch (true) {
            case !itemValue:
              return new Error("请输入用户名")
            case !itemValue.trim():
              return new Error("空格无效")
            case itemValue.includes('admin'):
              return new Error("用户名不能包含'admin'字符")
          }
        }
      }
    ],
    password: [
      {
        required: true,
        validator: ({ itemValue }) => {
          switch (true) {
            case !itemValue:
              return new Error("请输入密码")
            case !itemValue.trim():
              return new Error("空格无效")
            case itemValue.length < 11:
              return new Error("密码长度不少于 11 个字符")
            case !/[A-Z]/.test(itemValue):
              return new Error("密码必须包含大写英文字母")
            case !/[0-9]/.test(itemValue):
              return new Error("密码必须包含数字")
            case !/[!@#$%^&*(),.?":{}|<>]/.test(itemValue):
              return new Error("密码必须包含特殊字符")
          }
        }
      }
    ],
    phone: [
      {
        validator: ({ itemValue }) => {
          if (itemValue && !/^1[3-9]\d{9}$/.test(itemValue)) {
            return new Error("请输入正确的手机号")
          }
        }
      }
    ],
    email: [
      {
        validator: ({ itemValue }) => {
          if (itemValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(itemValue)) {
            return new Error("请输入正确的邮箱地址")
          }
        }
      }
    ]
  }
})
// #endregion

// #region 增删改查
const crudStore = reactive({
  /** 表单类型，true 表示修改，false 表示新增 */
  isUpdate: true,
  /** 加载表格数据 */
  commitQuery: () => xGridDom.value?.commitProxy("query"),
  /** 清空表格数据 */
  clearTable: () => xGridDom.value?.reloadData([]),
  /** 点击显示弹窗 */
  onShowModal: (row?: RowMeta) => {
    if (row) {
      crudStore.isUpdate = true
      xModalOpt.title = "修改用户"
      // 赋值
      xFormOpt.data.username = row.username
    } else {
      crudStore.isUpdate = false
      xModalOpt.title = "新增用户"
    }
    // 禁用表单项
    const props = xFormOpt.items?.[0]?.itemRender?.props
    props && (props.disabled = crudStore.isUpdate)
    xModalDom.value?.open()
    nextTick(() => {
      !crudStore.isUpdate && xFormDom.value?.reset()
      xFormDom.value?.clearValidate()
    })
  },
  /** 确定并保存 */
  onSubmitForm: () => {
    if (xFormOpt.loading) return
    xFormDom.value?.validate((errMap) => {
      if (errMap) return
      xFormOpt.loading = true
      const callback = () => {
        xFormOpt.loading = false
        xModalDom.value?.close()
        ElMessage.success("操作成功")
        !crudStore.isUpdate && crudStore.afterInsert()
        crudStore.commitQuery()
      }
      if (crudStore.isUpdate) {
        // 模拟调用修改接口成功
        setTimeout(() => callback(), 1000)
      } else {
        // 模拟调用新增接口成功
        setTimeout(() => callback(), 1000)
      }
    })
  },
  /** 新增后是否跳入最后一页 */
  afterInsert: () => {
    const pager = xGridDom.value?.getProxyInfo()?.pager
    if (pager) {
      const currentTotal = pager.currentPage * pager.pageSize
      if (currentTotal === pager.total) {
        ++pager.currentPage
      }
    }
  },
  /** 删除 */
  onDelete: (row: RowMeta) => {
    const tip = `确定 <strong style="color: var(--el-color-danger);"> 删除 </strong> 用户 <strong style="color: var(--el-color-primary);"> ${row.username} </strong> ？`
    const config: ElMessageBoxOptions = {
      type: "warning",
      showClose: true,
      closeOnClickModal: true,
      closeOnPressEscape: true,
      cancelButtonText: "取消",
      confirmButtonText: "确定",
      dangerouslyUseHTMLString: true
    }
    ElMessageBox.confirm(tip, "提示", config).then(() => {
      if (row.id !== undefined) {
        deleteTableDataApi(row.id).then(() => {
          ElMessage.success("删除成功")
          crudStore.afterDelete()
          crudStore.commitQuery()
        })
      }
    })
  },
  /** 删除后是否返回上一页 */
  afterDelete: () => {
    const tableData: RowMeta[] = xGridDom.value!.getData()
    const pager = xGridDom.value?.getProxyInfo()?.pager
    if (pager && pager.currentPage > 1 && tableData.length === 1) {
      --pager.currentPage
    }
  },
  /** 更多自定义方法 */
  moreFn: () => {}
})
// #endregion
</script>

<template>
  <div class="app-container">
    <el-alert
      title="数据来源"
      type="success"
      description="由 Apifox 提供在线 Mock，数据不具备真实性，仅供简单的 CRUD 操作演示"
      show-icon
    />
    <el-alert
      title="注意"
      type="warning"
      description="当前示例对应的 Vxe Table 版本最高兼容到 4.6.25"
      show-icon
    />
    <!-- 表格 -->
    <vxe-grid ref="xGridDom" v-bind="xGridOpt">
      <!-- 左侧按钮列表 -->
      <template #toolbar-btns>
        <vxe-button status="primary" icon="vxe-icon-add" @click="crudStore.onShowModal()">
          新增用户
        </vxe-button>
        <vxe-button status="danger" icon="vxe-icon-delete">
          批量删除
        </vxe-button>
      </template>
      <!-- 角色列 -->
      <template #avatar-column="{ row }">
        <img v-if="row.avatar" :src="row.avatar" class="table-avatar">
        <el-icon v-else class="avatar-placeholder">
          <User />
        </el-icon>
      </template>
      <template #role-column="{ row, column }">
        <el-tag
          :type="row[column.field] === 'admin' ? 'primary' : 'warning'"
          effect="plain"
        >
          {{ row[column.field] }}
        </el-tag>
      </template>
      <!-- 状态列 -->
      <template #status-column="{ row, column }">
        <el-tag
          :type="row[column.field] ? 'success' : 'danger'"
          effect="plain"
        >
          {{ row[column.field] ? "启用" : "禁用" }}
        </el-tag>
      </template>
      <!-- 操作 -->
      <template #row-operate="{ row }">
        <el-button link type="primary" @click="crudStore.onShowModal(row)">
          修改
        </el-button>
        <el-button link type="danger" @click="crudStore.onDelete(row)">
          删除
        </el-button>
      </template>
    </vxe-grid>
    <!-- 弹窗 -->
    <vxe-modal ref="xModalDom" v-bind="xModalOpt">
      <!-- 表单 -->
      <vxe-form ref="xFormDom" v-bind="xFormOpt" />
    </vxe-modal>
  </div>
</template>

<style lang="scss" scoped>
.el-alert {
  margin-bottom: 20px;
}

// 表格头像样式
.table-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 40px;
  color: #d9d9d9;
}

// 头像上传样式
.avatar-uploader {
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-uploader-icon {
  font-size: 100px;
  color: #d9d9d9;
}
</style>

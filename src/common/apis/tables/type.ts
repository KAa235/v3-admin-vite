export interface CreateOrUpdateTableRequestData {
  id?: number
  username: string
  password?: string
}

export interface TableRequestData {
  /** 当前页码 */
  currentPage: number
  /** 查询条数 */
  size: number
  /** 查询参数：用户名 */
  username?: string
  /** 查询参数：手机号 */
  phone?: string
}

export interface TableData {
  id: number
  username: string
  gender?: string
  roles: string
  phone?: string
  email?: string
  status: boolean
  address?: string
  createTime: string
}

export type TableResponseData = ApiResponseData<{
  list: TableData[]
  total: number
}>

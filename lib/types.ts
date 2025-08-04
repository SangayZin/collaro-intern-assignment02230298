export interface CustomSize {
  chest: number // in inches
  waist: number // in inches
  hips: number // in inches
}

export interface OrderItem {
  orderItemId: string
  itemName: string
  category: string
  price: number
  customSize: CustomSize
}

export interface Order {
  orderId: string
  orderDate: string // ISO_8601_date_string
  totalAmount: number
  items: OrderItem[]
}

export interface Customer {
  id: string
  name: string
  email: string
  status: "active" | "churned" | "prospect"
  revenue: number
  createdAt: string
  orderCount: number
  lastOrderDate: string | null
}

export interface CustomerWithOrders extends Customer {
  orders: Order[]
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface CustomerFilters {
  page?: number
  limit?: number
  sortBy?: keyof Customer
  order?: "asc" | "desc"
  search?: string
}

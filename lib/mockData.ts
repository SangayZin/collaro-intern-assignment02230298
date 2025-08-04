import type { Customer, Order, OrderItem, CustomSize, CustomerWithOrders } from "./types"

// Mock data generators
const categories = ["Jackets", "Trousers", "Dresses", "Shirts", "Blazers", "Coats"]
const itemNames = [
  "Bespoke Linen Blazer",
  "Silk Trousers",
  "Wool Dress",
  "Cotton Shirt",
  "Cashmere Coat",
  "Velvet Jacket",
  "Satin Dress",
  "Linen Shirt",
  "Tweed Blazer",
  "Silk Blouse",
  "Wool Trousers",
  "Cotton Dress",
]

const firstNames = ["John", "Jane", "Michael", "Sarah", "David", "Emily", "Robert", "Lisa", "James", "Maria"]
const lastNames = [
  "Smith",
  "Johnson",
  "Williams",
  "Brown",
  "Jones",
  "Garcia",
  "Miller",
  "Davis",
  "Rodriguez",
  "Martinez",
]

function generateRandomId(): string {
  return Math.random().toString(36).substr(2, 9)
}

function generateCustomSize(): CustomSize {
  return {
    chest: Math.floor(Math.random() * 20) + 32, // 32-52 inches
    waist: Math.floor(Math.random() * 16) + 28, // 28-44 inches
    hips: Math.floor(Math.random() * 18) + 34, // 34-52 inches
  }
}

function generateOrderItem(): OrderItem {
  const category = categories[Math.floor(Math.random() * categories.length)]
  const itemName = itemNames[Math.floor(Math.random() * itemNames.length)]

  return {
    orderItemId: generateRandomId(),
    itemName,
    category,
    price: Math.floor(Math.random() * 800) + 200, // $200-$1000
    customSize: generateCustomSize(),
  }
}

function generateOrder(): Order {
  const itemCount = Math.floor(Math.random() * 4) + 1 // 1-4 items per order
  const items = Array.from({ length: itemCount }, generateOrderItem)
  const totalAmount = items.reduce((sum, item) => sum + item.price, 0)

  return {
    orderId: generateRandomId(),
    orderDate: new Date(
      Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
    ).toISOString(),
    totalAmount,
    items,
  }
}

function generateCustomer(): CustomerWithOrders {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
  const name = `${firstName} ${lastName}`
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`

  const orderCount = Math.floor(Math.random() * 10) + 1 // 1-10 orders
  const orders = Array.from({ length: orderCount }, generateOrder)

  // Sort orders by date (newest first)
  orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())

  const revenue = orders.reduce((sum, order) => sum + order.totalAmount, 0)
  const lastOrderDate = orders.length > 0 ? orders[0].orderDate : null

  const statuses: ("active" | "churned" | "prospect")[] = ["active", "churned", "prospect"]
  const status = statuses[Math.floor(Math.random() * statuses.length)]

  return {
    id: generateRandomId(),
    name,
    email,
    status,
    revenue,
    createdAt: new Date(
      Date.now() - Math.floor(Math.random() * 730 * 24 * 60 * 60 * 1000), // Random date within last 2 years
    ).toISOString(),
    orderCount,
    lastOrderDate,
    orders,
  }
}

// Generate mock customers
export const mockCustomers: CustomerWithOrders[] = Array.from({ length: 100 }, generateCustomer)

// Helper function to get customer summary (without orders)
export function getCustomerSummary(customer: CustomerWithOrders): Customer {
  const { orders, ...summary } = customer
  return summary
}

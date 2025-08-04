import { type NextRequest, NextResponse } from "next/server"
import { mockCustomers, getCustomerSummary } from "@/lib/mockData"
import type { Customer, PaginatedResponse, CustomerFilters } from "@/lib/types"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const filters: CustomerFilters = {
    page: Number.parseInt(searchParams.get("page") || "1"),
    limit: Number.parseInt(searchParams.get("limit") || "10"),
    sortBy: (searchParams.get("sortBy") as keyof Customer) || "name",
    order: (searchParams.get("order") as "asc" | "desc") || "asc",
    search: searchParams.get("search") || "",
  }

  // Convert to customer summaries (without orders)
  let customers = mockCustomers.map(getCustomerSummary)

  // Apply search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    customers = customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchLower) || customer.email.toLowerCase().includes(searchLower),
    )
  }

  // Apply sorting
  customers.sort((a, b) => {
    const aValue = a[filters.sortBy!]
    const bValue = b[filters.sortBy!]

    let comparison = 0
    if (aValue < bValue) comparison = -1
    if (aValue > bValue) comparison = 1

    return filters.order === "desc" ? -comparison : comparison
  })

  // Apply pagination
  const total = customers.length
  const totalPages = Math.ceil(total / filters.limit!)
  const startIndex = (filters.page! - 1) * filters.limit!
  const endIndex = startIndex + filters.limit!
  const paginatedCustomers = customers.slice(startIndex, endIndex)

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  const response: PaginatedResponse<Customer> = {
    data: paginatedCustomers,
    total,
    page: filters.page!,
    limit: filters.limit!,
    totalPages,
  }

  return NextResponse.json(response)
}

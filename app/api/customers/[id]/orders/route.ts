import { type NextRequest, NextResponse } from "next/server"
import { mockCustomers } from "@/lib/mockData"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const customerId = params.id

  // Find customer by ID
  const customer = mockCustomers.find((c) => c.id === customerId)

  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 })
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  // Randomly simulate an error for testing (5% chance)
  if (Math.random() < 0.05) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }

  return NextResponse.json(customer.orders)
}

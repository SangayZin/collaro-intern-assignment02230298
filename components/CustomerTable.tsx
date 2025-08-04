"use client"

import React, { useState, useEffect, useCallback } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  TextField,
  Box,
  Typography,
  CircularProgress,
  Chip,
  IconButton,
  Collapse,
  Alert,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material"
import { KeyboardArrowDown, KeyboardArrowRight, Edit, Save, Cancel, Search } from "@mui/icons-material"
import type { Customer, Order, PaginatedResponse } from "@/lib/types"
import { OrdersTable } from "./OrdersTable"

interface ExpandedRowState {
  [customerId: string]: {
    isExpanded: boolean
    orders: Order[] | null
    loading: boolean
    error: string | null
  }
}

interface EditingState {
  [customerId: string]: {
    isEditing: boolean
    editedStatus: Customer["status"]
  }
}

export function CustomerTable() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [orderBy, setOrderBy] = useState<keyof Customer>("name")
  const [order, setOrder] = useState<"asc" | "desc">("asc")
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [expandedRows, setExpandedRows] = useState<ExpandedRowState>({})
  const [editingRows, setEditingRows] = useState<EditingState>({})

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: (page + 1).toString(),
        limit: rowsPerPage.toString(),
        sortBy: orderBy,
        order,
        ...(search && { search }),
      })

      const response = await fetch(`/api/customers?${params}`)
      const data: PaginatedResponse<Customer> = await response.json()

      setCustomers(data.data)
      setTotal(data.total)
    } catch (error) {
      console.error("Failed to fetch customers:", error)
    } finally {
      setLoading(false)
    }
  }, [page, rowsPerPage, orderBy, order, search])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  const handleSort = (property: keyof Customer) => {
    const isAsc = orderBy === property && order === "asc"
    setOrder(isAsc ? "desc" : "asc")
    setOrderBy(property)
    setPage(0)
  }

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(0)
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSearch()
    }
  }

  const toggleRow = async (customerId: string) => {
    const currentState = expandedRows[customerId]

    if (!currentState?.isExpanded) {
      // Expanding row - fetch orders if not already loaded
      setExpandedRows((prev) => ({
        ...prev,
        [customerId]: {
          isExpanded: true,
          orders: currentState?.orders || null,
          loading: !currentState?.orders,
          error: null,
        },
      }))

      if (!currentState?.orders) {
        try {
          const response = await fetch(`/api/customers/${customerId}/orders`)
          if (!response.ok) {
            throw new Error("Failed to fetch orders")
          }
          const orders: Order[] = await response.json()

          setExpandedRows((prev) => ({
            ...prev,
            [customerId]: {
              ...prev[customerId],
              orders,
              loading: false,
            },
          }))
        } catch (error) {
          setExpandedRows((prev) => ({
            ...prev,
            [customerId]: {
              ...prev[customerId],
              loading: false,
              error: "Failed to load orders. Please try again.",
            },
          }))
        }
      }
    } else {
      // Collapsing row
      setExpandedRows((prev) => ({
        ...prev,
        [customerId]: {
          ...prev[customerId],
          isExpanded: false,
        },
      }))
    }
  }

  const startEditing = (customerId: string, currentStatus: Customer["status"]) => {
    setEditingRows((prev) => ({
      ...prev,
      [customerId]: {
        isEditing: true,
        editedStatus: currentStatus,
      },
    }))
  }

  const cancelEditing = (customerId: string) => {
    setEditingRows((prev) => {
      const { [customerId]: removed, ...rest } = prev
      return rest
    })
  }

  const saveStatus = (customerId: string) => {
    const editState = editingRows[customerId]
    if (editState) {
      console.log("Saving customer status:", {
        customerId,
        newStatus: editState.editedStatus,
      })

      // Update local state
      setCustomers((prev) =>
        prev.map((customer) =>
          customer.id === customerId ? { ...customer, status: editState.editedStatus } : customer,
        ),
      )

      cancelEditing(customerId)
    }
  }

  const handleStatusChange = (customerId: string, newStatus: Customer["status"]) => {
    setEditingRows((prev) => ({
      ...prev,
      [customerId]: {
        ...prev[customerId],
        editedStatus: newStatus,
      },
    }))
  }

  const getStatusColor = (status: Customer["status"]) => {
    switch (status) {
      case "active":
        return "success"
      case "churned":
        return "error"
      case "prospect":
        return "warning"
      default:
        return "default"
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never"
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ mb: 3, display: "flex", gap: 2, alignItems: "center" }}>
        <TextField
          placeholder="Search customers..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={handleKeyPress}
          size="small"
          sx={{ minWidth: 300 }}
        />
        <IconButton onClick={handleSearch} color="primary">
          <Search />
        </IconButton>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width={50} />
              <TableCell>
                <TableSortLabel
                  active={orderBy === "name"}
                  direction={orderBy === "name" ? order : "asc"}
                  onClick={() => handleSort("name")}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Email</TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={orderBy === "orderCount"}
                  direction={orderBy === "orderCount" ? order : "asc"}
                  onClick={() => handleSort("orderCount")}
                >
                  Order Count
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={orderBy === "revenue"}
                  direction={orderBy === "revenue" ? order : "asc"}
                  onClick={() => handleSort("revenue")}
                >
                  Total Revenue
                </TableSortLabel>
              </TableCell>
              <TableCell>Last Order</TableCell>
              <TableCell width={100}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    No customers found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => {
                const expandedState = expandedRows[customer.id]
                const editState = editingRows[customer.id]

                return (
                  <React.Fragment key={customer.id}>
                    <TableRow hover>
                      <TableCell>
                        <IconButton size="small" onClick={() => toggleRow(customer.id)}>
                          {expandedState?.isExpanded ? <KeyboardArrowDown /> : <KeyboardArrowRight />}
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {customer.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {editState?.isEditing ? (
                          <FormControl size="small" sx={{ minWidth: 100 }}>
                            <Select
                              value={editState.editedStatus}
                              onChange={(e) => handleStatusChange(customer.id, e.target.value as Customer["status"])}
                            >
                              <MenuItem value="active">Active</MenuItem>
                              <MenuItem value="churned">Churned</MenuItem>
                              <MenuItem value="prospect">Prospect</MenuItem>
                            </Select>
                          </FormControl>
                        ) : (
                          <Chip label={customer.status} color={getStatusColor(customer.status)} size="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {customer.email}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">{customer.orderCount}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {formatCurrency(customer.revenue)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(customer.lastOrderDate)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {editState?.isEditing ? (
                          <Box sx={{ display: "flex", gap: 0.5 }}>
                            <IconButton size="small" onClick={() => saveStatus(customer.id)} color="primary">
                              <Save fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => cancelEditing(customer.id)} color="secondary">
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <IconButton size="small" onClick={() => startEditing(customer.id, customer.status)}>
                            <Edit fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={8} sx={{ py: 0, border: 0 }}>
                        <Collapse in={expandedState?.isExpanded} timeout="auto" unmountOnExit>
                          <Box sx={{ margin: 2 }}>
                            {expandedState?.loading ? (
                              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                                <CircularProgress size={24} />
                              </Box>
                            ) : expandedState?.error ? (
                              <Alert severity="error" sx={{ mb: 2 }}>
                                {expandedState.error}
                              </Alert>
                            ) : expandedState?.orders ? (
                              <OrdersTable orders={expandedState.orders} />
                            ) : null}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={total}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
  )
}

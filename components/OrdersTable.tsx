"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Stack,
  IconButton,
  TextField,
} from "@mui/material"
import { Edit, Save, Cancel } from "@mui/icons-material"
import type { Order, OrderItem, CustomSize } from "@/lib/types"

interface EditingState {
  [orderItemId: string]: {
    isEditing: boolean
    editedSize: CustomSize
  }
}

interface OrdersTableProps {
  orders: Order[]
}

export function OrdersTable({ orders }: OrdersTableProps) {
  const [editingItems, setEditingItems] = useState<EditingState>({})

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatSize = (size: CustomSize) => {
    return `${size.chest}/${size.waist}/${size.hips}`
  }

  const startEditingItem = (orderItemId: string, currentSize: CustomSize) => {
    setEditingItems((prev) => ({
      ...prev,
      [orderItemId]: {
        isEditing: true,
        editedSize: { ...currentSize },
      },
    }))
  }

  const cancelEditingItem = (orderItemId: string) => {
    setEditingItems((prev) => {
      const { [orderItemId]: removed, ...rest } = prev
      return rest
    })
  }

  const saveItemSize = (orderId: string, orderItemId: string) => {
    const editState = editingItems[orderItemId]
    if (editState) {
      console.log("Saving custom size:", {
        orderId,
        orderItemId,
        newSize: editState.editedSize,
      })

      cancelEditingItem(orderItemId)
    }
  }

  const handleSizeChange = (orderItemId: string, field: keyof CustomSize, value: string) => {
    const numValue = Number.parseFloat(value) || 0
    setEditingItems((prev) => ({
      ...prev,
      [orderItemId]: {
        ...prev[orderItemId],
        editedSize: {
          ...prev[orderItemId].editedSize,
          [field]: numValue,
        },
      },
    }))
  }

  const renderOrderItem = (item: OrderItem, orderId: string) => {
    const editState = editingItems[item.orderItemId]

    return (
      <Box key={item.orderItemId} sx={{ mb: 1, p: 1, bgcolor: "grey.50", borderRadius: 1 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" fontWeight="medium">
              {item.itemName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.category} • {formatCurrency(item.price)}
            </Typography>
            <Box sx={{ mt: 0.5 }}>
              {editState?.isEditing ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="caption">Size (C/W/H):</Typography>
                  <TextField
                    size="small"
                    type="number"
                    value={editState.editedSize.chest}
                    onChange={(e) => handleSizeChange(item.orderItemId, "chest", e.target.value)}
                    sx={{ width: 60 }}
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                  <Typography variant="caption">/</Typography>
                  <TextField
                    size="small"
                    type="number"
                    value={editState.editedSize.waist}
                    onChange={(e) => handleSizeChange(item.orderItemId, "waist", e.target.value)}
                    sx={{ width: 60 }}
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                  <Typography variant="caption">/</Typography>
                  <TextField
                    size="small"
                    type="number"
                    value={editState.editedSize.hips}
                    onChange={(e) => handleSizeChange(item.orderItemId, "hips", e.target.value)}
                    sx={{ width: 60 }}
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                </Stack>
              ) : (
                <Typography variant="caption" color="text.secondary">
                  Size (C/W/H): {formatSize(item.customSize)}
                </Typography>
              )}
            </Box>
          </Box>
          <Box>
            {editState?.isEditing ? (
              <Stack direction="row" spacing={0.5}>
                <IconButton size="small" onClick={() => saveItemSize(orderId, item.orderItemId)} color="primary">
                  <Save fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => cancelEditingItem(item.orderItemId)} color="secondary">
                  <Cancel fontSize="small" />
                </IconButton>
              </Stack>
            ) : (
              <IconButton size="small" onClick={() => startEditingItem(item.orderItemId, item.customSize)}>
                <Edit fontSize="small" />
              </IconButton>
            )}
          </Box>
        </Stack>
      </Box>
    )
  }

  return (
    <TableContainer>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Customer Orders
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Order ID</TableCell>
            <TableCell>Order Date</TableCell>
            <TableCell align="right">Total Amount</TableCell>
            <TableCell>Items</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.orderId}>
              <TableCell>
                <Typography variant="body2" fontFamily="monospace">
                  {order.orderId}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{formatDate(order.orderDate)}</Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" fontWeight="medium">
                  {formatCurrency(order.totalAmount)}
                </Typography>
              </TableCell>
              <TableCell>
                <Box sx={{ minWidth: 400 }}>{order.items.map((item) => renderOrderItem(item, order.orderId))}</Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

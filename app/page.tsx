"use client"

import { Container, Typography, Box } from "@mui/material"
import { CustomerTable } from "@/components/CustomerTable"

export default function Home() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Bespoke Clothing Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Manage customers, orders, and custom measurements
        </Typography>
      </Box>

      <CustomerTable />
    </Container>
  )
}

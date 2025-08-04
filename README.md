# Bespoke Clothing Dashboard

A comprehensive dashboard for managing customers, orders, and custom measurements for a fictional bespoke clothing company.

## Features

- **Customer Management**: View, search, sort, and paginate through customers
- **Server-side Operations**: All filtering, sorting, and pagination handled server-side
- **Expandable Rows**: Click to expand customer rows and view their orders
- **Nested Data Loading**: Asynchronous loading of order details with loading states
- **Inline Editing**: Edit customer status and custom measurements directly in the table
- **Responsive Design**: Built with Material-UI for a professional, responsive interface

## Tech Stack

- **Next.js 14** - React framework with App Router
- **Material-UI (MUI)** - React component library
- **TypeScript** - Type safety and better developer experience
- **Mock API** - Next.js API routes with generated mock data

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
\`\`\`bash
git clone <your-repo-url>
cd bespoke-clothing-dashboard
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

\`\`\`
├── app/
│   ├── api/
│   │   └── customers/
│   │       ├── route.ts              # GET /api/customers
│   │       └── [id]/orders/route.ts  # GET /api/customers/[id]/orders
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── CustomerTable.tsx             # Main customer table component
│   └── OrdersTable.tsx              # Nested orders table component
├── lib/
│   ├── types.ts                     # TypeScript type definitions
│   ├── mockData.ts                  # Mock data generation
│   └── theme.ts                     # Material-UI theme configuration
└── README.md
\`\`\`

## API Endpoints

### GET /api/customers

Returns paginated customer data with server-side filtering and sorting.

**Query Parameters:**
- `page` - Page number (1-indexed)
- `limit` - Number of items per page
- `sortBy` - Field to sort by (name, revenue, orderCount, etc.)
- `order` - Sort direction (asc, desc)
- `search` - Search term for name/email

### GET /api/customers/[id]/orders

Returns all orders for a specific customer, including nested order items with custom measurements.

## Key Features Implemented

### 1. Server-side Pagination, Sorting, and Filtering
- All table operations trigger API calls
- Loading states during data fetching
- URL parameters for all filters

### 2. Expandable Rows with Async Data Loading
- Click chevron to expand customer rows
- Lazy loading of order data
- Loading spinners and error handling
- Data caching to avoid redundant API calls

### 3. Multi-level Inline Editing
- **Customer Status**: Edit status with dropdown, save/cancel actions
- **Custom Measurements**: Edit chest/waist/hips measurements for individual order items
- State management for multiple editing contexts
- Console logging of all save operations

### 4. Professional UI/UX
- Material-UI components throughout
- Responsive design
- Proper loading states and error handling
- Intuitive icons and visual feedback
- Clean typography and spacing

## Data Model

The application uses a hierarchical data structure:

\`\`\`
Customer
├── Basic info (name, email, status)
├── Calculated fields (revenue, orderCount, lastOrderDate)
└── Orders[]
    ├── Order info (orderId, orderDate, totalAmount)
    └── OrderItems[]
        ├── Item info (name, category, price)
        └── CustomSize (chest, waist, hips measurements)
\`\`\`

## Development Notes

- Mock data includes 100 customers with realistic relationships
- API includes simulated network delays for testing loading states
- 5% random error rate on order fetching for error state testing
- All state management handled with React hooks
- TypeScript for full type safety

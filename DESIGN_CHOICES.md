# Design Choices Documentation

## State Management Architecture

### Main Table State
I chose to manage the complex table state using multiple `useState` hooks rather than a single reducer pattern. This decision was made for several reasons:

1. **Separation of Concerns**: Each piece of state (pagination, sorting, search, expanded rows, editing) has distinct update patterns and lifecycles.

2. **Component-Level State**: Since this is a single-page application with one main table, component-level state is sufficient and avoids the complexity of global state management.

3. **Specific State Structures**:
   - **Pagination/Sorting**: Simple primitive values that trigger API calls
   - **Expanded Rows**: Object with customer IDs as keys, containing loading/error states and cached data
   - **Editing State**: Separate object tracking which rows/items are being edited and their temporary values

### Nested State Management
The most complex aspect was managing editing state at two levels:
- Customer-level editing (status changes)
- Order item-level editing (custom measurements)

I used separate state objects with ID-based keys to track editing contexts independently:

\`\`\`typescript
interface EditingState {
  [customerId: string]: {
    isEditing: boolean;
    editedStatus: Customer['status'];
  };
}
\`\`\`

This approach allows multiple customers to be edited simultaneously while maintaining isolation between editing contexts.

## API Design Decisions

### Separation of Customer and Order Endpoints

I chose to separate customer data (`/api/customers`) from order details (`/api/customers/[id]/orders`) for several strategic reasons:

1. **Performance Optimization**: 
   - The main table only needs customer summary data (revenue, order count, last order date)
   - Including full order arrays would create massive payloads (100 customers × average 5 orders × 2 items = 1000+ nested objects)
   - Server-side pagination becomes much more efficient with smaller payloads

2. **Lazy Loading Benefits**:
   - Orders are only fetched when users expand rows (user-initiated)
   - Reduces initial page load time significantly
   - Allows for better caching strategies (customer list vs. individual order details)

3. **Scalability**:
   - In a real application, customer lists might have thousands of records
   - Order details might include additional heavy data (images, documents, detailed measurements)
   - Separation allows for different caching strategies and database optimization

4. **User Experience**:
   - Progressive disclosure - users see overview first, details on demand
   - Loading states provide feedback for async operations
   - Failed order loading doesn't break the main customer view

### API Response Structure
I implemented a standardized pagination response format:
\`\`\`typescript
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
\`\`\`

This provides all necessary information for the UI to render pagination controls and loading states correctly.

## Biggest Technical Challenge: Nested Inline Editing

The most complex feature was implementing inline editing for custom measurements within the nested orders table. This required solving several interconnected problems:

### Challenge Details:
1. **State Isolation**: Each order item needed independent editing state while being nested 3 levels deep (Customer → Order → OrderItem)
2. **Component Communication**: The editing state needed to be managed at the OrdersTable level but affect individual item rendering
3. **Form Validation**: Three numeric inputs (chest, waist, hips) needed real-time validation and state synchronization
4. **UI State Management**: Save/cancel actions needed to properly reset state and provide user feedback

### Solution Approach:
1. **Flat State Structure**: Instead of nesting editing state to match data structure, I used a flat object with `orderItemId` as keys:
   \`\`\`typescript
   const [editingItems, setEditingItems] = useState<{
     [orderItemId: string]: {
       isEditing: boolean;
       editedSize: CustomSize;
     }
   }>({});
   \`\`\`

2. **Controlled Components**: Each TextField for measurements is fully controlled with individual change handlers:
   \`\`\`typescript
   const handleSizeChange = (orderItemId: string, field: keyof CustomSize, value: string) => {
     const numValue = parseFloat(value) || 0;
     setEditingItems(prev => ({
       ...prev,
       [orderItemId]: {
         ...prev[orderItemId],
         editedSize: {
           ...prev[orderItemId].editedSize,
           [field]: numValue,
         },
       },
     }));
   };
   \`\`\`

3. **Conditional Rendering**: The same table cell renders either display mode or edit mode based on state:
   \`\`\`typescript
   {editState?.isEditing ? (
     <Stack direction="row" spacing={1} alignItems="center">
       {/* Three TextField components */}
     </Stack>
   ) : (
     <Typography variant="caption">
       Size (C/W/H): {formatSize(item.customSize)}
     </Typography>
   )}
   \`\`\`

This solution maintains clean separation between display and editing states while providing a smooth user experience.

## Future Improvements

If I had another day, I would prioritize **implementing optimistic updates with proper error handling**:

### Why This Feature:
1. **User Experience**: Currently, save operations only log to console. Real saves would need immediate UI feedback
2. **Error Recovery**: Network failures during saves need proper rollback mechanisms
3. **Conflict Resolution**: Multiple users editing the same data simultaneously

### Implementation Plan:
1. **Optimistic Updates**: Immediately update UI state on save, then sync with server
2. **Error Boundaries**: Wrap editing components in error boundaries to handle save failures gracefully
3. **Conflict Detection**: Add version numbers or timestamps to detect concurrent edits
4. **Retry Logic**: Implement exponential backoff for failed save operations
5. **Offline Support**: Queue changes when offline and sync when connection returns

This would transform the application from a demo into a production-ready system that handles real-world edge cases and provides a robust editing experience.

## Additional Architectural Decisions

### TypeScript Usage
I used strict TypeScript throughout to ensure type safety, especially important given the complex nested data structures. Interface definitions in `types.ts` serve as both documentation and compile-time validation.

### Material-UI Integration
I chose to build the table from core MUI components rather than using DataGrid to demonstrate understanding of component composition and to have full control over the complex interaction patterns required.

### Mock Data Strategy
The mock data generator creates realistic relationships and edge cases (customers with no orders, varying order sizes, realistic date ranges) to properly test all UI states and interactions.

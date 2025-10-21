# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Expense Tracker AI is a modern, production-ready expense tracking web application that helps users manage their personal finances. The app features a clean, intuitive interface with comprehensive expense management capabilities, analytics, and data visualization.

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict mode enabled)
- **Styling**: Tailwind CSS
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React
- **Date Management**: date-fns
- **Data Persistence**: localStorage (client-side)

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Architecture

### Project Structure

```
expense-tracker-ai/
├── app/                    # Next.js 14 App Router
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Main page (client component)
│   └── globals.css        # Global styles and Tailwind imports
├── components/            # React components
│   ├── ui/               # Reusable UI components (Button, Card, Input, Select, Modal, Loader)
│   ├── Dashboard.tsx     # Summary statistics cards
│   ├── ExpenseForm.tsx   # Add/Edit expense form with validation
│   ├── ExpenseList.tsx   # Expense list with search, filter, sort
│   └── SpendingChart.tsx # Category breakdown pie chart
├── lib/                  # Utility functions and business logic
│   ├── storage.ts       # localStorage CRUD operations
│   ├── utils.ts         # Helper functions (validation, calculations, CSV export)
│   └── constants.ts     # App constants (categories, colors, icons)
└── types/               # TypeScript type definitions
    └── expense.ts       # Expense interfaces and types
```

### Key Design Patterns

**Component Architecture**:
- Client components use `'use client'` directive at the top
- Reusable UI components in `components/ui/` directory
- Feature-specific components at root of `components/`
- All components use TypeScript with proper interface definitions

**State Management**:
- React hooks (useState, useEffect) for local state
- No external state management library (Redux, Zustand) needed
- Data loaded from localStorage on mount, synced on changes
- Single source of truth in `app/page.tsx` main component

**Data Flow**:
1. `app/page.tsx` loads expenses from localStorage via `storage.getExpenses()`
2. State managed with `useState<Expense[]>`
3. CRUD operations update both state and localStorage
4. Child components receive data and callbacks via props
5. No prop drilling - flat component hierarchy

**Data Persistence**:
- All data stored in browser's localStorage
- Key: `'expense-tracker-data'`
- Storage utilities in `lib/storage.ts` provide abstraction layer
- Graceful error handling for localStorage access failures
- SSR-safe checks (`typeof window === 'undefined'`)

### Type System

**Core Types** (`types/expense.ts`):
- `ExpenseCategory`: Union type of available categories
- `Expense`: Main expense interface with id, date, amount, category, description, timestamps
- `ExpenseFormData`: Form-specific interface for validation
- `ExpenseFilters`: Filter options for expense list
- `ExpenseSummary`: Computed analytics data structure

### Styling Approach

- Tailwind CSS utility classes throughout
- Custom color palette defined in `tailwind.config.ts` (primary blues)
- Responsive design using Tailwind's mobile-first breakpoints (md:, lg:)
- Component-level styling (no global CSS classes except in globals.css)
- Consistent spacing using Tailwind's spacing scale

### Form Validation

- Custom validation function in `lib/utils.ts` (`validateExpenseForm`)
- Real-time error clearing on field change
- Error messages displayed below fields
- Required fields: date, amount (>0), category, description

### Key Features Implementation

**Dashboard Analytics**:
- Computed in `lib/utils.ts` (`calculateSummary`)
- Aggregates: total spending, monthly spending, expense count, category breakdown, top category
- Uses date-fns for date range filtering

**Expense Filtering**:
- Client-side filtering in `ExpenseList` component
- Filter by: search term, category, date range
- Sort by: date or amount (ascending/descending)
- Real-time updates as filters change

**CSV Export**:
- Implemented in `lib/utils.ts` (`exportToCSV`)
- Generates CSV with headers: Date, Amount, Category, Description
- Creates downloadable blob with proper MIME type
- Filename includes current date

**Modal System**:
- Reusable `Modal` component in `components/ui/Modal.tsx`
- Backdrop click to close
- Body scroll lock when open
- Used for Add and Edit expense forms

## Development Guidelines

### When Adding New Features

1. **Types First**: Define TypeScript interfaces in `types/expense.ts`
2. **Utility Functions**: Add business logic to `lib/utils.ts`
3. **Components**: Create component files in appropriate directory
4. **Styling**: Use Tailwind utility classes, maintain consistent design system

### When Modifying Expense Structure

1. Update `Expense` interface in `types/expense.ts`
2. Update localStorage migration if needed
3. Update form validation in `lib/utils.ts`
4. Update CSV export columns
5. Update display components

### Component Guidelines

- All interactive components must be client components (`'use client'`)
- Use proper TypeScript interfaces for props
- Keep components focused and single-responsibility
- Extract reusable UI patterns to `components/ui/`

### Styling Guidelines

- Mobile-first responsive design
- Use existing color palette (primary blues, semantic colors)
- Consistent spacing: 4px base unit (Tailwind default)
- Hover states for interactive elements
- Loading states for async operations

### Data Validation

- Always validate form inputs before submission
- Display user-friendly error messages
- Clear errors when user corrects input
- Prevent negative amounts and future dates

### Browser Compatibility

- Target modern browsers with ES6+ support
- localStorage required (gracefully handle absence)
- No IE11 support needed

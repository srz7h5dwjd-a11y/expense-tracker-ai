# Expense Tracker AI

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Add Expenses**: Create expenses with date, amount, category, and description
- **Expense Management**: Edit and delete existing expenses
- **Smart Filtering**: Search and filter expenses by category, date, and keywords
- **Dashboard Analytics**: View total spending, monthly spending, and expense counts
- **Category Breakdown**: Visual pie chart showing spending distribution across categories
- **Data Export**: Export expenses to CSV format
- **Data Persistence**: All data is stored locally in browser's localStorage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Categories

- Food
- Transportation
- Entertainment
- Shopping
- Bills
- Other

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

### Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Project Structure

```
expense-tracker-ai/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── Dashboard.tsx     # Dashboard with summary cards
│   ├── ExpenseForm.tsx   # Form for adding/editing expenses
│   ├── ExpenseList.tsx   # List view with filters
│   └── SpendingChart.tsx # Category breakdown chart
├── lib/                  # Utility functions
│   ├── storage.ts       # localStorage utilities
│   ├── utils.ts         # Helper functions
│   └── constants.ts     # App constants
└── types/               # TypeScript type definitions
    └── expense.ts       # Expense-related types
```

## Usage Guide

### Adding an Expense

1. Click the "Add Expense" button in the header
2. Fill in the form:
   - **Date**: Select the date of the expense
   - **Amount**: Enter the amount in dollars
   - **Category**: Choose from predefined categories
   - **Description**: Add a brief description
3. Click "Add Expense" to save

### Editing an Expense

1. Find the expense in the list
2. Click the edit icon (pencil)
3. Modify the fields as needed
4. Click "Update Expense" to save changes

### Deleting an Expense

1. Find the expense in the list
2. Click the delete icon (trash)
3. Confirm the deletion

### Filtering Expenses

Use the filter section above the expense list to:
- **Search**: Type keywords to search descriptions and categories
- **Filter by Category**: Select a specific category or "All Categories"
- **Sort**: Sort by date or amount (ascending/descending)

### Exporting Data

Click the "Export CSV" button in the header to download all expenses as a CSV file.

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Notes

- All data is stored locally in your browser's localStorage
- Clearing browser data will delete all expenses
- No backend or database required

import { Expense, ExpenseCategory } from "@/types/expense";
import { format } from "date-fns";
import { formatCurrency } from "./utils";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportFilters {
  startDate?: string;
  endDate?: string;
  categories: ExpenseCategory[];
}

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  filters: ExportFilters;
}

/**
 * Filter expenses based on export criteria
 */
export function filterExpensesForExport(
  expenses: Expense[],
  filters: ExportFilters,
): Expense[] {
  return expenses.filter((expense) => {
    // Date range filter
    if (filters.startDate && expense.date < filters.startDate) {
      return false;
    }
    if (filters.endDate && expense.date > filters.endDate) {
      return false;
    }

    // Category filter
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(expense.category)
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Export expenses as CSV
 */
export function exportAsCSV(
  expenses: Expense[],
  filename: string,
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const headers = ["Date", "Category", "Amount", "Description"];
      const rows = expenses.map((exp) => [
        format(new Date(exp.date), "MM/dd/yyyy"),
        exp.category,
        exp.amount.toFixed(2),
        exp.description.replace(/"/g, '""'), // Escape quotes
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
      ].join("\n");

      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute("download", `${filename}.csv`);
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      resolve();
    }, 500); // Simulate processing time
  });
}

/**
 * Export expenses as JSON
 */
export function exportAsJSON(
  expenses: Expense[],
  filename: string,
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const exportData = {
        exportDate: new Date().toISOString(),
        totalRecords: expenses.length,
        totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
        expenses: expenses.map((exp) => ({
          id: exp.id,
          date: exp.date,
          category: exp.category,
          amount: exp.amount,
          description: exp.description,
          createdAt: exp.createdAt,
          updatedAt: exp.updatedAt,
        })),
      };

      const jsonContent = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonContent], { type: "application/json" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute("download", `${filename}.json`);
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      resolve();
    }, 800); // Simulate processing time
  });
}

/**
 * Export expenses as PDF
 */
export function exportAsPDF(
  expenses: Expense[],
  filename: string,
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Create a simple HTML-based PDF using a new window and print
      const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expense Report</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 40px;
      color: #333;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px solid #3b82f6;
      padding-bottom: 20px;
    }
    .header h1 {
      margin: 0;
      color: #3b82f6;
      font-size: 28px;
    }
    .header p {
      margin: 5px 0;
      color: #666;
    }
    .summary {
      background: #f3f4f6;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    .summary-item {
      display: flex;
      flex-direction: column;
    }
    .summary-item label {
      font-weight: bold;
      color: #374151;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .summary-item value {
      font-size: 20px;
      color: #1f2937;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th {
      background: #3b82f6;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: bold;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    tr:hover {
      background: #f9fafb;
    }
    .amount {
      text-align: right;
      font-weight: bold;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
    }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>💰 Expense Report</h1>
    <p>Generated on ${format(new Date(), "MMMM dd, yyyy 'at' hh:mm a")}</p>
  </div>

  <div class="summary">
    <div class="summary-item">
      <label>Total Records</label>
      <value>${expenses.length}</value>
    </div>
    <div class="summary-item">
      <label>Total Amount</label>
      <value>${formatCurrency(totalAmount)}</value>
    </div>
    <div class="summary-item">
      <label>Date Range</label>
      <value>${
        expenses.length > 0
          ? `${format(new Date(expenses[0].date), "MM/dd/yyyy")} - ${format(
              new Date(expenses[expenses.length - 1].date),
              "MM/dd/yyyy",
            )}`
          : "N/A"
      }</value>
    </div>
    <div class="summary-item">
      <label>Categories</label>
      <value>${Array.from(new Set(expenses.map((e) => e.category))).join(", ")}</value>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th class="amount">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${expenses
        .map(
          (exp) => `
        <tr>
          <td>${format(new Date(exp.date), "MM/dd/yyyy")}</td>
          <td>${exp.category}</td>
          <td>${exp.description}</td>
          <td class="amount">${formatCurrency(exp.amount)}</td>
        </tr>
      `,
        )
        .join("")}
    </tbody>
  </table>

  <div class="footer">
    <p>Expense Tracker AI - Your Financial Management Assistant</p>
    <p>This report contains ${expenses.length} expense record${
      expenses.length !== 1 ? "s" : ""
    }</p>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
        setTimeout(function() {
          window.close();
        }, 100);
      }, 250);
    };
  </script>
</body>
</html>
      `;

      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
      }

      resolve();
    }, 1000); // Simulate processing time
  });
}

/**
 * Main export function that routes to appropriate format handler
 */
export async function exportExpenses(
  expenses: Expense[],
  options: ExportOptions,
): Promise<void> {
  const filteredExpenses = filterExpensesForExport(expenses, options.filters);

  if (filteredExpenses.length === 0) {
    throw new Error("No expenses match the selected filters");
  }

  switch (options.format) {
    case "csv":
      return exportAsCSV(filteredExpenses, options.filename);
    case "json":
      return exportAsJSON(filteredExpenses, options.filename);
    case "pdf":
      return exportAsPDF(filteredExpenses, options.filename);
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}

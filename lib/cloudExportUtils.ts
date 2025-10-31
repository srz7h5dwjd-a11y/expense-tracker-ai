import { Expense } from "@/types/expense";
import {
  ExportTemplate,
  CloudService,
  ExportHistoryItem,
  ShareableLink,
  ExportTemplateConfig,
  CloudServiceConfig,
} from "@/types/cloudExport";
import { formatCurrency } from "./utils";
import { format } from "date-fns";

/**
 * Export template configurations
 */
export const EXPORT_TEMPLATES: ExportTemplateConfig[] = [
  {
    id: "tax-report",
    name: "Tax Report",
    description: "IRS-compliant expense documentation",
    icon: "📊",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    includedFields: ["Date", "Amount", "Category", "Description", "Receipt"],
    useCases: ["Tax Filing", "Audit Preparation", "Accountant Review"],
    popular: true,
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "Quick overview of monthly spending",
    icon: "📅",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    includedFields: ["Month", "Total Spending", "Category Breakdown"],
    useCases: ["Budget Review", "Financial Planning", "Trend Analysis"],
    popular: true,
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "Deep dive into spending by category",
    icon: "🔍",
    color: "text-green-600",
    bgColor: "bg-green-50",
    includedFields: ["Category", "Total", "Percentage", "Trends"],
    useCases: ["Spending Optimization", "Budget Allocation", "Cost Reduction"],
  },
  {
    id: "business-expense",
    name: "Business Expense",
    description: "Professional expense report format",
    icon: "💼",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    includedFields: ["Date", "Vendor", "Amount", "Purpose", "Approval"],
    useCases: ["Reimbursement", "Company Reporting", "Client Billing"],
  },
  {
    id: "personal-budget",
    name: "Personal Budget",
    description: "Personal finance tracking format",
    icon: "💰",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    includedFields: ["Date", "Category", "Amount", "Budget vs Actual"],
    useCases: ["Personal Finance", "Savings Goals", "Debt Reduction"],
  },
  {
    id: "year-end-report",
    name: "Year-End Report",
    description: "Comprehensive annual financial report",
    icon: "📈",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    includedFields: ["All Fields", "Annual Totals", "YoY Comparison"],
    useCases: ["Annual Review", "Financial Goals", "Investment Planning"],
    popular: true,
  },
];

/**
 * Cloud service configurations
 */
export const CLOUD_SERVICES: CloudServiceConfig[] = [
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Export to spreadsheet, auto-sync updates",
    icon: "📊",
    color: "text-green-600",
    bgColor: "bg-green-50",
    connected: false,
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Save to your Dropbox folder",
    icon: "📦",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    connected: false,
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Sync with Microsoft OneDrive",
    icon: "☁️",
    color: "text-sky-600",
    bgColor: "bg-sky-50",
    connected: false,
  },
  {
    id: "notion",
    name: "Notion",
    description: "Create a Notion database",
    icon: "📝",
    color: "text-gray-600",
    bgColor: "bg-gray-50",
    connected: false,
    premium: true,
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Export to Airtable base",
    icon: "🗂️",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    connected: false,
    premium: true,
  },
  {
    id: "email",
    name: "Email",
    description: "Send report to your inbox",
    icon: "📧",
    color: "text-red-600",
    bgColor: "bg-red-50",
    connected: true,
  },
];

/**
 * Generate a shareable link for expenses
 */
export function generateShareableLink(
  expenses: Expense[],
  template: ExportTemplate,
): Promise<ShareableLink> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const linkId = Math.random().toString(36).substr(2, 9);
      const shareLink: ShareableLink = {
        id: linkId,
        url: `https://expense-tracker.app/share/${linkId}`,
        qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://expense-tracker.app/share/${linkId}`,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        accessCount: 0,
        createdAt: new Date().toISOString(),
      };
      resolve(shareLink);
    }, 1500);
  });
}

/**
 * Export to cloud service
 */
export function exportToCloudService(
  expenses: Expense[],
  template: ExportTemplate,
  service: CloudService,
  options?: { email?: string; sheetName?: string; folder?: string },
): Promise<ExportHistoryItem> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const historyItem: ExportHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        template,
        service,
        status: "completed",
        recordCount: expenses.length,
        fileSize: `${(expenses.length * 0.5).toFixed(1)} KB`,
        recipient: options?.email,
      };
      resolve(historyItem);
    }, 2000);
  });
}

/**
 * Send email export
 */
export function sendEmailExport(
  expenses: Expense[],
  template: ExportTemplate,
  email: string,
  subject?: string,
): Promise<ExportHistoryItem> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const historyItem: ExportHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        template,
        service: "email",
        status: "completed",
        recordCount: expenses.length,
        recipient: email,
      };
      resolve(historyItem);
    }, 2500);
  });
}

/**
 * Get mock export history
 */
export function getExportHistory(): ExportHistoryItem[] {
  const now = new Date();
  return [
    {
      id: "hist-1",
      timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      template: "tax-report",
      service: "google-sheets",
      status: "completed",
      recordCount: 145,
      fileSize: "72.5 KB",
    },
    {
      id: "hist-2",
      timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      template: "monthly-summary",
      service: "email",
      status: "completed",
      recordCount: 89,
      recipient: "user@example.com",
    },
    {
      id: "hist-3",
      timestamp: new Date(
        now.getTime() - 3 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      template: "category-analysis",
      service: "dropbox",
      status: "completed",
      recordCount: 203,
      fileSize: "101.5 KB",
    },
    {
      id: "hist-4",
      timestamp: new Date(
        now.getTime() - 7 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      template: "business-expense",
      service: "download",
      status: "completed",
      recordCount: 67,
      fileSize: "33.5 KB",
    },
  ];
}

/**
 * Format template data for export
 */
export function formatTemplateData(
  expenses: Expense[],
  template: ExportTemplate,
): any {
  switch (template) {
    case "tax-report":
      return expenses.map((exp) => ({
        date: format(new Date(exp.date), "MM/dd/yyyy"),
        category: exp.category,
        amount: exp.amount,
        description: exp.description,
        deductible: exp.category !== "Entertainment",
      }));

    case "monthly-summary":
      const byMonth = expenses.reduce(
        (acc, exp) => {
          const month = format(new Date(exp.date), "MMMM yyyy");
          if (!acc[month]) acc[month] = [];
          acc[month].push(exp);
          return acc;
        },
        {} as Record<string, Expense[]>,
      );

      return Object.entries(byMonth).map(([month, exps]) => ({
        month,
        totalSpending: exps.reduce((sum, e) => sum + e.amount, 0),
        transactionCount: exps.length,
        categories: Array.from(new Set(exps.map((e) => e.category))).join(", "),
      }));

    case "category-analysis":
      const byCategory = expenses.reduce(
        (acc, exp) => {
          if (!acc[exp.category]) acc[exp.category] = [];
          acc[exp.category].push(exp);
          return acc;
        },
        {} as Record<string, Expense[]>,
      );

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

      return Object.entries(byCategory).map(([category, exps]) => {
        const categoryTotal = exps.reduce((sum, e) => sum + e.amount, 0);
        return {
          category,
          total: categoryTotal,
          percentage: ((categoryTotal / total) * 100).toFixed(1) + "%",
          transactionCount: exps.length,
          averageAmount: categoryTotal / exps.length,
        };
      });

    default:
      return expenses;
  }
}

/**
 * Generate export preview
 */
export function generateExportPreview(
  expenses: Expense[],
  template: ExportTemplate,
): string {
  const data = formatTemplateData(expenses, template);
  return `Preview: ${data.length} records formatted for ${
    EXPORT_TEMPLATES.find((t) => t.id === template)?.name
  }`;
}

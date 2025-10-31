"use client";

import React, { useState, useMemo } from "react";
import { Expense, ExpenseCategory } from "@/types/expense";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import {
  ExportFormat,
  ExportFilters,
  filterExpensesForExport,
  exportExpenses,
} from "@/lib/exportUtils";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import Input from "./ui/Input";
import Card from "./ui/Card";
import {
  FileText,
  Database,
  FileJson,
  Calendar,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export default function ExportModal({
  isOpen,
  onClose,
  expenses,
}: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState(
    `expenses-${format(new Date(), "yyyy-MM-dd")}`
  );
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<
    ExpenseCategory[]
  >([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Calculate filtered expenses
  const filteredExpenses = useMemo(() => {
    const filters: ExportFilters = {
      startDate,
      endDate,
      categories: selectedCategories,
    };
    return filterExpensesForExport(expenses, filters);
  }, [expenses, startDate, endDate, selectedCategories]);

  // Calculate summary
  const exportSummary = useMemo(() => {
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryBreakdown = filteredExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      recordCount: filteredExpenses.length,
      totalAmount: total,
      categoryBreakdown,
    };
  }, [filteredExpenses]);

  const formatOptions = [
    {
      format: "csv" as ExportFormat,
      icon: FileText,
      label: "CSV",
      description: "Spreadsheet format, compatible with Excel",
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-600",
    },
    {
      format: "json" as ExportFormat,
      icon: FileJson,
      label: "JSON",
      description: "Structured data format for developers",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-600",
    },
    {
      format: "pdf" as ExportFormat,
      icon: Database,
      label: "PDF",
      description: "Printable report format",
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-600",
    },
  ];

  const handleCategoryToggle = (category: ExpenseCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === EXPENSE_CATEGORIES.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([...EXPENSE_CATEGORIES]);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);
    setExportSuccess(false);

    try {
      await exportExpenses(expenses, {
        format: selectedFormat,
        filename,
        filters: {
          startDate,
          endDate,
          categories: selectedCategories,
        },
      });

      setExportSuccess(true);
      setTimeout(() => {
        onClose();
        // Reset state
        setExportSuccess(false);
        setShowPreview(false);
      }, 2000);
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "Failed to export data"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    if (!isExporting) {
      onClose();
      // Reset state after modal closes
      setTimeout(() => {
        setShowPreview(false);
        setExportSuccess(false);
        setExportError(null);
      }, 300);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Export Expenses">
      <div className="space-y-6">
        {/* Export Format Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            {formatOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedFormat === option.format;
              return (
                <button
                  key={option.format}
                  onClick={() => setSelectedFormat(option.format)}
                  className={`relative p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? `${option.borderColor} ${option.bgColor}`
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex flex-col items-center text-center gap-2">
                    <Icon
                      size={24}
                      className={isSelected ? option.color : "text-gray-400"}
                    />
                    <div>
                      <div
                        className={`font-bold text-sm ${
                          isSelected ? option.color : "text-gray-700"
                        }`}
                      >
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {option.description}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle2 size={16} className={option.color} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filename Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Filename
          </label>
          <div className="flex gap-2">
            <Input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Enter filename"
              className="flex-1"
            />
            <div className="flex items-center px-3 bg-gray-100 rounded-lg text-sm font-mono text-gray-600">
              .{selectedFormat}
            </div>
          </div>
        </div>

        {/* Date Range Filter */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Calendar size={16} className="inline mr-1" />
            Date Range (Optional)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">
                End Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">
              <Filter size={16} className="inline mr-1" />
              Categories (Optional)
            </label>
            <button
              onClick={handleSelectAllCategories}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              {selectedCategories.length === EXPENSE_CATEGORIES.length
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {EXPENSE_CATEGORIES.map((category) => {
              const isSelected = selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  onClick={() => handleCategoryToggle(category)}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                    isSelected
                      ? "border-primary-600 bg-primary-50 text-primary-700"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Export Summary */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <Database size={16} />
              Export Summary
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-600 uppercase font-medium">
                  Records
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {exportSummary.recordCount}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-600 uppercase font-medium">
                  Total Amount
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(exportSummary.totalAmount)}
                </div>
              </div>
            </div>
            {Object.keys(exportSummary.categoryBreakdown).length > 0 && (
              <div className="pt-2 border-t border-blue-200">
                <div className="text-xs text-gray-600 mb-1">
                  Categories included:
                </div>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(exportSummary.categoryBreakdown).map(
                    ([category, count]) => (
                      <span
                        key={category}
                        className="text-xs px-2 py-1 bg-white rounded-full text-gray-700 border border-gray-200"
                      >
                        {category} ({count})
                      </span>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Preview Toggle */}
        <div>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            <Eye size={16} />
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
        </div>

        {/* Data Preview */}
        {showPreview && (
          <Card className="max-h-64 overflow-auto">
            <div className="text-xs font-semibold text-gray-700 mb-2">
              Preview (First 10 records)
            </div>
            <table className="w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="text-left p-2 font-semibold text-gray-700">
                    Date
                  </th>
                  <th className="text-left p-2 font-semibold text-gray-700">
                    Category
                  </th>
                  <th className="text-right p-2 font-semibold text-gray-700">
                    Amount
                  </th>
                  <th className="text-left p-2 font-semibold text-gray-700">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.slice(0, 10).map((expense) => (
                  <tr key={expense.id} className="border-t border-gray-100">
                    <td className="p-2 text-gray-600">
                      {format(new Date(expense.date), "MM/dd/yy")}
                    </td>
                    <td className="p-2 text-gray-600">{expense.category}</td>
                    <td className="p-2 text-right font-medium text-gray-900">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="p-2 text-gray-600 truncate max-w-[150px]">
                      {expense.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredExpenses.length > 10 && (
              <div className="text-xs text-gray-500 text-center mt-2 py-2 border-t">
                ... and {filteredExpenses.length - 10} more records
              </div>
            )}
          </Card>
        )}

        {/* Error Message */}
        {exportError && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-red-700">{exportError}</div>
          </div>
        )}

        {/* Success Message */}
        {exportSuccess && (
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle2 size={16} className="text-green-600" />
            <div className="text-sm text-green-700 font-medium">
              Export completed successfully!
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isExporting}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleExport}
            disabled={
              isExporting ||
              filteredExpenses.length === 0 ||
              !filename.trim()
            }
            className="flex-1 flex items-center justify-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download size={18} />
                Export {exportSummary.recordCount} Records
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Expense } from "@/types/expense";
import { storage } from "@/lib/storage";
import Dashboard from "@/components/Dashboard";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import SpendingChart from "@/components/SpendingChart";
import CloudExportModal from "@/components/CloudExportModal";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Loader from "@/components/ui/Loader";
import { Plus, Cloud, Wallet } from "lucide-react";

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCloudExportModalOpen, setIsCloudExportModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const loadedExpenses = storage.getExpenses();
    setExpenses(loadedExpenses);
    setIsLoading(false);
  }, []);

  const handleAddExpense = (expense: Expense) => {
    storage.addExpense(expense);
    setExpenses([...expenses, expense]);
    setIsAddModalOpen(false);
  };

  const handleEditExpense = (expense: Expense) => {
    storage.updateExpense(expense.id, expense);
    setExpenses(expenses.map((exp) => (exp.id === expense.id ? expense : exp)));
    setIsEditModalOpen(false);
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    storage.deleteExpense(id);
    setExpenses(expenses.filter((exp) => exp.id !== id));
  };

  const handleOpenEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setIsEditModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Wallet className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Expense Tracker AI
                </h1>
                <p className="text-sm text-gray-600">
                  Manage your finances with ease
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setIsCloudExportModalOpen(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 border-none"
                disabled={expenses.length === 0}
              >
                <Cloud size={18} />
                <span className="hidden sm:inline">Cloud Export</span>
              </Button>
              <Button
                variant="primary"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2"
              >
                <Plus size={18} />
                Add Expense
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Dashboard Stats */}
          <section>
            <Dashboard expenses={expenses} />
          </section>

          {/* Spending Chart */}
          {expenses.length > 0 && (
            <section>
              <SpendingChart expenses={expenses} />
            </section>
          )}

          {/* Quick Add Form (visible when no expenses) */}
          {expenses.length === 0 && (
            <section>
              <Card>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome to Expense Tracker!
                  </h2>
                  <p className="text-gray-600">
                    Start tracking your expenses by adding your first
                    transaction below.
                  </p>
                </div>
                <ExpenseForm onSubmit={handleAddExpense} />
              </Card>
            </section>
          )}

          {/* Expenses List */}
          {expenses.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Recent Expenses
              </h2>
              <ExpenseList
                expenses={expenses}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteExpense}
              />
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-6 text-center text-gray-600 text-sm border-t border-gray-200">
        <p>Built with Next.js 14, TypeScript, and Tailwind CSS</p>
      </footer>

      {/* Add Expense Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Expense"
      >
        <ExpenseForm
          onSubmit={handleAddExpense}
          onCancel={() => setIsAddModalOpen(false)}
          mode="create"
        />
      </Modal>

      {/* Edit Expense Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingExpense(null);
        }}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            onSubmit={handleEditExpense}
            onCancel={() => {
              setIsEditModalOpen(false);
              setEditingExpense(null);
            }}
            initialData={editingExpense}
            mode="edit"
          />
        )}
      </Modal>

      {/* Cloud Export Modal */}
      <CloudExportModal
        isOpen={isCloudExportModalOpen}
        onClose={() => setIsCloudExportModalOpen(false)}
        expenses={expenses}
      />
    </div>
  );
}

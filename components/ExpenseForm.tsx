'use client';

import React, { useState, useEffect } from 'react';
import { Expense, ExpenseFormData, ExpenseCategory } from '@/types/expense';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { validateExpenseForm, generateId } from '@/lib/utils';
import Input from './ui/Input';
import Select from './ui/Select';
import Button from './ui/Button';
import { format } from 'date-fns';

interface ExpenseFormProps {
  onSubmit: (expense: Expense) => void;
  onCancel?: () => void;
  initialData?: Expense;
  mode?: 'create' | 'edit';
}

export default function ExpenseForm({
  onSubmit,
  onCancel,
  initialData,
  mode = 'create',
}: ExpenseFormProps) {
  const [formData, setFormData] = useState<ExpenseFormData>({
    date: initialData?.date || format(new Date(), 'yyyy-MM-dd'),
    amount: initialData?.amount.toString() || '',
    category: initialData?.category || 'Food',
    description: initialData?.description || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const validation = validateExpenseForm(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }

    const now = new Date().toISOString();
    const expense: Expense = {
      id: initialData?.id || generateId(),
      date: formData.date,
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description,
      createdAt: initialData?.createdAt || now,
      updatedAt: now,
    };

    onSubmit(expense);
    setIsSubmitting(false);

    // Reset form if creating new expense
    if (mode === 'create') {
      setFormData({
        date: format(new Date(), 'yyyy-MM-dd'),
        amount: '',
        category: 'Food',
        description: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          type="date"
          name="date"
          label="Date"
          value={formData.date}
          onChange={handleChange}
          error={errors.date}
          max={format(new Date(), 'yyyy-MM-dd')}
        />

        <Input
          type="number"
          name="amount"
          label="Amount ($)"
          value={formData.amount}
          onChange={handleChange}
          error={errors.amount}
          placeholder="0.00"
          step="0.01"
          min="0"
        />
      </div>

      <Select
        name="category"
        label="Category"
        value={formData.category}
        onChange={handleChange}
        error={errors.category}
        options={EXPENSE_CATEGORIES.map(cat => ({ value: cat, label: cat }))}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
          rows={3}
          placeholder="What did you spend on?"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Saving...' : mode === 'create' ? 'Add Expense' : 'Update Expense'}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

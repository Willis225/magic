import React from 'react';
import { Category, Expense } from '../types';
import { X } from 'lucide-react';
import { format } from 'date-fns';

interface ExpenseFormProps {
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id' | 'timestamp'>) => void;
  categories: string[];
  initialData?: Expense;
}

export default function ExpenseForm({ onClose, onSave, categories, initialData }: ExpenseFormProps) {
  const [formData, setFormData] = React.useState({
    amount: initialData?.amount || 0,
    category: initialData?.category || '',
    date: initialData?.date || format(new Date(), 'yyyy-MM-dd'),
    notes: initialData?.notes || ''
  });
  const [isCustomCategory, setIsCustomCategory] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category.trim()) return;
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold text-white mb-6">
          {initialData ? 'Edit Expense' : 'Add New Expense'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Amount (₦)</label>
            <input 
              type="number"
              required
              value={formData.amount}
              onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
              className="w-full glass-input text-lg font-bold"
              placeholder="0"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-400">Category</label>
              <button 
                type="button"
                onClick={() => setIsCustomCategory(!isCustomCategory)}
                className="text-xs text-brand-primary hover:underline"
              >
                {isCustomCategory ? 'Select from list' : 'Write custom'}
              </button>
            </div>
            {isCustomCategory ? (
              <input 
                type="text"
                required
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full glass-input"
                placeholder="Type category name..."
                autoFocus
              />
            ) : (
              <select 
                value={formData.category}
                required
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full glass-input"
              >
                <option value="" disabled>Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Date</label>
            <input 
              type="date"
              required
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
              className="w-full glass-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Notes (Optional)</label>
            <textarea 
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              className="w-full glass-input h-24 resize-none"
              placeholder="What was this for?"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg transition-all shadow-lg shadow-brand-primary/20"
            >
              {initialData ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

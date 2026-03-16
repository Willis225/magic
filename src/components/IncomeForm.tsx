import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Income } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface IncomeFormProps {
  onClose: () => void;
  onSave: (data: Omit<Income, 'id' | 'timestamp'>) => void;
  initialData?: Income;
}

export default function IncomeForm({ onClose, onSave, initialData }: IncomeFormProps) {
  const [formData, setFormData] = useState({
    amount: '',
    source: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        amount: initialData.amount.toString(),
        source: initialData.source,
        date: initialData.date,
        notes: initialData.notes
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      amount: parseFloat(formData.amount),
      source: formData.source,
      date: formData.date,
      notes: formData.notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-8 relative"
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold font-serif italic mb-6">
          {initialData ? 'Edit Income' : 'Add Income'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Source</label>
            <input 
              type="text"
              required
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              className="w-full glass-input"
              placeholder="e.g., Part-time Job, Allowance"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Amount (₦)</label>
            <input 
              type="number"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full glass-input"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Date</label>
            <input 
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full glass-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Notes (Optional)</label>
            <textarea 
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full glass-input h-24 resize-none"
              placeholder="Any extra details..."
            />
          </div>

          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-semibold transition-all shadow-lg shadow-emerald-600/20"
          >
            <Save size={20} />
            <span>{initialData ? 'Update Record' : 'Save Record'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}

import React, { useState } from 'react';
import { Budget } from '../types';
import { Wallet, Target, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface BudgetManagerProps {
  budget: Budget;
  onUpdate: (budget: Budget) => void;
  totalSpent: number;
}

export default function BudgetManager({ budget, onUpdate, totalSpent }: BudgetManagerProps) {
  const [editing, setEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);

  const handleSave = () => {
    onUpdate(tempBudget);
    setEditing(false);
  };

  const monthlyPercent = (totalSpent / budget.monthly) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold font-serif italic text-white">Budget Planner</h2>
        {!editing && (
          <button 
            onClick={() => setEditing(true)}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/10"
          >
            Adjust Limits
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Monthly Card */}
        <div className="glass-card p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet size={80} />
          </div>
          <h3 className="text-lg font-semibold text-slate-400 mb-4">Monthly Budget</h3>
          {editing ? (
            <input 
              type="number"
              value={tempBudget.monthly}
              onChange={e => setTempBudget({...tempBudget, monthly: Number(e.target.value)})}
              className="text-2xl lg:text-3xl font-bold bg-transparent border-b border-brand-primary w-full focus:outline-hidden"
            />
          ) : (
            <p className="text-3xl lg:text-4xl font-bold text-white">₦{budget.monthly.toLocaleString()}</p>
          )}
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Spent: ₦{totalSpent.toLocaleString()}</span>
              <span className={cn(
                "font-medium",
                monthlyPercent > 90 ? "text-red-400" : "text-emerald-400"
              )}>{monthlyPercent.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full transition-all duration-1000",
                  monthlyPercent > 90 ? "bg-red-500" : "bg-emerald-500"
                )}
                style={{ width: `${Math.min(100, monthlyPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Weekly Card */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-slate-400 mb-4">Weekly Limit</h3>
          {editing ? (
            <input 
              type="number"
              value={tempBudget.weekly}
              onChange={e => setTempBudget({...tempBudget, weekly: Number(e.target.value)})}
              className="text-2xl lg:text-3xl font-bold bg-transparent border-b border-brand-primary w-full focus:outline-hidden"
            />
          ) : (
            <p className="text-3xl lg:text-4xl font-bold text-white">₦{budget.weekly.toLocaleString()}</p>
          )}
          <p className="mt-4 text-sm text-slate-500">Suggested: ₦{(budget.monthly / 4).toLocaleString()}/week</p>
        </div>

        {/* Daily Card */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-slate-400 mb-4">Daily Allowance</h3>
          {editing ? (
            <input 
              type="number"
              value={tempBudget.daily}
              onChange={e => setTempBudget({...tempBudget, daily: Number(e.target.value)})}
              className="text-2xl lg:text-3xl font-bold bg-transparent border-b border-brand-primary w-full focus:outline-hidden"
            />
          ) : (
            <p className="text-3xl lg:text-4xl font-bold text-white">₦{budget.daily.toLocaleString()}</p>
          )}
          <p className="mt-4 text-sm text-slate-500">Suggested: ₦{(budget.monthly / 30).toLocaleString()}/day</p>
        </div>
      </div>

      {editing && (
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => { setEditing(false); setTempBudget(budget); }}
            className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg transition-all shadow-lg shadow-brand-primary/20"
          >
            Save Changes
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 flex gap-4">
          <div className="p-3 bg-brand-secondary/20 rounded-xl h-fit">
            <Target className="text-brand-secondary" size={24} />
          </div>
          <div>
            <h4 className="font-bold text-white mb-1">Smart Goal</h4>
            <p className="text-sm text-slate-400">
              Based on your current spending, you could save an extra <span className="text-emerald-400 font-bold">₦12,000</span> this month by reducing 'Entertainment' expenses by 15%.
            </p>
          </div>
        </div>
        <div className="glass-card p-6 flex gap-4">
          <div className="p-3 bg-amber-500/20 rounded-xl h-fit">
            <AlertTriangle className="text-amber-400" size={24} />
          </div>
          <div>
            <h4 className="font-bold text-white mb-1">Budget Alert</h4>
            <p className="text-sm text-slate-400">
              You've reached 85% of your 'Food' budget for the week. Consider cooking at home for the next few days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

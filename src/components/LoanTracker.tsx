import React, { useState } from 'react';
import { Loan, LoanPayment } from '../types';
import { format, addMonths, differenceInMonths } from 'date-fns';
import { HandCoins, Calendar, DollarSign, Plus, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoanTrackerProps {
  loans: Loan[];
  onAddLoan: (loan: Loan) => void;
  onUpdateLoan: (loan: Loan) => void;
}

export default function LoanTracker({ loans, onAddLoan, onUpdateLoan }: LoanTrackerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLoan, setNewLoan] = useState({
    lender: '',
    amount: 0,
    interestRate: 0,
    durationMonths: 12,
    startDate: format(new Date(), 'yyyy-MM-dd')
  });

  const handleAddLoan = () => {
    const monthlyRate = newLoan.interestRate / 100 / 12;
    const monthlyPayment = (newLoan.amount * monthlyRate * Math.pow(1 + monthlyRate, newLoan.durationMonths)) / 
                          (Math.pow(1 + monthlyRate, newLoan.durationMonths) - 1);
    
    const payments: LoanPayment[] = Array.from({ length: newLoan.durationMonths }).map((_, i) => ({
      id: Math.random().toString(36).substr(2, 9),
      date: format(addMonths(new Date(newLoan.startDate), i + 1), 'yyyy-MM-dd'),
      amount: monthlyPayment,
      status: 'Pending'
    }));

    const loan: Loan = {
      id: Math.random().toString(36).substr(2, 9),
      lender: newLoan.lender,
      amount: newLoan.amount,
      interestRate: newLoan.interestRate,
      startDate: newLoan.startDate,
      durationMonths: newLoan.durationMonths,
      monthlyPayment,
      remainingBalance: newLoan.amount,
      payments
    };

    onAddLoan(loan);
    setShowAddModal(false);
  };

  const togglePaymentStatus = (loanId: string, paymentId: string) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return;

    const updatedPayments = loan.payments.map(p => {
      if (p.id === paymentId) {
        return { ...p, status: p.status === 'Paid' ? 'Pending' : 'Paid' as any };
      }
      return p;
    });

    const paidAmount = updatedPayments.filter(p => p.status === 'Paid').length * loan.monthlyPayment;
    const remainingBalance = Math.max(0, loan.amount - paidAmount);

    onUpdateLoan({
      ...loan,
      payments: updatedPayments,
      remainingBalance
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold font-serif italic text-white">Student Loans</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg transition-all shadow-lg shadow-brand-primary/20"
        >
          <Plus size={18} />
          <span>Add Loan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loans.map(loan => (
          <div key={loan.id} className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/10 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-brand-primary/20 rounded-xl">
                  <HandCoins className="text-brand-primary" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{loan.lender}</h3>
                  <p className="text-sm text-slate-400">Started {format(new Date(loan.startDate), 'MMM yyyy')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="text-lg font-bold text-white">₦{loan.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Interest</p>
                  <p className="text-lg font-bold text-white">{loan.interestRate}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Monthly</p>
                  <p className="text-lg font-bold text-brand-primary">₦{loan.monthlyPayment.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Remaining</p>
                  <p className="text-lg font-bold text-emerald-400">₦{loan.remainingBalance.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Payment Schedule</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {loan.payments.map((payment, idx) => (
                  <button
                    key={payment.id}
                    onClick={() => togglePaymentStatus(loan.id, payment.id)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl border transition-all text-left",
                      payment.status === 'Paid' 
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs opacity-60">Month {idx + 1}</span>
                      <span className="font-medium">{format(new Date(payment.date), 'MMM dd, yyyy')}</span>
                      <span className="text-xs font-bold">₦{payment.amount.toLocaleString()}</span>
                    </div>
                    {payment.status === 'Paid' ? <CheckCircle2 size={18} /> : <Clock size={18} className="opacity-40" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}

        {loans.length === 0 && (
          <div className="glass-card p-12 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <HandCoins className="text-slate-500" size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Loans Tracked</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              Add your student loans or personal debts to track your repayment schedule and stay on top of your finances.
            </p>
          </div>
        )}
      </div>

      {/* Add Loan Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 space-y-4">
            <h3 className="text-xl font-bold text-white">Add New Loan</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Lender Name</label>
                <input 
                  type="text"
                  value={newLoan.lender}
                  onChange={e => setNewLoan({...newLoan, lender: e.target.value})}
                  className="w-full glass-input"
                  placeholder="e.g. Federal Student Aid"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Amount (₦)</label>
                  <input 
                    type="number"
                    value={newLoan.amount}
                    onChange={e => setNewLoan({...newLoan, amount: Number(e.target.value)})}
                    className="w-full glass-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Interest Rate (%)</label>
                  <input 
                    type="number"
                    step="0.1"
                    value={newLoan.interestRate}
                    onChange={e => setNewLoan({...newLoan, interestRate: Number(e.target.value)})}
                    className="w-full glass-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Duration (Months)</label>
                  <input 
                    type="number"
                    value={newLoan.durationMonths}
                    onChange={e => setNewLoan({...newLoan, durationMonths: Number(e.target.value)})}
                    className="w-full glass-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Start Date</label>
                  <input 
                    type="date"
                    value={newLoan.startDate}
                    onChange={e => setNewLoan({...newLoan, startDate: e.target.value})}
                    className="w-full glass-input"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddLoan}
                className="flex-1 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg transition-all"
              >
                Add Loan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

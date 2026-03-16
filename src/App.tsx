/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import BudgetManager from './components/BudgetManager';
import LoanTracker from './components/LoanTracker';
import AIChatbot from './components/AIChatbot';
import ExpenseForm from './components/ExpenseForm';
import IncomeTracker from './components/IncomeTracker';
import IncomeForm from './components/IncomeForm';
import Home from './components/Home';
import { Expense, Budget, Loan, Income } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { api, User } from './api';

const INITIAL_BUDGET: Budget = {
  daily: 5000,
  weekly: 35000,
  monthly: 150000
};

const DEFAULT_CATEGORIES = ['Food', 'Transport', 'School', 'Entertainment', 'Shopping', 'Health', 'Other'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [budget, setBudget] = useState<Budget>(INITIAL_BUDGET);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [income, setIncome] = useState<Income[]>([]);

  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | undefined>();

  // Scroll Light Effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Auth Listener
  useEffect(() => {
    api.auth.me().then(data => {
      setUser(data.user);
      setLoading(false);
    });
  }, []);

  // Data Sync
  const fetchData = async () => {
    if (!user) return;
    try {
      const [expData, incData, budData, loanData] = await Promise.all([
        api.expenses.list(),
        api.income.list(),
        api.budget.get(),
        api.loans.list()
      ]);
      setExpenses(expData);
      setIncome(incData);
      if (budData) setBudget(budData);
      setLoans(loanData);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      setExpenses([]);
      setCategories(DEFAULT_CATEGORIES);
      setBudget(INITIAL_BUDGET);
      setLoans([]);
      setIncome([]);
    }
  }, [user]);

  const handleAddExpense = async (data: Omit<Expense, 'id' | 'timestamp'>) => {
    if (!user) return;
    const id = Math.random().toString(36).substr(2, 9);
    const newExpense: Expense = {
      ...data,
      id,
      timestamp: new Date(data.date).getTime()
    };
    
    try {
      await api.expenses.create(newExpense);
      fetchData();
      setShowExpenseForm(false);
    } catch (error) {
      console.error("Error adding expense:", error);
    }
  };

  const handleUpdateExpense = async (data: Omit<Expense, 'id' | 'timestamp'>) => {
    if (!user || !editingExpense) return;
    try {
      await api.expenses.update(editingExpense.id, {
        ...data,
        timestamp: new Date(data.date).getTime()
      });
      fetchData();
      setEditingExpense(undefined);
      setShowExpenseForm(false);
    } catch (error) {
      console.error("Error updating expense:", error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!user) return;
    try {
      await api.expenses.delete(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  };

  const handleUpdateBudget = async (newBudget: Budget) => {
    if (!user) return;
    try {
      await api.budget.update(newBudget);
      fetchData();
    } catch (error) {
      console.error("Error updating budget:", error);
    }
  };

  const handleAddLoan = async (loan: Loan) => {
    if (!user) return;
    try {
      await api.loans.create(loan);
      fetchData();
    } catch (error) {
      console.error("Error adding loan:", error);
    }
  };

  const handleUpdateLoan = async (loan: Loan) => {
    if (!user) return;
    try {
      await api.loans.update(loan.id, loan);
      fetchData();
    } catch (error) {
      console.error("Error updating loan:", error);
    }
  };

  const handleAddIncome = async (data: Omit<Income, 'id' | 'timestamp'>) => {
    if (!user) return;
    const id = Math.random().toString(36).substr(2, 9);
    const newIncome: Income = {
      ...data,
      id,
      timestamp: new Date(data.date).getTime()
    };
    try {
      await api.income.create(newIncome);
      fetchData();
      setShowIncomeForm(false);
    } catch (error) {
      console.error("Error adding income:", error);
    }
  };

  const handleUpdateIncome = async (data: Omit<Income, 'id' | 'timestamp'>) => {
    if (!user || !editingIncome) return;
    try {
      await api.income.update(editingIncome.id, { 
        ...data, 
        timestamp: new Date(data.date).getTime() 
      });
      fetchData();
      setEditingIncome(undefined);
      setShowIncomeForm(false);
    } catch (error) {
      console.error("Error updating income:", error);
    }
  };

  const handleDeleteIncome = async (id: string) => {
    if (!user) return;
    try {
      await api.income.delete(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting income:", error);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard expenses={expenses} budget={budget} income={income} />;
      case 'expenses':
        return (
          <ExpenseList 
            expenses={expenses} 
            categories={categories}
            onDelete={handleDeleteExpense}
            onEdit={(e) => { setEditingExpense(e); setShowExpenseForm(true); }}
            onAdd={() => setShowExpenseForm(true)}
          />
        );
      case 'budgets':
        return (
          <BudgetManager 
            budget={budget} 
            onUpdate={handleUpdateBudget} 
            totalSpent={expenses.reduce((acc, curr) => acc + curr.amount, 0)} 
          />
        );
      case 'loans':
        return (
          <LoanTracker 
            loans={loans} 
            onAddLoan={handleAddLoan}
            onUpdateLoan={handleUpdateLoan}
          />
        );
      case 'income':
        return (
          <IncomeTracker 
            income={income}
            onDelete={handleDeleteIncome}
            onEdit={(i) => { setEditingIncome(i); setShowIncomeForm(true); }}
            onAdd={() => setShowIncomeForm(true)}
          />
        );
      case 'assistant':
        return <AIChatbot expenses={expenses} budget={budget} loans={loans} income={income} />;
      default:
        return <Dashboard expenses={expenses} budget={budget} income={income} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Home />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {showExpenseForm && (
        <ExpenseForm 
          onClose={() => { setShowExpenseForm(false); setEditingExpense(undefined); }}
          onSave={(data) => {
            editingExpense ? handleUpdateExpense(data) : handleAddExpense(data);
          }}
          categories={categories}
          initialData={editingExpense}
        />
      )}

      {showIncomeForm && (
        <IncomeForm 
          onClose={() => { setShowIncomeForm(false); setEditingIncome(undefined); }}
          onSave={(data) => {
            editingIncome ? handleUpdateIncome(data) : handleAddIncome(data);
          }}
          initialData={editingIncome}
        />
      )}
    </div>
  );
}


import React from 'react';
import { cn } from '../lib/utils';
import { 
  PieChart, Pie, Cell, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Expense, Budget, Income } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Wallet } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
  budget: Budget;
  income: Income[];
}

export default function Dashboard({ expenses, budget, income }: DashboardProps) {
  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncome = income.reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalSpent;
  
  // Category Data
  const categoryData = expenses.reduce((acc: any[], curr) => {
    const existing = acc.find(item => item.name === curr.category);
    if (existing) {
      existing.value += curr.amount;
    } else {
      acc.push({ name: curr.category, value: curr.amount });
    }
    return acc;
  }, []).sort((a, b) => b.value - a.value);

  const COLORS = ['#ef4444', '#991b1b', '#7f1d1d', '#f87171', '#dc2626', '#b91c1c', '#450a0a'];

  // Trend Data (Last 7 days)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dayExpenses = expenses.filter(e => isSameDay(new Date(e.date), date));
    return {
      name: format(date, 'EEE'),
      amount: dayExpenses.reduce((acc, curr) => acc + curr.amount, 0)
    };
  });

  const monthlyLimit = budget.monthly;
  const percentSpent = (totalSpent / monthlyLimit) * 100;

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-bold font-serif italic text-white mb-2">Financial Overview</h2>
        <p className="text-slate-400">Track your spending habits and stay on budget.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="glass-card p-4 lg:p-6 flex flex-col sm:flex-row items-center gap-3 lg:gap-4">
          <div className="p-2 lg:p-3 bg-emerald-500/20 rounded-xl">
            <TrendingUp className="text-emerald-400" size={20} />
          </div>
          <div className="text-center sm:text-left">
            <p className="text-[10px] lg:text-sm text-slate-400 uppercase tracking-wider">Income</p>
            <p className="text-sm lg:text-2xl font-bold text-emerald-400">₦{totalIncome.toLocaleString()}</p>
          </div>
        </div>

        <div className="glass-card p-4 lg:p-6 flex flex-col sm:flex-row items-center gap-3 lg:gap-4">
          <div className="p-2 lg:p-3 bg-red-500/20 rounded-xl">
            <TrendingDown className="text-red-400" size={20} />
          </div>
          <div className="text-center sm:text-left">
            <p className="text-[10px] lg:text-sm text-slate-400 uppercase tracking-wider">Spent</p>
            <p className="text-sm lg:text-2xl font-bold text-red-400">₦{totalSpent.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="glass-card p-4 lg:p-6 flex flex-col sm:flex-row items-center gap-3 lg:gap-4">
          <div className="p-2 lg:p-3 bg-blue-500/20 rounded-xl">
            <Wallet className="text-blue-400" size={20} />
          </div>
          <div className="text-center sm:text-left">
            <p className="text-[10px] lg:text-sm text-slate-400 uppercase tracking-wider">Balance</p>
            <p className={cn(
              "text-sm lg:text-2xl font-bold",
              balance >= 0 ? "text-emerald-400" : "text-red-400"
            )}>₦{balance.toLocaleString()}</p>
          </div>
        </div>

        <div className="glass-card p-4 lg:p-6 flex flex-col sm:flex-row items-center gap-3 lg:gap-4">
          <div className={cn(
            "p-2 lg:p-3 rounded-xl",
            percentSpent > 90 ? "bg-red-500/20" : "bg-emerald-500/20"
          )}>
            {percentSpent > 90 ? <AlertCircle className="text-red-400" size={20} /> : <TrendingDown className="text-emerald-400" size={20} />}
          </div>
          <div className="text-center sm:text-left">
            <p className="text-[10px] lg:text-sm text-slate-400 uppercase tracking-wider">Budget</p>
            <p className={cn(
              "text-sm lg:text-2xl font-bold",
              percentSpent > 90 ? "text-red-400" : "text-emerald-400"
            )}>{percentSpent.toFixed(0)}%</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-6">Spending Distribution</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `₦${value.toLocaleString()}`}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {categoryData.slice(0, 6).map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-400">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="truncate">{entry.name}: ₦{entry.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-6">Top Spending Categories</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData.slice(0, 5)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  width={80}
                />
                <Tooltip 
                  formatter={(value: number) => `₦${value.toLocaleString()}`}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar 
                  dataKey="value" 
                  fill="#ef4444" 
                  radius={[0, 4, 4, 0]} 
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-sm text-slate-400">
              Most of your money is being spent on <span className="text-white font-bold">{categoryData[0]?.name || '...'}</span>.
            </p>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-6">Weekly Trend</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => `₦${value}`}
              />
              <Tooltip 
                formatter={(value: number) => `₦${value.toLocaleString()}`}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#ef4444" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}


import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { Income } from '../types';
import { format } from 'date-fns';
import { Search, Trash2, Edit2, Plus, Download, FileText, Table } from 'lucide-react';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

interface IncomeTrackerProps {
  income: Income[];
  onDelete: (id: string) => void;
  onEdit: (income: Income) => void;
  onAdd: () => void;
}

export default function IncomeTracker({ income, onDelete, onEdit, onAdd }: IncomeTrackerProps) {
  const [search, setSearch] = useState('');

  const filteredIncome = income.filter(i => 
    i.source.toLowerCase().includes(search.toLowerCase()) || 
    i.notes.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => b.timestamp - a.timestamp);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('SpendWise Income Report', 20, 20);
    doc.setFontSize(12);
    
    let y = 40;
    doc.text('Date', 20, y);
    doc.text('Source', 60, y);
    doc.text('Amount', 100, y);
    doc.text('Notes', 140, y);
    
    y += 10;
    filteredIncome.forEach(i => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(format(new Date(i.date), 'yyyy-MM-dd'), 20, y);
      doc.text(i.source, 60, y);
      doc.text(`₦${i.amount.toLocaleString()}`, 100, y);
      doc.text(i.notes.substring(0, 20), 140, y);
      y += 10;
    });
    
    doc.save('income.pdf');
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredIncome.map(i => ({
      Date: i.date,
      Source: i.source,
      Amount: i.amount,
      Notes: i.notes
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Income");
    XLSX.writeFile(wb, "income.xlsx");
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Source', 'Amount', 'Notes'];
    const rows = filteredIncome.map(i => [i.date, i.source, i.amount, i.notes]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "income.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold font-serif italic text-white">Income Sources</h2>
        <div className="flex items-center gap-2">
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/10">
              <Download size={18} />
              <span>Export</span>
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <button onClick={exportToPDF} className="w-full flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-left text-sm">
                <FileText size={16} className="text-red-400" /> PDF Document
              </button>
              <button onClick={exportToExcel} className="w-full flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-left text-sm">
                <Table size={16} className="text-emerald-400" /> Excel Spreadsheet
              </button>
              <button onClick={exportToCSV} className="w-full flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-left text-sm">
                <Download size={16} className="text-blue-400" /> CSV File
              </button>
            </div>
          </div>
          <button 
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all shadow-lg shadow-emerald-600/20"
          >
            <Plus size={18} />
            <span>Add Income</span>
          </button>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text"
              placeholder="Search income..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass-input pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 text-sm">
                <th className="pb-4 font-medium">Date</th>
                <th className="pb-4 font-medium">Source</th>
                <th className="pb-4 font-medium">Notes</th>
                <th className="pb-4 font-medium text-right">Amount</th>
                <th className="pb-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredIncome.map((item) => (
                <tr key={item.id} className="group hover:bg-white/5 transition-colors">
                  <td className="py-4 text-sm">{format(new Date(item.date), 'MMM dd, yyyy')}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 rounded-md text-xs font-medium bg-emerald-500/20 text-emerald-400">
                      {item.source}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-300">{item.notes || '-'}</td>
                  <td className="py-4 text-right font-semibold text-emerald-400">₦{item.amount.toLocaleString()}</td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onEdit(item)}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-4">
          {filteredIncome.map((item) => (
            <div key={item.id} className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-slate-500">{format(new Date(item.date), 'MMM dd, yyyy')}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/20 text-emerald-400">
                    {item.source}
                  </span>
                </div>
                <p className="font-bold text-emerald-400">₦{item.amount.toLocaleString()}</p>
              </div>
              <p className="text-sm text-slate-300">{item.notes || 'No notes'}</p>
              <div className="flex justify-end gap-3 pt-2 border-t border-white/5">
                <button 
                  onClick={() => onEdit(item)}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button 
                  onClick={() => onDelete(item.id)}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-400"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredIncome.length === 0 && (
          <div className="py-10 text-center text-slate-500">
            No income records found.
          </div>
        )}
      </div>
    </div>
  );
}

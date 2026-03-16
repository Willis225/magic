import { GoogleGenAI } from "@google/genai";
import { Expense, Budget, Loan, Income } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getFinancialAdvice(
  expenses: Expense[],
  budgets: Budget,
  loans: Loan[],
  income: Income[],
  userMessage: string,
  history: { role: 'user' | 'model', text: string }[]
) {
  // Pre-process data for the AI
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
  
  const categorySpending = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categorySpending)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, amt]) => `${cat}: ₦${amt.toLocaleString()}`);

  const budgetStatus = totalExpenses > budgets.monthly 
    ? `OVER BUDGET by ₦${(totalExpenses - budgets.monthly).toLocaleString()}`
    : `UNDER BUDGET by ₦${(budgets.monthly - totalExpenses).toLocaleString()}`;

  const context = `
    You are SpendWise AI, a highly intelligent financial advisor for students.
    
    User's Financial Summary:
    - Total Monthly Budget: ₦${budgets.monthly.toLocaleString()}
    - Total Expenses (Current): ₦${totalExpenses.toLocaleString()}
    - Total Income (Current): ₦${totalIncome.toLocaleString()}
    - Budget Status: ${budgetStatus}
    
    Spending by Category:
    ${sortedCategories.join('\n    ')}
    
    Recent Expenses:
    ${expenses.slice(0, 5).map(e => `- ${e.notes || 'No notes'}: ₦${e.amount} (${e.category})`).join('\n    ')}
    
    Active Loans:
    ${loans.map(l => `- ${l.lender}: ₦${l.amount} (${l.interestRate}% interest)`).join('\n    ')}
    
    Guidelines:
    - Analyze the spending patterns. If one category is disproportionately high, point it out.
    - If they are over budget, suggest specific categories to cut back on based on their highest spending areas.
    - Be encouraging but firm about financial health.
    - Use student-friendly language (e.g., mention campus life, textbooks, student discounts).
    - If the user asks for advice, provide a structured plan or top 3 tips.
    - Keep responses concise but highly actionable.
  `;

  // Format history for the chat
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: context,
    }
  });

  // Re-play history if needed, but the SDK expects sendMessage for the current turn
  // For a simple implementation, we can just send the current message.
  // If we want full history, we'd need to handle it differently or just use generateContent.
  
  const response = await chat.sendMessage({
    message: userMessage,
  });

  return response.text || "I'm sorry, I couldn't process that.";
}

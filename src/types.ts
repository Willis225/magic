export type Category = string;

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  date: string;
  notes: string;
  timestamp: number;
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  date: string;
  notes: string;
  timestamp: number;
}

export interface Budget {
  daily: number;
  weekly: number;
  monthly: number;
}

export interface Loan {
  id: string;
  lender: string;
  amount: number;
  interestRate: number;
  startDate: string;
  durationMonths: number;
  monthlyPayment: number;
  remainingBalance: number;
  payments: LoanPayment[];
}

export interface LoanPayment {
  id: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export const api = {
  auth: {
    me: async () => {
      const res = await fetch("/api/auth/me");
      return res.json();
    },
    signup: async (name: string, email: string, pass: string) => {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    },
    signin: async (email: string, pass: string) => {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    },
    logout: async () => {
      await fetch("/api/auth/logout", { method: "POST" });
    },
  },
  expenses: {
    list: async () => {
      const res = await fetch("/api/expenses");
      return res.json();
    },
    create: async (expense: any) => {
      await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });
    },
    update: async (id: string, expense: any) => {
      await fetch(`/api/expenses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });
    },
    delete: async (id: string) => {
      await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    },
  },
  income: {
    list: async () => {
      const res = await fetch("/api/income");
      return res.json();
    },
    create: async (income: any) => {
      await fetch("/api/income", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      });
    },
    update: async (id: string, income: any) => {
      await fetch(`/api/income/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      });
    },
    delete: async (id: string) => {
      await fetch(`/api/income/${id}`, { method: "DELETE" });
    },
  },
  budget: {
    get: async () => {
      const res = await fetch("/api/budget");
      return res.json();
    },
    update: async (budget: any) => {
      await fetch("/api/budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(budget),
      });
    },
  },
  loans: {
    list: async () => {
      const res = await fetch("/api/loans");
      return res.json();
    },
    create: async (loan: any) => {
      await fetch("/api/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loan),
      });
    },
    update: async (id: string, loan: any) => {
      await fetch(`/api/loans/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loan),
      });
    },
  },
};

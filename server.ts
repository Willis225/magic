import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "student-budget-secret-key";

async function startServer() {
  console.log("Initializing server...");
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Database setup
  console.log("Connecting to database...");
  const db = new Database("./database.sqlite");
  console.log("Database connected.");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      userId TEXT,
      notes TEXT,
      amount REAL,
      category TEXT,
      date TEXT,
      timestamp INTEGER,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS income (
      id TEXT PRIMARY KEY,
      userId TEXT,
      source TEXT,
      amount REAL,
      date TEXT,
      notes TEXT,
      timestamp INTEGER,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS budget (
      userId TEXT PRIMARY KEY,
      daily REAL,
      weekly REAL,
      monthly REAL,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS loans (
      id TEXT PRIMARY KEY,
      userId TEXT,
      lender TEXT,
      amount REAL,
      interestRate REAL,
      startDate TEXT,
      durationMonths INTEGER,
      monthlyPayment REAL,
      remainingBalance REAL,
      payments TEXT, -- JSON string
      FOREIGN KEY(userId) REFERENCES users(id)
    );
  `);

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post("/api/auth/signup", async (req, res) => {
    const { name, email, password } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      db.prepare("INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)").run(id, name, email, hashedPassword);
      const token = jwt.sign({ id, email, name }, JWT_SECRET);
      res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
      res.json({ user: { id, name, email } });
    } catch (err) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/signin", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
      res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
  });

  app.get("/api/auth/me", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.json({ user: null });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.json({ user: null });
      res.json({ user });
    });
  });

  // Data Routes
  app.get("/api/expenses", authenticateToken, (req: any, res) => {
    const expenses = db.prepare("SELECT * FROM expenses WHERE userId = ? ORDER BY timestamp DESC").all(req.user.id);
    res.json(expenses);
  });

  app.post("/api/expenses", authenticateToken, (req: any, res) => {
    const { id, notes, amount, category, date, timestamp } = req.body;
    db.prepare("INSERT INTO expenses (id, userId, notes, amount, category, date, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, req.user.id, notes, amount, category, date, timestamp);
    res.json({ success: true });
  });

  app.put("/api/expenses/:id", authenticateToken, (req: any, res) => {
    const { notes, amount, category, date, timestamp } = req.body;
    db.prepare("UPDATE expenses SET notes = ?, amount = ?, category = ?, date = ?, timestamp = ? WHERE id = ? AND userId = ?").run(notes, amount, category, date, timestamp, req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.delete("/api/expenses/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM expenses WHERE id = ? AND userId = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.get("/api/income", authenticateToken, (req: any, res) => {
    const income = db.prepare("SELECT * FROM income WHERE userId = ? ORDER BY timestamp DESC").all(req.user.id);
    res.json(income);
  });

  app.post("/api/income", authenticateToken, (req: any, res) => {
    const { id, source, amount, date, notes, timestamp } = req.body;
    db.prepare("INSERT INTO income (id, userId, source, amount, date, notes, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, req.user.id, source, amount, date, notes, timestamp);
    res.json({ success: true });
  });

  app.put("/api/income/:id", authenticateToken, (req: any, res) => {
    const { source, amount, date, notes, timestamp } = req.body;
    db.prepare("UPDATE income SET source = ?, amount = ?, date = ?, notes = ?, timestamp = ? WHERE id = ? AND userId = ?").run(source, amount, date, notes, timestamp, req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.delete("/api/income/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM income WHERE id = ? AND userId = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.get("/api/budget", authenticateToken, (req: any, res) => {
    const budget = db.prepare("SELECT * FROM budget WHERE userId = ?").get(req.user.id);
    res.json(budget || null);
  });

  app.post("/api/budget", authenticateToken, (req: any, res) => {
    const { daily, weekly, monthly } = req.body;
    db.prepare("INSERT OR REPLACE INTO budget (userId, daily, weekly, monthly) VALUES (?, ?, ?, ?)").run(req.user.id, daily, weekly, monthly);
    res.json({ success: true });
  });

  app.get("/api/loans", authenticateToken, (req: any, res) => {
    const loans: any[] = db.prepare("SELECT * FROM loans WHERE userId = ?").all(req.user.id);
    res.json(loans.map(l => ({ ...l, payments: JSON.parse(l.payments) })));
  });

  app.post("/api/loans", authenticateToken, (req: any, res) => {
    const { id, lender, amount, interestRate, startDate, durationMonths, monthlyPayment, remainingBalance, payments } = req.body;
    db.prepare("INSERT INTO loans (id, userId, lender, amount, interestRate, startDate, durationMonths, monthlyPayment, remainingBalance, payments) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(id, req.user.id, lender, amount, interestRate, startDate, durationMonths, monthlyPayment, remainingBalance, JSON.stringify(payments));
    res.json({ success: true });
  });

  app.put("/api/loans/:id", authenticateToken, (req: any, res) => {
    const { lender, amount, interestRate, startDate, durationMonths, monthlyPayment, remainingBalance, payments } = req.body;
    db.prepare("UPDATE loans SET lender = ?, amount = ?, interestRate = ?, startDate = ?, durationMonths = ?, monthlyPayment = ?, remainingBalance = ?, payments = ? WHERE id = ? AND userId = ?").run(lender, amount, interestRate, startDate, durationMonths, monthlyPayment, remainingBalance, JSON.stringify(payments), req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite in development mode...");
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("Vite middleware integrated.");
    } catch (e) {
      console.error("Failed to create Vite server:", e);
    }
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

# Finance Dashboard

A personal finance tracking dashboard built with React. You can view your income and expenses, spot spending patterns through charts, and manage transactions depending on your role.

I built this as a frontend assignment — no backend, no real auth, just clean UI and state management with mock data that persists to localStorage so your changes survive a page refresh.

---

## Getting started

Make sure you have Node.js (v18 or above) installed, then:

```bash
# Clone the repo
git clone https://github.com/your-username/finance-dashboard.git
cd finance-dashboard

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> Built with Vite + React. No environment variables needed — everything runs out of the box.

---

## What's inside

### Dashboard overview
The main page gives you a quick read on your finances — total balance, total income, and total expenses are shown as summary cards at the top. Below that, a line chart traces how your balance has moved over time, and a donut chart breaks down where your money is going by category.

### Transactions table
All your transactions in one place — date, category, amount, and type (income or expense). You can search by category name to filter down to what you're looking for. If you're in Admin mode, you also get Edit and Delete buttons on each row.

### Insights panel
A few automatic observations pulled from your data: your highest spending category, your top income source, whether your spending went up or down compared to last month, your savings rate as a percentage, and an overall financial health label.

### Role switching
There's a toggle in the navbar to switch between **Viewer** and **Admin**. This is a frontend simulation — no passwords, no sessions. The idea is to show how the UI would behave for different permission levels:

- **Viewer** — read-only. Can see everything but can't touch the data.
- **Admin** — full access. Can add new transactions, edit existing ones, and delete them.

---

## Tech choices and why

| What | Why |
|------|-----|
| React + Vite | Fast dev setup, component model fits the UI structure well |
| Tailwind CSS | Utility-first keeps styles close to the markup, easy to iterate |
| Framer Motion | Clean entry animations without overcomplicating things |
| Recharts | Composable chart components that work well with React's data flow |
| Context API | The app state is simple enough that Redux would've been overkill |
| localStorage | Data survives a refresh without needing any backend |

---

## Project structure

```
src/
├── components/
│   ├── AddTransaction.jsx    # Form to add a new transaction (admin only)
│   ├── Charts.jsx            # Line chart + donut chart
│   ├── EditModal.jsx         # Modal to edit an existing transaction
│   ├── Insights.jsx          # Auto-generated observations from the data
│   ├── Navbar.jsx            # Header with role toggle
│   ├── SummaryCard.jsx       # Individual stat card (balance / income / expense)
│   └── TransactionTable.jsx  # Table with search and action buttons
├── context/
│   └── AppContext.jsx        # Global state — transactions, role, search
├── data/
│   └── mockData.js           # Starting transactions loaded on first visit
├── pages/
│   └── Dashboard.jsx         # Main page that composes all sections
├── App.jsx
└── main.jsx
```

---

## Features at a glance

- Summary cards for balance, income, and expenses
- Balance trend line chart (time-based)
- Spending breakdown donut chart (by category)
- Transaction list with category search
- Add, edit, and delete transactions (Admin only)
- Role-based UI — Viewer vs Admin
- Insights: top categories, monthly trend, savings rate
- Data persists via localStorage
- Entry animations on cards and sections
- Responsive layout across screen sizes

---

## Assumptions I made

- Roles are purely for UI demonstration. In a real app this would be tied to authentication.
- Amounts are always positive numbers. The `type` field (income/expense) determines whether it adds or subtracts from the balance.
- The mock data uses a single currency (USD). The currency symbol is consistent across all displays.
- No date picker on the Add Transaction form — the date is automatically set to today when you add a new entry.

---

## What I'd add with more time

- Column sorting on the transaction table (by date, amount, or category)
- Filter by type (income / expense) alongside the search
- Export transactions to CSV
- A date range filter to zoom in on a specific period
- Toast notifications instead of browser `confirm()` for delete
- PropTypes or TypeScript for better type safety


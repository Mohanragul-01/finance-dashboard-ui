# Code Documentation

This document walks through how the codebase is structured, what each file is responsible for, and the reasoning behind key decisions. It's meant to help anyone reading the code understand not just *what* it does, but *why* it's written that way.

---

## Entry point

### `main.jsx`
This is where React mounts the app. The entire component tree is wrapped in `AppProvider` so every component has access to the global state without prop drilling.

```jsx
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
);
```

`StrictMode` is kept in — it intentionally double-invokes certain functions in development to catch side effects early.

### `App.jsx`
Minimal by design. It just renders the `Dashboard` page. The reason this file exists separately from `main.jsx` is to keep the entry point clean and make it easy to add routing later (e.g. React Router) without restructuring.

```jsx
const App = () => <Dashboard />;
```

---

## Global state — `context/AppContext.jsx`

This is the backbone of the app. Everything that needs to be shared between components lives here.

### State shape

```js
{
  transactions: [...],   // array of transaction objects
  role: "viewer",        // "viewer" | "admin"
  search: "",            // current search string from the table input
}
```

### `transactions` initialisation — lazy state

```jsx
const [transactions, setTransactions] = useState(() => {
  try {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : transactionsData;
  } catch {
    return transactionsData; // fallback if localStorage is corrupted
  }
});
```

The function form of `useState` (lazy initialiser) means the localStorage read only happens once on mount, not on every render. The try/catch handles the edge case where stored JSON is malformed.

### Syncing to localStorage

```jsx
useEffect(() => {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}, [transactions]);
```

This runs every time `transactions` changes. Simple and reliable for this scale. In a larger app you'd debounce this to avoid hammering storage on rapid updates.

### Why Context and not Redux or Zustand?

The state here is genuinely simple — one array, one string, one role flag. Redux adds a lot of boilerplate (actions, reducers, selectors) that would dwarf the actual logic. Zustand would be a reasonable choice too, but Context is built into React and requires no extra dependency.

---

## Pages

### `pages/Dashboard.jsx`

The main layout component. It pulls `income`, `expense`, and `balance` from context (derived values computed once in the context layer) and composes all the sections in order.

```jsx
const { income, expense, balance } = useApp();
```

The order of sections follows a natural reading flow — summary first, then raw data (transactions), then interpretations (insights, charts). This was a deliberate layout decision: a user should be able to understand their situation from top to bottom without jumping around.

The `Charts` section is wrapped in a `motion.div` for a smooth entry animation:

```jsx
<motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
  <Charts />
</motion.div>
```

---

## Components

### `components/Navbar.jsx`

Renders the app title and the Viewer / Admin role toggle. The active role gets a gradient background; the inactive one sits quietly in muted text.

```jsx
<button
  onClick={() => setRole("admin")}
  className={role === "admin" ? "bg-gradient-to-r ... text-white" : "text-gray-300"}
>
  Admin
</button>
```

This pattern repeats for the Viewer button. No separate state needed — `role` from context drives both buttons.

---

### `components/SummaryCard.jsx`

A presentational component. Takes `title`, `value`, and `type` as props. The `type` prop drives the text colour through a lookup object:

```jsx
const colorMap = {
  income: "text-green-400",
  expense: "text-red-400",
  balance: "text-blue-400",
};
```

Using an object lookup instead of a chain of ternaries makes it easier to add new types later (e.g. "savings") without touching the JSX.

Wrapped in `motion.div` for a fade-in-up entry animation on mount.

---

### `components/AddTransaction.jsx`

Only renders when `role === "admin"`. The check is placed after all hooks (React requires hooks to run unconditionally):

```jsx
// Hooks first
const { transactions, setTransactions, role } = useApp();
const [form, setForm] = useState({ amount: "", category: "", type: "expense" });

// Then the early return
if (role !== "admin") return null;
```

The `handleSubmit` function builds a new transaction object and prepends it to the existing array (newest first):

```jsx
const newTx = {
  id: Date.now(),           // simple unique ID without a library
  date: new Date().toISOString().split("T")[0],  // "YYYY-MM-DD"
  amount: Number(form.amount),
  category: form.category,
  type: form.type,
};
setTransactions([newTx, ...transactions]);
```

`Date.now()` as an ID works fine for local state — it's unique enough since you can't add two transactions in the same millisecond through the UI.

---

### `components/TransactionTable.jsx`

Handles search filtering, and (in Admin mode) edit and delete actions.

**Filtering** runs on every render against the current `search` value from context:

```jsx
const filtered = transactions.filter((t) =>
  t.category.toLowerCase().includes(search.toLowerCase())
);
```

Case-insensitive so "food" and "Food" both match.

**Delete flow:**

```jsx
const handleDelete = (id) => {
  if (!window.confirm("Are you sure you want to delete this transaction?")) return;
  setTransactions(transactions.filter((t) => t.id !== id));
};
```

The confirm guard prevents accidental permanent deletes.

**Edit flow:**

Clicking Edit sets the `selectedTx` state and opens the `EditModal`. When the modal calls `onSave`, the table maps over transactions and replaces the matching one:

```jsx
const handleSave = (updated) => {
  setTransactions(
    transactions.map((t) =>
      t.id === selectedTx.id
        ? { ...t, ...updated, amount: Number(updated.amount) }
        : t
    )
  );
  setIsOpen(false);
};
```

Spreading `...t` first then `...updated` means any fields in `updated` override the original while fields not in the form (like `id` and `date`) are preserved.

The `search` input is a controlled input — `value={search}` keeps it in sync with context so it could be reset programmatically if needed.

---

### `components/EditModal.jsx`

A controlled modal for editing a transaction. Rendered inside `TransactionTable` but conditionally shown based on `isOpen`.

The pre-fill logic uses `useEffect` to sync form state when a different transaction is selected for editing:

```jsx
useEffect(() => {
  if (transaction) {
    setForm({
      amount: transaction.amount || "",
      category: transaction.category || "",
      type: transaction.type || "expense",
    });
  }
}, [transaction]);
```

The dependency is `transaction` (the prop), not `transaction.id` — if you replaced the whole object reference, this still fires.

The overlay uses a fixed full-screen backdrop with a centred modal:

```jsx
<div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
```

`z-50` ensures it sits above everything else on the page.

---

### `components/Insights.jsx`

All the computation here runs inside `useMemo` so it only recalculates when `transactions` actually changes:

```jsx
const data = useMemo(() => {
  // ... all aggregation logic
}, [transactions]);
```

**What it calculates:**

- **Top expense category** — builds a `{ category: totalAmount }` map for expenses, then finds the key with the highest value.
- **Top income category** — same logic for income transactions.
- **Monthly trend** — groups transactions by `YYYY-MM` prefix, compares the last two months' expenses.
- **Savings rate** — `(income - expense) / income * 100`, expressed as a percentage.
- **Financial health label** — a simple conditional: overspending → "Expenses exceed income", low savings → "Low savings rate", otherwise → "Healthy financial status".

The `getMaxCategory` helper guards against an empty map (which would happen if there are no expenses or no income):

```jsx
const getMaxCategory = (map) => {
  const keys = Object.keys(map);
  if (!keys.length) return "None";
  return keys.reduce((a, b) => (map[a] > map[b] ? a : b));
};
```

The `InsightCard` sub-component is defined in the same file because it's only ever used here. No need to create a separate file for a 10-line component.

---

### `components/Charts.jsx`

Two charts from Recharts — a line chart for balance over time and a donut chart for expense breakdown.

**Balance trend (line chart):**

Transactions are sorted by date, then walked through to build a running balance:

```jsx
const sortedTx = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
sortedTx.forEach((t) => {
  balance += t.type === "income" ? t.amount : -t.amount;
  trendData.push({ date: t.date, balance });
});
```

Spreading into a new array before sorting is important — `Array.sort()` mutates in place, and mutating the original `transactions` array would cause unexpected re-renders.

**Spending breakdown (donut chart):**

Only expense transactions are counted. The data is built from a category map:

```jsx
const categoryMap = {};
transactions.forEach((t) => {
  if (t.type === "expense") {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
  }
});
```

`COLORS` is defined at module level (outside the component) so it's not recreated on every render.

Both charts use a custom `contentStyle` on their `Tooltip` to match the dark theme of the dashboard.

---

## Data

### `data/mockData.js`

A static array of four transactions used as the initial state. Each object has this shape:

```js
{
  id: Number,
  date: "YYYY-MM-DD",
  amount: Number,       // always positive
  category: String,
  type: "income" | "expense"
}
```

This is only used as a fallback — once the user interacts with the app, their data in localStorage takes over.

---

## Styling notes

- **Tailwind v4** is used via `@import "tailwindcss"` in `index.css`. Custom theme tokens (`--color-primary`, `--color-card`, etc.) are defined under `@theme`.
- The background gradient is set on `body` in `index.css` — this means it applies globally without any component needing to worry about it.
- The `backdrop-blur-lg` + `bg-white/5` combination on cards creates the glassmorphism effect.
- Framer Motion is only used for entry animations (`opacity` + `y` transforms). No layout animations or complex sequences — keeping it lightweight.

---

## Known limitations

- No TypeScript — prop types aren't validated at the component boundary.
- The `role` is not persisted to localStorage, so it resets to "viewer" on every page load.
- No sorting on the transaction table — only search filtering is implemented.
- Empty states for the charts could be more informative.


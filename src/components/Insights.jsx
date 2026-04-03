import { useMemo } from "react";
import { useApp } from "../context/AppContext";


export default function Insights() {
  const { transactions, income: totalIncome, expense: totalExpense } = useApp();

  const data = useMemo(() => {
    if (!transactions.length) return null;

    // Category Aggregation
    const expenseMap = {};
    const incomeMap = {};

    transactions.forEach((t) => {
      if (t.type === "expense") {
        expenseMap[t.category] =
          (expenseMap[t.category] || 0) + t.amount;
      } else {
        incomeMap[t.category] =
          (incomeMap[t.category] || 0) + t.amount;
      }
    });

    const getMaxCategory = (map) => {
      const keys = Object.keys(map);
      if (!keys.length) return "None";
      return keys.reduce((a, b) => (map[a] > map[b] ? a : b));
    };

    const highestExpense = getMaxCategory(expenseMap);
    const highestIncome = getMaxCategory(incomeMap);

    // Monthly Trend
    const monthly = {};

    transactions.forEach((t) => {
      const month = t.date.slice(0, 7);
      if (!monthly[month]) {
        monthly[month] = { income: 0, expense: 0 };
      }
      monthly[month][t.type] += t.amount;
    });

    const months = Object.keys(monthly).sort();
    const last = months[months.length - 1];
    const prev = months[months.length - 2];

    let trend = "No previous data";

    if (prev) {
      const diff =
        monthly[last].expense - monthly[prev].expense;

      trend =
        diff > 0
          ? `Spending increased by ₹${diff}`
          : `Spending decreased by ₹${Math.abs(diff)}`;
    }

    // Savings Rate
    const savingsRate =
      totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
        : 0;

    // Smart Insight
    let health = "";

    if (totalExpense > totalIncome) {
      health = "Expenses exceed income";
    } else if (savingsRate < 20) {
      health = "Low savings rate";
    } else {
      health = "Healthy financial status";
    }

    return {
      highestExpense,
      highestIncome,
      trend,
      savingsRate,
      health,
    };
  }, [transactions]);

  if (!data) return null;

  return (
    <div className="bg-card/60 backdrop-blur-lg border border-white/10 p-6 rounded-2xl mt-6">
      <h2 className="mb-6 text-2xl font-bold">Insights</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        
        {/* Card 1 */}
        <InsightCard
          title="Top Expense"
          value={data.highestExpense}
          color="text-red-400"
        />

        {/* Card 2 */}
        <InsightCard
          title="Top Income"
          value={data.highestIncome}
          color="text-green-400"
        />

        {/* Card 3 */}
        <InsightCard
          title="Monthly Trend"
          value={data.trend}
          color="text-yellow-400"
        />

        {/* Card 4 */}
        <InsightCard
          title="Savings Rate"
          value={`${data.savingsRate}%`}
          color="text-blue-400"
        />

        {/* Card 5 */}
        <InsightCard
          title="Financial Health"
          value={data.health}
          color="text-purple-400"
        />

      </div>
    </div>
  );
}

// Card Component
function InsightCard({ title, value, color }) {
  return (
    <div className="
      bg-white/5 backdrop-blur-lg border border-white/10
      p-5 rounded-2xl shadow-lg
      hover:scale-105 transition duration-300
    ">
      <p className="text-white-400 text-sm">{title}</p>
      <p className={`mt-2 font-bold text-lg ${color}`}>
        {value}
      </p>
    </div>
  );
}

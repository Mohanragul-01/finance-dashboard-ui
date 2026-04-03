import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";
import { useApp } from "../context/AppContext";


const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#a855f7"];

export default function Charts() {
  const { transactions } = useApp();
  
  // Line Chart
  const trendData = [];
  let balance = 0;
  
  const sortedTx = [...transactions].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );
  sortedTx.forEach((t) => {
    balance += t.type === "income" ? t.amount : -t.amount;
    trendData.push({
      date: t.date,
      balance,
    });
  });

  
  // Pie Chart
  const categoryMap = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      categoryMap[t.category] =
      (categoryMap[t.category] || 0) + t.amount;
    }
  });
  
  const pieData = Object.keys(categoryMap).map((key) => ({
    name: key,
    value: categoryMap[key],
  }));

  if (!trendData.length) return (
    <p className="text-gray-400 text-center mt-6">No transaction data to display.</p>
  );

  return (
    <div className="grid md:grid-cols-2 gap-6 mt-6">
      {/* Line Chart */}
      <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-lg">
        <h2 className="mb-6 text-2xl font-bold">
          Balance Trend
        </h2>

        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={trendData}>
            {/* Gradient */}
            <defs>
              <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>

            {/* X Axis */}
            <XAxis 
              dataKey="date"
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            {/* Y Axis */}
            <YAxis 
              tick={{ fill: "#9ca3af", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            {/* Tooltip */}
            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "none",
                borderRadius: "10px",
                color: "#fff",
              }}
            />

            {/* Line */}
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#6366f1"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
              fill="url(#colorBalance)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-lg">
        <h2 className="mb-6 text-2xl font-bold">
          Spending Breakdown
        </h2>
        {pieData.length === 0 ? (
          <p className="text-gray-400 text-center mt-10">No expense data yet.</p>
          ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                stroke="none"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-gray-300 text-sm"
              >
                Expenses
              </text>

              {/* Tooltip */}
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "none",
                  borderRadius: "10px",
                  color: "#fff",
                }}
                formatter={(value) => `$${value}`}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

import { motion } from "framer-motion";


export default function SummaryCard({ title, value, type }) {
  const colorMap = {
    income: "text-green-400",
    expense: "text-red-400",
    balance: "text-blue-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white/5 backdrop-blur-lg border border-white/10 p-5 rounded-2xl shadow-lg
                 hover:scale-105 hover:shadow-[0_0_25px_rgba(79,70,229,0.3)] transition"
    >
      <h3 className="text-gray-400 text-sm">{title}</h3>
      <p className={`text-2xl font-bold mt-2 ${colorMap[type]}`}>{value}</p>

    </motion.div>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useTransactionForm } from "../hooks/useTransactionForm";


export default function AddTransaction() {
  const { transactions, setTransactions, role } = useApp();
  const { form, handleChange, reset } = useTransactionForm();

  if (role !== "admin") return null;

  const handleSubmit = () => {
    if (!form.amount || !form.category) return;

    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      amount: Number(form.amount),
      category: form.category,
      type: form.type,
    };

    setTransactions([newTx, ...transactions]);
    reset();
  };

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-card/60 backdrop-blur-lg border border-white/10 p-6 rounded-2xl mt-6"
    >
      <h2 className="mb-6 text-2xl font-bold">Add Transaction</h2>

      <div className="flex gap-3 flex-wrap items-end">
        <label className="flex flex-col gap-1 text-sm text-gray-400">
          Amount
          <input
            className="bg-gray-900 border border-gray-700 px-3 py-2 rounded-lg focus:outline-none text-white"
            type="number" min="0" placeholder="0" value={form.amount}
            onChange={handleChange("amount")}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-gray-400">
          Category
          <input
            className="bg-gray-900 border border-gray-700 px-3 py-2 rounded-lg focus:outline-none text-white"
            placeholder="e.g. Food" value={form.category} onChange={handleChange("category")}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-gray-400">
            Type
            <select
              className="bg-dark px-3 py-2.5 rounded-lg border border-gray-700 focus:outline-none text-white"
              value={form.type} onChange={handleChange("type")}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>

        <button
          onClick={handleSubmit}
          className="cursor-pointer px-6 py-1.5 mb-1.25 rounded bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white"
        >
          Add
        </button>
      </div>
    </motion.div>
  );
}

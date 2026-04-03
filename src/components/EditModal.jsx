import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTransactionForm } from "../hooks/useTransactionForm";


export default function EditModal({ isOpen, onClose, onSave, transaction }) {
  const { form, setForm, handleChange } = useTransactionForm();
  useEffect(() => {
    if (transaction) {
      setForm({
        amount: transaction.amount || "",
        category: transaction.category || "",
        type: transaction.type || "expense",
      });
    }
  }, [transaction]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <motion.div
        className="bg-card/80 backdrop-blur-lg border border-white/10 p-6 rounded-2xl w-[90%] max-w-md"
        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      >
        <h2 className="text-xl font-semibold mb-4">Edit Transaction</h2>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm text-gray-400">
            Amount
            <input
              className="bg-gray-900 border border-gray-700 px-3 py-2 rounded-lg focus:outline-none text-white"
              type="number" min="0" placeholder="0" value={form.amount} onChange={handleChange("amount")}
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
              className="bg-dark px-3 py-4 rounded-lg border border-gray-700 focus:outline-none text-white"
              value={form.type} onChange={handleChange("type")}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button className="px-4 py-2 rounded bg-gray-600 cursor-pointer" onClick={onClose}>
            Cancel
          </button>

          <button className="px-4 py-2 rounded bg-primary cursor-pointer" onClick={() => onSave(form)}>
            Save
          </button>
        </div>
      </motion.div>
    </div>
  );
}

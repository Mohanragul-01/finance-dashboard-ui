import { useState } from "react";
import EditModal from "./EditModal";
import { useApp } from "../context/AppContext";


export default function TransactionTable() {
  const { transactions, setTransactions, search, setSearch, role } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const handleEdit = (tx) => {
    setSelectedTx(tx);
    setIsOpen(true);
  };

  const handleSave = (updated) => {
    setTransactions(
      transactions.map((t) =>
        t.id === selectedTx.id ? {...t, ...updated, amount: Number(updated.amount) }: t
      )
    );
    setIsOpen(false);
  };

  const filtered = transactions.filter((t) =>
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 shadow-xl p-6 rounded-2xl mt-6">
      <div className="flex justify-between items-baseline mb-4 flex-wrap gap-4">
        <h2 className="mb-6 text-2xl font-bold">Transactions</h2>

        {/* Search Bar */}
        <input
          placeholder="Search..."
          value={search}
          className="bg-gray-900 border border-gray-700 px-4 py-2 rounded-lg focus:outline-none"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Transaction Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-400 text-sm uppercase tracking-wide">
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Type</th>
              {role === "admin" && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-t border-gray-800 hover:bg-white/10 transition duration-200">
                <td className="py-3">{t.date}</td>
                <td className="py-3">{t.category}</td>
                <td className="py-3">${t.amount}</td>
                <td className={t.type === "income" ? "text-green-400 py-3" : "text-red-400 py-3"}>
                  {t.type}
                </td>
                {role === "admin" && (
                  <td className="py-3 flex flex-col md:flex-row gap-3">
                    <button
                      onClick={() => handleEdit(t)}
                      className="text-blue-400 hover:underline cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(t.id)}
                      className="text-red-400 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          
          {filtered.length === 0 && (
            <tr>
              <td colSpan={role === "admin" ? 5 : 4} className="text-center py-8 text-gray-400">
                No transactions found.
              </td>
            </tr>
          )}
        
        </table>
        
        <EditModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onSave={handleSave}
          transaction={selectedTx}
        />
      </div>
    
    </div>
  );
}

import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { transactionsData } from "../data/mockData";


const AppContext = createContext();

export const AppProvider = ({ children }) => {

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("transactions");
      return saved ? JSON.parse(saved) : transactionsData;
    } catch {
      return transactionsData;
    }
  });

  const income = useMemo(
    () => transactions
      .filter((t) => t.type === "income")
      .reduce((a, b) => a + b.amount, 0),
    [transactions]
  );

  const expense = useMemo(
    () => transactions
      .filter((t) => t.type === "expense")
      .reduce((a, b) => a + b.amount, 0),
    [transactions]
  );

  const balance = income - expense;

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");

  return (
    <AppContext.Provider
      value={{
        transactions, setTransactions,
        role, setRole,
        search, setSearch,
        income, expense, balance,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

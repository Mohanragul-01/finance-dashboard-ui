import { useState } from "react";

export function useTransactionForm(initial = { amount: "", category: "", type: "expense" }) {
  const [form, setForm] = useState(initial);
  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const reset = () => setForm(initial);
  return { form, setForm, handleChange, reset };
}

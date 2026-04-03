import { motion } from "framer-motion";
import Charts from "../components/Charts";
import Navbar from "../components/NavBar";
import Insights from "../components/Insights";
import { useApp } from "../context/AppContext";
import SummaryCard from "../components/SummaryCard";
import AddTransaction from "../components/AddTransaction";
import TransactionTable from "../components/TransactionTable";


const Dashboard = () => {
  const { income, expense, balance } = useApp();

  return (
    <div>
      {/* Navbar */}
      <Navbar />
      
      {/* Main Content */}
      <div className="p-8">

        {/* Summary */}
        <div className="bg-card/60 backdrop-blur-lg border border-white/10 p-6 rounded-2xl">
          <h2 className="mb-6 text-3xl font-bold">Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SummaryCard title="Total Balance" value={`$${balance}`} type="balance" />
            <SummaryCard title="Income" value={`$${income}`} type="income"/>
            <SummaryCard title="Expenses" value={`$${expense}`} type="expense"/>
          </div>
        </div>

        {/* Admin Add */}
        <AddTransaction />

        {/* Transactions */}
        <TransactionTable />

        {/* Insights */}
        <Insights />

        {/* Charts */}
        <motion.div      
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Charts />
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;

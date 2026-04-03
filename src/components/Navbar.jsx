import { useApp } from "../context/AppContext";


export default function Navbar() {
  const { role, setRole } = useApp();

  return (
    <div className="pt-6 flex justify-between items-end px-8 py-4 border-b border-gray-800">
      
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-green-400 text-transparent bg-clip-text">
        Financial Dashboard
      </h1> 

      <div className="flex bg-white/10 p-1 rounded-lg">
        <button
          onClick={() => setRole("admin")}
          className={`cursor-pointer px-4 py-2 rounded-lg text-sm transition ${
            role === "admin"
              ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white"
              : "text-gray-300"
          }`}
        >
          Admin
        </button>

        <button
          onClick={() => setRole("viewer")}
          className={`cursor-pointer px-4 py-2 rounded-lg text-sm transition ${
            role === "viewer"
              ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white"
              : "text-gray-300"
          }`}
        >
          Viewer
        </button>
      </div>
    </div>
  );
}

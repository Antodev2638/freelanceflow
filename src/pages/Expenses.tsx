import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Plus, Trash2, Loader2, X, TrendingDown } from "lucide-react";

const Expenses = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    label: "",
    amount: "",
    category: "Logiciel",
    date: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false });
    setExpenses(data || []);
    setLoading(false);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("expenses").insert([
      {
        label: newExpense.label,
        amount: parseFloat(newExpense.amount),
        category: newExpense.category,
        date: newExpense.date,
      },
    ]);
    if (!error) {
      setIsModalOpen(false);
      setNewExpense({
        label: "",
        amount: "",
        category: "Logiciel",
        date: new Date().toISOString().split("T")[0],
      });
      fetchExpenses();
    }
  };

  const deleteExpense = async (id: number) => {
    if (confirm("Supprimer cette dépense ?")) {
      await supabase.from("expenses").delete().eq("id", id);
      fetchExpenses();
    }
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dépenses</h1>
          <p className="text-slate-500">
            Suivez vos frais professionnels et abonnements.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-rose-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-rose-700 transition-all shadow-md shadow-rose-100"
        >
          <Plus size={20} /> <span>Ajouter une dépense</span>
        </button>
      </div>

      {/* Résumé rapide */}
      <div className="bg-rose-50 border border-rose-100 p-6 rounded-2xl flex items-center space-x-4">
        <div className="p-3 bg-white text-rose-600 rounded-xl shadow-sm">
          <TrendingDown size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-rose-800 uppercase tracking-wider">
            Total des dépenses
          </p>
          <p className="text-3xl font-black text-rose-900">
            {totalExpenses.toLocaleString()} €
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-rose-600" size={40} />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Date / Libellé
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Catégorie
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Montant
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr
                  key={exp.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{exp.label}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(exp.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                      {exp.category}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-rose-600">
                    -{exp.amount} €
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => deleteExpense(exp.id)}
                      className="text-slate-300 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {expenses.length === 0 && (
            <p className="text-center text-slate-400 py-12 italic">
              Aucune dépense enregistrée.
            </p>
          )}
        </div>
      )}

      {/* Modale */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Nouvelle Dépense</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Libellé
                </label>
                <input
                  required
                  className="w-full p-2.5 border rounded-xl"
                  value={newExpense.label}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, label: e.target.value })
                  }
                  placeholder="ex: Abonnement Adobe CC"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Montant (€)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full p-2.5 border rounded-xl"
                    value={newExpense.amount}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, amount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input
                    required
                    type="date"
                    className="w-full p-2.5 border rounded-xl"
                    value={newExpense.date}
                    onChange={(e) =>
                      setNewExpense({ ...newExpense, date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Catégorie
                </label>
                <select
                  className="w-full p-2.5 border rounded-xl"
                  value={newExpense.category}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, category: e.target.value })
                  }
                >
                  <option value="Logiciel">Logiciel / SaaS</option>
                  <option value="Matériel">Matériel informatique</option>
                  <option value="Transport">Transport / Déplacement</option>
                  <option value="Marketing">Marketing / Pub</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-all"
              >
                Enregistrer la dépense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;

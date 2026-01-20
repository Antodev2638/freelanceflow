import { useState, useEffect } from "react";
import { UserPlus, Search, Mail, X, Loader2, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";

interface Client {
  id: number;
  name: string;
  email: string;
  company: string;
  status: string;
}

const Clients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    company: "",
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Erreur:", error.message);
    } else {
      setClients(data || []);
    }
    setLoading(false);
  };

  // VERSION SÉCURISÉE (Celle-ci remplace les deux précédentes)
  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("Session expirée. Veuillez vous reconnecter.");
      return;
    }

    const { data, error } = await supabase
      .from("clients")
      .insert([
        {
          name: newClient.name,
          email: newClient.email,
          company: newClient.company,
          status: "Actif",
          user_id: user.id,
        },
      ])
      .select();

    if (error) {
      alert("Erreur lors de l'ajout : " + error.message);
    } else if (data) {
      setClients([data[0], ...clients]);
      setIsModalOpen(false);
      setNewClient({ name: "", email: "", company: "" });
    }
  };

  const handleDeleteClient = async (id: number) => {
    if (window.confirm("Voulez-vous vraiment supprimer ce client ?")) {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) {
        alert("Erreur lors de la suppression : " + error.message);
      } else {
        setClients(clients.filter((c) => c.id !== id));
      }
    }
  };

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Mes Clients</h1>
          <p className="text-slate-500 text-sm mt-1">
            Gérez votre base de données clients en temps réel.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all shadow-md active:scale-95"
        >
          <UserPlus size={18} />
          <span className="font-medium">Nouveau Client</span>
        </button>
      </div>

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={18}
        />
        <input
          type="text"
          placeholder="Rechercher par nom ou entreprise..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white shadow-sm"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
          <p className="text-slate-500 animate-pulse">
            Connexion à la base de données...
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Nom & Email
                </th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Entreprise
                </th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Statut
                </th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  className="hover:bg-indigo-50/30 transition-colors group"
                >
                  <td className="p-4">
                    <div className="font-semibold text-slate-900">
                      {client.name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center mt-0.5">
                      <Mail size={12} className="mr-1" /> {client.email}
                    </div>
                  </td>
                  <td className="p-4 text-slate-600 text-sm">
                    {client.company || "—"}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-[11px] font-bold uppercase">
                      {client.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDeleteClient(client.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredClients.length === 0 && (
            <div className="p-12 text-center text-slate-400 italic">
              Aucun résultat trouvé.
            </div>
          )}
        </div>
      )}

      {/* MODALE DE CRÉATION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900">
                Nouveau Client
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nom complet
                </label>
                <input
                  required
                  type="text"
                  placeholder="ex: Jean Valjean"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newClient.name}
                  onChange={(e) =>
                    setNewClient({ ...newClient, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Email professionnel
                </label>
                <input
                  required
                  type="email"
                  placeholder="jean@entreprise.fr"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newClient.email}
                  onChange={(e) =>
                    setNewClient({ ...newClient, email: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Entreprise
                </label>
                <input
                  type="text"
                  placeholder="Nom de la société"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newClient.company}
                  onChange={(e) =>
                    setNewClient({ ...newClient, company: e.target.value })
                  }
                />
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg transition-all active:scale-[0.98]"
                >
                  Enregistrer le client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Plus, Trash2, Tag, Loader2, X } from "lucide-react";

const Services = () => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newService, setNewService] = useState({
    label: "",
    unit_price: "",
    description: "",
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    const { data } = await supabase.from("services").select("*").order("label");
    setServices(data || []);
    setLoading(false);
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("services").insert([
      {
        label: newService.label,
        unit_price: parseFloat(newService.unit_price),
        description: newService.description,
      },
    ]);
    if (!error) {
      setIsModalOpen(false);
      setNewService({ label: "", unit_price: "", description: "" });
      fetchServices();
    }
  };

  const deleteService = async (id: number) => {
    await supabase.from("services").delete().eq("id", id);
    fetchServices();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Catalogue de Services
          </h1>
          <p className="text-slate-500">
            Enregistrez vos prestations pour facturer plus vite.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition-all"
        >
          <Plus size={20} /> <span>Ajouter un service</span>
        </button>
      </div>

      {loading ? (
        <Loader2 className="animate-spin mx-auto mt-20" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s) => (
            <div
              key={s.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm group relative"
            >
              <button
                onClick={() => deleteService(s.id)}
                className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Tag size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{s.label}</h3>
                  <p className="text-2xl font-black text-indigo-600 mt-1">
                    {s.unit_price} €
                  </p>
                  <p className="text-sm text-slate-500 mt-2">
                    {s.description || "Pas de description"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Nouveau Service</h2>
              <button onClick={() => setIsModalOpen(false)}>
                <X />
              </button>
            </div>
            <form onSubmit={handleAddService} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Nom du service
                </label>
                <input
                  required
                  className="w-full p-2.5 border rounded-xl"
                  value={newService.label}
                  onChange={(e) =>
                    setNewService({ ...newService, label: e.target.value })
                  }
                  placeholder="ex: Création de Logo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Prix unitaire (€)
                </label>
                <input
                  required
                  type="number"
                  className="w-full p-2.5 border rounded-xl"
                  value={newService.unit_price}
                  onChange={(e) =>
                    setNewService({ ...newService, unit_price: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Description (optionnel)
                </label>
                <textarea
                  className="w-full p-2.5 border rounded-xl"
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      description: e.target.value,
                    })
                  }
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold"
              >
                Enregistrer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;

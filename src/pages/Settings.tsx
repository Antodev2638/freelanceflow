import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Save, Loader2, Building2 } from "lucide-react";

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    address: "",
    siret: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("settings")
        .select("*")
        .eq("id", user.id)
        .single();
      if (data) setProfile(data);
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("settings").upsert({
      id: user?.id,
      ...profile,
      updated_at: new Date(),
    });

    if (error) alert(error.message);
    else alert("Paramètres enregistrés !");
    setSaving(false);
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-indigo-600" />
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Paramètres</h1>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <Building2 className="text-indigo-600" />
          <h2 className="text-xl font-semibold">
            Informations de l'entreprise
          </h2>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nom ou Entreprise
            </label>
            <input
              type="text"
              className="w-full p-2 border rounded-lg"
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
              placeholder="ex: Jean Dupont Design"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Adresse complète
            </label>
            <textarea
              className="w-full p-2 border rounded-lg"
              rows={3}
              value={profile.address}
              onChange={(e) =>
                setProfile({ ...profile, address: e.target.value })
              }
              placeholder="123 Rue de..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              SIRET
            </label>
            <input
              type="text"
              className="w-full p-2 border rounded-lg"
              value={profile.siret}
              onChange={(e) =>
                setProfile({ ...profile, siret: e.target.value })
              }
              placeholder="123 456..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold flex items-center justify-center space-x-2"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
            <span>
              {saving ? "Enregistrement..." : "Enregistrer les modifications"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;

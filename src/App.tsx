import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { supabase } from "./lib/supabase";
import type { Session } from "@supabase/supabase-js";

// Composants & Pages
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Login from "./pages/Login";
import Invoices from "./pages/Invoices";
import Settings from "./pages/Settings";
import Services from "./pages/Services";
import Expenses from "./pages/Expenses";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Vérifier si une session existe déjà au chargement
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Écouter les changements d'état (Connexion / Déconnexion)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Affichage d'un écran de chargement propre
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium">
            Chargement de votre espace...
          </p>
        </div>
      </div>
    );
  }

  // Si l'utilisateur n'est pas connecté, on affiche uniquement la page Login
  if (!session) {
    return <Login />;
  }

  // Si l'utilisateur est connecté, on affiche l'application complète
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex">
        {/* La Sidebar est visible sur toutes les pages une fois connecté */}
        <Sidebar />

        <main className="flex-1 p-10">
          <div className="max-w-5xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/services" element={<Services />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/settings" element={<Settings />} />
              {/* Redirection automatique si la route n'existe pas */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;

import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  User,
  Settings,
  Tag,
  CreditCard,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";

const Sidebar = () => {
  const location = useLocation();
  const [userEmail, setUserEmail] = useState<string | undefined>("");

  // Récupérer l'utilisateur actuel au chargement
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const menuItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/clients", icon: Users, label: "Clients" },
    { path: "/invoices", icon: FileText, label: "Factures" },
    { path: "/services", icon: Tag, label: "Services" },
    { path: "/expenses", icon: CreditCard, label: "Dépenses" },
    { path: "/settings", icon: Settings, label: "Paramètres" },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-indigo-600 tracking-tight">
          FreelanceFlow
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Section Utilisateur & Déconnexion */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center space-x-3 px-3 py-2 bg-slate-50 rounded-lg">
          <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
            <User size={16} />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-medium text-slate-900 truncate">
              {userEmail || "Utilisateur"}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

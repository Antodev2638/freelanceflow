import { useEffect, useState } from "react";
import { Euro, Clock, Loader2, TrendingDown, Wallet } from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    pendingInvoicesCount: 0,
    clientCount: 0,
    chartData: [] as { name: string; revenus: number; depenses: number }[],
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);

    // 1. Nombre de clients
    const { count: clients } = await supabase
      .from("clients")
      .select("*", { count: "exact", head: true });

    // 2. Factures
    const { data: invoices } = await supabase
      .from("invoices")
      .select("amount, status, created_at")
      .order("created_at", { ascending: true });

    // 3. Dépenses
    const { data: expenses } = await supabase
      .from("expenses")
      .select("amount, date")
      .order("date", { ascending: true });

    if (invoices && expenses) {
      // CA Total (Payé)
      const revenue = invoices
        .filter((inv) => inv.status === "Payée")
        .reduce((sum, inv) => sum + inv.amount, 0);

      // Dépenses Totales
      const totalExp = expenses.reduce((sum, exp) => sum + exp.amount, 0);

      // Factures en attente
      const pendingCount = invoices.filter(
        (inv) => inv.status === "En attente"
      ).length;

      // Groupement des données par mois pour le graphique
      const monthlyData: {
        [key: string]: { revenus: number; depenses: number };
      } = {};

      // On traite les revenus
      invoices.forEach((inv) => {
        if (inv.status === "Payée") {
          const month = new Date(inv.created_at).toLocaleDateString("fr-FR", {
            month: "short",
          });
          if (!monthlyData[month])
            monthlyData[month] = { revenus: 0, depenses: 0 };
          monthlyData[month].revenus += inv.amount;
        }
      });

      // On traite les dépenses
      expenses.forEach((exp) => {
        const month = new Date(exp.date).toLocaleDateString("fr-FR", {
          month: "short",
        });
        if (!monthlyData[month])
          monthlyData[month] = { revenus: 0, depenses: 0 };
        monthlyData[month].depenses += exp.amount;
      });

      const chartFormatted = Object.keys(monthlyData).map((month) => ({
        name: month,
        revenus: monthlyData[month].revenus,
        depenses: monthlyData[month].depenses,
      }));

      setData({
        totalRevenue: revenue,
        totalExpenses: totalExp,
        pendingInvoicesCount: pendingCount,
        clientCount: clients || 0,
        chartData: chartFormatted,
      });
    }
    setLoading(false);
  };

  const netProfit = data.totalRevenue - data.totalExpenses;

  const statsConfigs = [
    {
      label: "Revenus (Encaissés)",
      value: `${data.totalRevenue.toLocaleString()} €`,
      icon: Euro,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Dépenses Totales",
      value: `${data.totalExpenses.toLocaleString()} €`,
      icon: TrendingDown,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      label: "Bénéfice Net",
      value: `${netProfit.toLocaleString()} €`,
      icon: Wallet,
      color: netProfit >= 0 ? "text-indigo-600" : "text-red-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Factures en attente",
      value: data.pendingInvoicesCount.toString(),
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Tableau de Bord</h1>
        <p className="text-slate-500">Aperçu de votre rentabilité réelle.</p>
      </header>

      {/* Cartes Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfigs.map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {stat.label}
              </p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {loading ? "..." : stat.value}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      {/* Graphique Comparatif */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800 italic">
              Flux de trésorerie
            </h2>
            <p className="text-sm text-slate-500">
              Comparaison Revenus vs Dépenses
            </p>
          </div>
          <div className="flex space-x-4 text-xs font-bold">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></div>{" "}
              Revenus
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-rose-500 rounded-full mr-2"></div>{" "}
              Dépenses
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="animate-spin" />
            </div>
          ) : data.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.chartData}>
                <defs>
                  <linearGradient id="colorRevenus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="colorDepenses"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  tickFormatter={(val) => `${val}€`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenus"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenus)"
                />
                <Area
                  type="monotone"
                  dataKey="depenses"
                  stroke="#f43f5e"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorDepenses)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed rounded-xl">
              <p>Aucune donnée disponible pour le graphique</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

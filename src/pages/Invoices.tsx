import { useState, useEffect } from "react";
import {
  Trash2,
  Plus,
  Loader2,
  FileText,
  CheckCircle,
  Clock,
  Download,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Invoice {
  id: number;
  amount: number;
  description: string;
  status: string;
  created_at: string;
  clients: any;
}

const Invoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<
    { id: number; name: string; company: string; email: string }[]
  >([]);
  const [services, setServices] = useState<any[]>([]);
  const [userSettings, setUserSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newInvoice, setNewInvoice] = useState({
    amount: "",
    description: "",
    client_id: "",
    status: "En attente",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: invData } = await supabase
      .from("invoices")
      .select(
        `id, amount, description, status, created_at, clients ( name, company, email )`
      )
      .order("created_at", { ascending: false });

    const { data: cliData } = await supabase
      .from("clients")
      .select("id, name, company, email");
    const { data: servData } = await supabase
      .from("services")
      .select("*")
      .order("label");
    const { data: settingsData } = await supabase
      .from("settings")
      .select("*")
      .maybeSingle();

    setInvoices((invData as any) || []);
    setClients(cliData || []);
    setServices(servData || []);
    setUserSettings(settingsData);
    setLoading(false);
  };

  const deleteInvoice = async (id: number) => {
    const confirmDelete = window.confirm(
      "Êtes-vous sûr de vouloir supprimer cette facture ?"
    );
    if (confirmDelete) {
      const { error } = await supabase.from("invoices").delete().eq("id", id);
      if (!error) {
        setInvoices(invoices.filter((inv) => inv.id !== id));
      } else {
        alert("Erreur lors de la suppression");
      }
    }
  };

  const exportToCSV = () => {
    const headers = [
      "Date;Facture;Client;Entreprise;Description;Montant;Statut",
    ];
    const rows = invoices.map((inv) => {
      return [
        new Date(inv.created_at).toLocaleDateString(),
        `INV-${inv.id}`,
        inv.clients?.name,
        inv.clients?.company,
        inv.description.replace(/;/g, ","),
        inv.amount,
        inv.status,
      ].join(";");
    });

    const csvContent = "\uFEFF" + [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `compta_factures_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleServiceChange = (serviceId: string) => {
    const selected = services.find((s) => s.id.toString() === serviceId);
    if (selected) {
      setNewInvoice({
        ...newInvoice,
        amount: selected.unit_price.toString(),
        description: selected.label,
      });
    }
  };

  const handleAddInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from("invoices")
      .insert([
        {
          amount: parseFloat(newInvoice.amount),
          description: newInvoice.description,
          client_id: parseInt(newInvoice.client_id),
          status: newInvoice.status,
        },
      ])
      .select(
        `id, amount, description, status, created_at, clients ( name, company, email )`
      );

    if (!error && data) {
      setInvoices([data[0] as any, ...invoices]);
      setIsModalOpen(false);
      setNewInvoice({
        amount: "",
        description: "",
        client_id: "",
        status: "En attente",
      });
    }
  };

  const generatePDF = (invoice: Invoice) => {
    const doc = new jsPDF();
    const myName = userSettings?.full_name || "VOTRE NOM";
    const myAddress = userSettings?.address || "Adresse non configurée";
    const mySiret = userSettings?.siret || "SIRET non configuré";

    doc.setFontSize(18);
    doc.setTextColor(79, 70, 229);
    doc.text(myName.toUpperCase(), 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    const splitAddress = doc.splitTextToSize(myAddress, 80);
    doc.text(splitAddress, 14, 28);
    const siretY = 28 + splitAddress.length * 5;
    doc.text(`SIRET: ${mySiret}`, 14, siretY);

    doc.setTextColor(0);
    doc.text(`FACTURE N° INV-${invoice.id}`, 140, 20);
    doc.text(
      `Date: ${new Date(invoice.created_at).toLocaleDateString()}`,
      140,
      27
    );

    doc.setFillColor(248, 250, 252);
    doc.rect(130, 45, 65, 30, "F");
    doc.text("DESTINATAIRE :", 135, 52);
    doc.setFont("helvetica", "bold");
    doc.text(`${invoice.clients?.company || invoice.clients?.name}`, 135, 59);
    doc.setFont("helvetica", "normal");
    doc.text(`${invoice.clients?.email || ""}`, 135, 66);

    autoTable(doc, {
      startY: 85,
      head: [["Description", "Qté", "Prix Unit. HT", "Montant HT"]],
      body: [
        [
          invoice.description || "Prestation",
          "1",
          `${invoice.amount} €`,
          `${invoice.amount} €`,
        ],
      ],
      headStyles: { fillColor: [79, 70, 229] },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL NET À PAYER:", 120, finalY + 10);
    doc.text(`${invoice.amount} €`, 175, finalY + 10);

    doc.save(`Facture_INV-${invoice.id}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Facturation</h1>
          <p className="text-slate-500">
            Gérez vos revenus et exportez vos données.
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportToCSV}
            className="border border-slate-200 bg-white text-slate-600 px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-slate-50 transition-all"
          >
            <FileText size={20} />
            <span className="font-medium">Exporter CSV</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-indigo-700 shadow-md transition-all active:scale-95"
          >
            <Plus size={20} />
            <span className="font-medium">Créer une facture</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-600" size={40} />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Facture / Date
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Client
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Montant
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500">
                  Statut
                </th>
                <th className="p-4 text-xs font-bold uppercase text-slate-500 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4">
                    <div className="font-bold text-slate-900">INV-{inv.id}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm font-medium text-slate-700">
                      {inv.clients?.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {inv.clients?.company}
                    </div>
                  </td>
                  <td className="p-4 font-bold text-slate-900">
                    {inv.amount} €
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase flex items-center w-fit space-x-1 ${
                        inv.status === "Payée"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {inv.status === "Payée" ? (
                        <CheckCircle size={10} />
                      ) : (
                        <Clock size={10} />
                      )}
                      <span>{inv.status}</span>
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => generatePDF(inv)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      title="Télécharger PDF"
                    >
                      <Download size={18} />
                    </button>
                    <button
                      onClick={() => deleteInvoice(inv.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                      title="Supprimer"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && (
            <p className="text-center text-slate-400 py-12 italic">
              Aucune facture enregistrée.
            </p>
          )}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                Nouvelle Facture
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddInvoice} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Client
                  </label>
                  <select
                    required
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    value={newInvoice.client_id}
                    onChange={(e) =>
                      setNewInvoice({
                        ...newInvoice,
                        client_id: e.target.value,
                      })
                    }
                  >
                    <option value="">Choisir...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Montant (€)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full p-2.5 border border-slate-200 rounded-xl"
                    value={newInvoice.amount}
                    onChange={(e) =>
                      setNewInvoice({ ...newInvoice, amount: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-indigo-700 mb-1">
                  Service enregistré
                </label>
                <select
                  className="w-full p-2.5 border border-indigo-100 bg-indigo-50/30 rounded-xl text-sm"
                  onChange={(e) => handleServiceChange(e.target.value)}
                >
                  <option value="">-- Sélectionner un service --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.unit_price}€)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                  value={newInvoice.description}
                  onChange={(e) =>
                    setNewInvoice({
                      ...newInvoice,
                      description: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Statut
                </label>
                <select
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
                  value={newInvoice.status}
                  onChange={(e) =>
                    setNewInvoice({ ...newInvoice, status: e.target.value })
                  }
                >
                  <option value="En attente">En attente</option>
                  <option value="Payée">Payée</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
              >
                Enregistrer et Fermer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;

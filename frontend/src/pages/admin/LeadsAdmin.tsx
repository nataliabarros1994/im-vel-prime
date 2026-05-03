import { useEffect, useState } from "react";
import { FileText, FileSpreadsheet } from "lucide-react";
import { api } from "../../lib/api";
import { downloadReport } from "../../lib/download";
import { Lead } from "../../types";

const statuses: Lead["status"][] = ["NEW", "CONTACTED", "CONVERTED", "LOST"];
const labels: Record<Lead["status"], string> = {
  NEW: "Novo",
  CONTACTED: "Em contato",
  CONVERTED: "Convertido",
  LOST: "Perdido",
};

export default function LeadsAdmin() {
  const [leads, setLeads] = useState<Lead[]>([]);
  async function load() {
    const r = await api.get("/leads");
    setLeads(r.data);
  }
  useEffect(() => { load(); }, []);

  async function setStatus(id: string, status: Lead["status"]) {
    await api.patch(`/leads/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Leads</h1>
          <p className="text-sm text-slate-500">{leads.length} contatos recebidos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadReport("/reports/leads.pdf", `leads-${Date.now()}.pdf`)}
            className="btn-secondary"
          >
            <FileText className="h-4 w-4" /> Exportar PDF
          </button>
          <button
            onClick={() => downloadReport("/reports/leads.xlsx", `leads-${Date.now()}.xlsx`)}
            className="btn-secondary"
          >
            <FileSpreadsheet className="h-4 w-4" /> Exportar Excel
          </button>
        </div>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900">
            <tr>
              <th className="p-3 text-left">Nome</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Telefone</th>
              <th className="p-3 text-left">Imóvel</th>
              <th className="p-3 text-left">Data</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-3 font-medium">{l.name}</td>
                <td className="p-3">{l.email}</td>
                <td className="p-3">{l.phone}</td>
                <td className="p-3 text-xs">{l.property?.title || "—"}</td>
                <td className="p-3 text-xs">{new Date(l.createdAt).toLocaleDateString("pt-BR")}</td>
                <td className="p-3">
                  <select
                    className="input max-w-[160px]"
                    value={l.status}
                    onChange={(e) => setStatus(l.id, e.target.value as Lead["status"])}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{labels[s]}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

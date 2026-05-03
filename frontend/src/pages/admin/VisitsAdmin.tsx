import { useEffect, useState } from "react";
import { FileText, FileSpreadsheet } from "lucide-react";
import { api } from "../../lib/api";
import { downloadReport } from "../../lib/download";

const statuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
const labels: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Concluída",
};

export default function VisitsAdmin() {
  const [visits, setVisits] = useState<any[]>([]);
  async function load() {
    const r = await api.get("/visits");
    setVisits(r.data);
  }
  useEffect(() => { load(); }, []);

  async function setStatus(id: string, status: string) {
    await api.patch(`/visits/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Visitas</h1>
          <p className="text-sm text-slate-500">{visits.length} agendadas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadReport("/reports/visits.pdf", `visitas-${Date.now()}.pdf`)}
            className="btn-secondary"
          >
            <FileText className="h-4 w-4" /> Exportar PDF
          </button>
          <button
            onClick={() => downloadReport("/reports/visits.xlsx", `visitas-${Date.now()}.xlsx`)}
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
              <th className="p-3 text-left">Cliente</th>
              <th className="p-3 text-left">Imóvel</th>
              <th className="p-3 text-left">Data</th>
              <th className="p-3 text-left">Hora</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {visits.map((v) => (
              <tr key={v.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-3 font-medium">{v.user?.name || "Visitante"}</td>
                <td className="p-3 text-xs">{v.property?.title}</td>
                <td className="p-3 text-xs">{new Date(v.date).toLocaleDateString("pt-BR")}</td>
                <td className="p-3 text-xs">{v.time}</td>
                <td className="p-3">
                  <select
                    className="input max-w-[160px]"
                    value={v.status}
                    onChange={(e) => setStatus(v.id, e.target.value)}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{labels[s]}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {visits.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">Nenhuma visita ainda.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Building2, MessageSquare, Calendar, CheckCircle } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { api } from "../../lib/api";
import { propertyTypeLabel } from "../../lib/format";

const leadStatusColors: Record<string, string> = {
  NEW: "#3b82f6",
  CONTACTED: "#f59e0b",
  CONVERTED: "#10b981",
  LOST: "#ef4444",
};
const leadStatusLabel: Record<string, string> = {
  NEW: "Novo",
  CONTACTED: "Em contato",
  CONVERTED: "Convertido",
  LOST: "Perdido",
};

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api.get("/agents/dashboard").then((r) => setData(r.data));
  }, []);
  if (!data) return <div className="text-slate-500">Carregando...</div>;

  const cards = [
    { label: "Imóveis ativos", value: data.activeProps, Icon: Building2, color: "text-brand-600" },
    { label: "Leads do mês", value: data.leadsMonth, Icon: MessageSquare, color: "text-amber-500" },
    { label: "Visitas do mês", value: data.visitsMonth, Icon: Calendar, color: "text-violet-500" },
    { label: "Vendidos/Alugados", value: data.soldOrRented, Icon: CheckCircle, color: "text-emerald-500" },
  ];

  const byType = (data.byType as { type: string; count: number }[]).map((b) => ({
    name: propertyTypeLabel[b.type] || b.type,
    qtd: b.count,
  }));

  const byStatus = (data.leadsByStatus as { status: string; count: number }[]).map((b) => ({
    name: leadStatusLabel[b.status] || b.status,
    value: b.count,
    color: leadStatusColors[b.status] || "#94a3b8",
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold">Dashboard</h1>
        <p className="text-sm text-slate-500">Visão geral em tempo real</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{label}</span>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="mt-2 text-3xl font-extrabold">{value}</div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-bold">Leads e visitas — últimos 6 meses</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.monthly} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1f5ff0" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#1f5ff0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gVisits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:!stroke-slate-800" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Legend />
              <Area type="monotone" dataKey="leads" name="Leads" stroke="#1f5ff0" fill="url(#gLeads)" strokeWidth={2} />
              <Area type="monotone" dataKey="visits" name="Visitas" stroke="#10b981" fill="url(#gVisits)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Imóveis por tipo</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:!stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Bar dataKey="qtd" name="Quantidade" fill="#1f5ff0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold">Leads por status</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {byStatus.map((s) => <Cell key={s.name} fill={s.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

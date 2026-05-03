import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AgentsAdmin() {
  const [agents, setAgents] = useState<any[]>([]);
  useEffect(() => {
    api.get("/agents/admin/all").then((r) => setAgents(r.data));
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Corretores</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex items-center gap-3">
              {a.photo && <img src={a.photo} alt={a.user.name} loading="lazy" decoding="async" className="h-14 w-14 rounded-full object-cover" />}
              <div>
                <div className="font-semibold">{a.user.name}</div>
                <div className="text-xs text-slate-500">{a.specialty}</div>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-600">{a.bio}</p>
            <div className="mt-3 text-xs text-slate-500">
              {a.user.email} · {a.user.phone}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

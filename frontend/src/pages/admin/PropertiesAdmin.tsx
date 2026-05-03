import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import { api } from "../../lib/api";
import { formatBRL, propertyTypeLabel, purposeLabel } from "../../lib/format";

export default function PropertiesAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await api.get("/properties/admin/all");
    setItems(r.data);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function toggle(id: string) {
    await api.patch(`/properties/${id}/toggle`);
    load();
  }
  async function remove(id: string) {
    if (!confirm("Excluir este imóvel?")) return;
    await api.delete(`/properties/${id}`);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Imóveis</h1>
          <p className="text-sm text-slate-500">{items.length} cadastrados</p>
        </div>
        <Link to="/admin/imoveis/novo" className="btn-primary"><Plus className="h-4 w-4" /> Novo</Link>
      </div>
      {loading ? (
        <div className="mt-6">Carregando...</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900">
              <tr>
                <th className="p-3 text-left">Imóvel</th>
                <th className="p-3 text-left">Tipo</th>
                <th className="p-3 text-left">Finalidade</th>
                <th className="p-3 text-left">Preço</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0]?.url && (
                        <img src={p.images[0].url} alt="" loading="lazy" decoding="async" className="h-12 w-16 rounded object-cover" />
                      )}
                      <div>
                        <div className="font-semibold">{p.title}</div>
                        <div className="text-xs text-slate-500">{p.neighborhood}, {p.city}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{propertyTypeLabel[p.type]}</td>
                  <td className="p-3">{purposeLabel[p.purpose]}</td>
                  <td className="p-3">{formatBRL(p.price)}</td>
                  <td className="p-3">
                    <span className={`badge ${p.status === "ACTIVE" ? "" : "!bg-slate-200 !text-slate-700 dark:!bg-slate-800 dark:!text-slate-300"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <Link to={`/admin/imoveis/${p.id}`} className="btn-ghost" aria-label="Editar">
                        <Edit2 className="h-4 w-4" />
                      </Link>
                      <button onClick={() => toggle(p.id)} className="btn-ghost" aria-label="Publicar">
                        {p.status === "ACTIVE" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button onClick={() => remove(p.id)} className="btn-ghost text-rose-600" aria-label="Excluir">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

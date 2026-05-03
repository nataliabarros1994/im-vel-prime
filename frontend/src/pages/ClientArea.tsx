import { useEffect, useState } from "react";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";
import PropertyCard from "../components/PropertyCard";
import FinanceSimulator from "../components/FinanceSimulator";
import Seo from "../components/Seo";
import { Property } from "../types";
import { Link } from "react-router-dom";

export default function ClientArea() {
  const { user } = useAuth();
  const [favs, setFavs] = useState<Array<{ id: string; property: Property }>>([]);
  const [visits, setVisits] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    api.get("/favorites").then((r) => setFavs(r.data));
    api.get("/visits/me").then((r) => setVisits(r.data));
  }, [user]);

  if (!user) return <div className="mx-auto max-w-2xl p-12 text-center">
    Faça <Link to="/login" className="text-brand-600 underline">login</Link> para acessar sua área.
  </div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <Seo title="Minha área" description="Seus favoritos, visitas e simulador de financiamento." noindex />
      <h1 className="text-2xl font-extrabold">Olá, {user.name.split(" ")[0]}</h1>
      <p className="text-sm text-slate-500">Suas informações, favoritos e visitas.</p>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Imóveis favoritos</h2>
        {favs.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Nenhum favorito ainda.</p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favs.map((f) => <PropertyCard key={f.id} p={f.property} />)}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold">Minhas visitas</h2>
        {visits.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Nenhuma visita agendada.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 dark:bg-slate-900">
                <tr>
                  <th className="p-3 text-left">Imóvel</th>
                  <th className="p-3 text-left">Data</th>
                  <th className="p-3 text-left">Hora</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((v) => (
                  <tr key={v.id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="p-3">{v.property?.title}</td>
                    <td className="p-3">{new Date(v.date).toLocaleDateString("pt-BR")}</td>
                    <td className="p-3">{v.time}</td>
                    <td className="p-3"><span className="badge">{v.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold">Simulador de financiamento</h2>
        <FinanceSimulator />
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { api } from "../lib/api";
import PropertyCard from "../components/PropertyCard";
import Seo from "../components/Seo";
import { breadcrumbLd } from "../lib/seo";
import { Property } from "../types";

const PAGE_SIZE = 12;

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [openFilters, setOpenFilters] = useState(false);

  const page = Number(params.get("page") || 1);

  function setParam(k: string, v: string) {
    const p = new URLSearchParams(params);
    if (!v) p.delete(k);
    else p.set(k, v);
    p.delete("page");
    setParams(p);
  }

  useEffect(() => {
    setLoading(true);
    const query: Record<string, string> = { page: String(page), pageSize: String(PAGE_SIZE) };
    params.forEach((v, k) => (query[k] = v));
    api.get("/properties", { params: query }).then((r) => {
      setItems(r.data.items);
      setTotal(r.data.total);
      setLoading(false);
    });
  }, [params, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const filterPanel = (
    <aside className="card space-y-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filtros</h3>
        <button onClick={() => setOpenFilters(false)} className="btn-ghost lg:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div>
        <label className="label">Finalidade</label>
        <select
          className="input"
          value={params.get("purpose") || ""}
          onChange={(e) => setParam("purpose", e.target.value)}
        >
          <option value="">Todas</option>
          <option value="SALE">Comprar</option>
          <option value="RENT">Alugar</option>
        </select>
      </div>
      <div>
        <label className="label">Tipo</label>
        <select className="input" value={params.get("type") || ""} onChange={(e) => setParam("type", e.target.value)}>
          <option value="">Todos</option>
          <option value="APARTMENT">Apartamento</option>
          <option value="HOUSE">Casa</option>
          <option value="LAND">Terreno</option>
          <option value="PENTHOUSE">Cobertura</option>
          <option value="COMMERCIAL">Comercial</option>
          <option value="RURAL">Rural</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Preço mín.</label>
          <input className="input" type="number" value={params.get("minPrice") || ""} onChange={(e) => setParam("minPrice", e.target.value)} />
        </div>
        <div>
          <label className="label">Preço máx.</label>
          <input className="input" type="number" value={params.get("maxPrice") || ""} onChange={(e) => setParam("maxPrice", e.target.value)} />
        </div>
        <div>
          <label className="label">Área mín. (m²)</label>
          <input className="input" type="number" value={params.get("minArea") || ""} onChange={(e) => setParam("minArea", e.target.value)} />
        </div>
        <div>
          <label className="label">Área máx. (m²)</label>
          <input className="input" type="number" value={params.get("maxArea") || ""} onChange={(e) => setParam("maxArea", e.target.value)} />
        </div>
        <div>
          <label className="label">Quartos</label>
          <input className="input" type="number" min="0" value={params.get("bedrooms") || ""} onChange={(e) => setParam("bedrooms", e.target.value)} />
        </div>
        <div>
          <label className="label">Banheiros</label>
          <input className="input" type="number" min="0" value={params.get("bathrooms") || ""} onChange={(e) => setParam("bathrooms", e.target.value)} />
        </div>
        <div>
          <label className="label">Vagas</label>
          <input className="input" type="number" min="0" value={params.get("parking") || ""} onChange={(e) => setParam("parking", e.target.value)} />
        </div>
      </div>
      <div>
        <label className="label">Cidade</label>
        <input className="input" value={params.get("city") || ""} onChange={(e) => setParam("city", e.target.value)} />
      </div>
      <div>
        <label className="label">Bairro</label>
        <input className="input" value={params.get("neighborhood") || ""} onChange={(e) => setParam("neighborhood", e.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={params.get("furnished") === "true"}
            onChange={(e) => setParam("furnished", e.target.checked ? "true" : "")}
          />
          Mobiliado
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={params.get("petsAllowed") === "true"}
            onChange={(e) => setParam("petsAllowed", e.target.checked ? "true" : "")}
          />
          Aceita pets
        </label>
      </div>
      <button
        className="btn-secondary w-full"
        onClick={() => setParams(new URLSearchParams())}
      >
        Limpar filtros
      </button>
    </aside>
  );

  const purpose = params.get("purpose");
  const titlePiece =
    purpose === "SALE" ? "Imóveis à venda" : purpose === "RENT" ? "Imóveis para alugar" : "Imóveis";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Seo
        title={`${titlePiece} em Cabo Frio`}
        description={`${titlePiece} em Cabo Frio e região. Filtros por bairro, preço, quartos e mais. ${total} opções disponíveis na ImóvelPrime.`}
        keywords="imóveis cabo frio, apartamentos cabo frio, casas cabo frio, terrenos cabo frio"
        jsonLd={breadcrumbLd([
          { name: "Início", path: "/" },
          { name: titlePiece, path: "/imoveis" },
        ])}
      />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Imóveis</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{total} resultados</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setOpenFilters(true)} className="btn-secondary lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filtros
          </button>
          <select
            className="input max-w-[200px]"
            value={params.get("sort") || "recent"}
            onChange={(e) => setParam("sort", e.target.value)}
          >
            <option value="recent">Mais recentes</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
            <option value="area_desc">Maior área</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">{filterPanel}</div>
        {openFilters && (
          <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpenFilters(false)} role="presentation">
            <div
              className="absolute right-0 top-0 h-full w-[90%] max-w-sm overflow-y-auto bg-white p-4 dark:bg-slate-950"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Filtros de imóveis"
            >
              {filterPanel}
            </div>
          </div>
        )}
        <div>
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-2 p-4">
                    <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="card p-12 text-center text-slate-500">
              Nenhum imóvel encontrado com esses filtros.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const n = i + 1;
                return (
                  <button
                    key={n}
                    onClick={() => {
                      const p = new URLSearchParams(params);
                      p.set("page", String(n));
                      setParams(p);
                    }}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                      n === page
                        ? "bg-brand-600 text-white"
                        : "border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

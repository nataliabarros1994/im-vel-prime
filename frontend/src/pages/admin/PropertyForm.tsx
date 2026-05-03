import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X, Upload } from "lucide-react";
import { api } from "../../lib/api";

const empty = {
  title: "",
  description: "",
  type: "APARTMENT",
  purpose: "SALE",
  price: 0,
  area: 0,
  bedrooms: 0,
  suites: 0,
  bathrooms: 0,
  parking: 0,
  furnished: false,
  petsAllowed: false,
  address: "",
  city: "Cabo Frio",
  neighborhood: "",
  zipcode: "28905-000",
  condominiumFee: "",
  iptu: "",
  status: "ACTIVE",
  featured: false,
  features: [] as string[],
  images: [] as string[],
};

export default function PropertyForm() {
  const { id } = useParams();
  const isNew = !id || id === "novo";
  const nav = useNavigate();
  const [form, setForm] = useState<any>(empty);
  const [feature, setFeature] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isNew) {
      api.get(`/properties/${id}`).then((r) => {
        const p = r.data.item;
        setForm({
          ...p,
          features: p.features.map((f: any) => f.feature),
          images: p.images.map((i: any) => i.url),
        });
      });
    }
  }, [id, isNew]);

  function set<K extends keyof typeof form>(k: K, v: any) {
    setForm((f: any) => ({ ...f, [k]: v }));
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    try {
      const r = await api.post("/upload/images", fd, { headers: { "Content-Type": "multipart/form-data" } });
      set("images", [...form.images, ...r.data.urls]);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      area: Number(form.area),
      bedrooms: Number(form.bedrooms),
      suites: Number(form.suites),
      bathrooms: Number(form.bathrooms),
      parking: Number(form.parking),
      condominiumFee: form.condominiumFee === "" ? null : Number(form.condominiumFee),
      iptu: form.iptu === "" ? null : Number(form.iptu),
    };
    if (isNew) await api.post("/properties", payload);
    else await api.put(`/properties/${id}`, payload);
    nav("/admin/imoveis");
  }

  function moveImage(i: number, dir: -1 | 1) {
    const arr = [...form.images];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set("images", arr);
  }

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-extrabold">{isNew ? "Novo imóvel" : "Editar imóvel"}</h1>

      <div className="card p-6 space-y-4">
        <div>
          <label className="label">Título</label>
          <input className="input" required value={form.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label className="label">Descrição</label>
          <textarea className="input" rows={4} required value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={form.type} onChange={(e) => set("type", e.target.value)}>
              <option value="APARTMENT">Apartamento</option>
              <option value="HOUSE">Casa</option>
              <option value="LAND">Terreno</option>
              <option value="PENTHOUSE">Cobertura</option>
              <option value="COMMERCIAL">Comercial</option>
              <option value="RURAL">Rural</option>
            </select>
          </div>
          <div>
            <label className="label">Finalidade</label>
            <select className="input" value={form.purpose} onChange={(e) => set("purpose", e.target.value)}>
              <option value="SALE">Venda</option>
              <option value="RENT">Aluguel</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => set("status", e.target.value)}>
              <option value="ACTIVE">Ativo</option>
              <option value="INACTIVE">Inativo</option>
              <option value="SOLD">Vendido</option>
              <option value="RENTED">Alugado</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-bold">Valores</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Preço (R$)</label>
            <input type="number" className="input" required value={form.price} onChange={(e) => set("price", e.target.value)} />
          </div>
          <div>
            <label className="label">Condomínio (R$)</label>
            <input type="number" className="input" value={form.condominiumFee} onChange={(e) => set("condominiumFee", e.target.value)} />
          </div>
          <div>
            <label className="label">IPTU (R$/ano)</label>
            <input type="number" className="input" value={form.iptu} onChange={(e) => set("iptu", e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-bold">Características</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <label className="label">Área (m²)</label>
            <input type="number" className="input" required value={form.area} onChange={(e) => set("area", e.target.value)} />
          </div>
          <div>
            <label className="label">Quartos</label>
            <input type="number" className="input" value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} />
          </div>
          <div>
            <label className="label">Suítes</label>
            <input type="number" className="input" value={form.suites} onChange={(e) => set("suites", e.target.value)} />
          </div>
          <div>
            <label className="label">Banheiros</label>
            <input type="number" className="input" value={form.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} />
          </div>
          <div>
            <label className="label">Vagas</label>
            <input type="number" className="input" value={form.parking} onChange={(e) => set("parking", e.target.value)} />
          </div>
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={form.furnished} onChange={(e) => set("furnished", e.target.checked)} />
            Mobiliado
          </label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={form.petsAllowed} onChange={(e) => set("petsAllowed", e.target.checked)} />
            Aceita pets
          </label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
            Em destaque
          </label>
        </div>

        <div className="mt-6">
          <label className="label">Adicionar diferencial</label>
          <div className="flex gap-2">
            <input className="input" value={feature} onChange={(e) => setFeature(e.target.value)} placeholder="Ex.: Piscina" />
            <button type="button" className="btn-secondary" onClick={() => {
              if (!feature.trim()) return;
              set("features", [...form.features, feature.trim()]);
              setFeature("");
            }}>Adicionar</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {form.features.map((f: string, i: number) => (
              <span key={i} className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs dark:bg-slate-800">
                {f}
                <button type="button" onClick={() => set("features", form.features.filter((_: any, idx: number) => idx !== i))}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-bold">Endereço</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Endereço</label>
            <input className="input" required value={form.address} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div>
            <label className="label">Bairro</label>
            <input className="input" required value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} />
          </div>
          <div>
            <label className="label">Cidade</label>
            <input className="input" required value={form.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div>
            <label className="label">CEP</label>
            <input className="input" value={form.zipcode} onChange={(e) => set("zipcode", e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-bold">Fotos (até 20)</h2>
        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-8 text-sm text-slate-500 hover:border-brand-400 hover:text-brand-600">
          <Upload className="h-5 w-5" />
          <span>{uploading ? "Enviando..." : "Selecionar imagens"}</span>
          <input type="file" multiple accept="image/*" hidden onChange={(e) => uploadFiles(e.target.files)} />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {form.images.map((url: string, i: number) => (
            <div key={i} className="relative">
              <img src={url} alt={`Imagem ${i + 1}`} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => set("images", form.images.filter((_: any, idx: number) => idx !== i))}
                className="absolute right-1 top-1 rounded-full bg-white p-1 shadow"
              >
                <X className="h-3 w-3" />
              </button>
              <div className="absolute bottom-1 left-1 flex gap-1 text-[10px]">
                <button type="button" className="rounded bg-white/90 px-1.5" onClick={() => moveImage(i, -1)}>◀</button>
                <button type="button" className="rounded bg-white/90 px-1.5" onClick={() => moveImage(i, 1)}>▶</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button className="btn-primary">Salvar</button>
        <button type="button" onClick={() => nav("/admin/imoveis")} className="btn-secondary">Cancelar</button>
      </div>
    </form>
  );
}

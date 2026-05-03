import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useState } from "react";

export default function SearchBar() {
  const nav = useNavigate();
  const [purpose, setPurpose] = useState("SALE");
  const [type, setType] = useState("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (purpose) qs.set("purpose", purpose);
    if (type) qs.set("type", type);
    if (city) qs.set("city", city);
    if (neighborhood) qs.set("neighborhood", neighborhood);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    nav(`/imoveis?${qs.toString()}`);
  }

  return (
    <form onSubmit={submit} className="card grid gap-3 p-4 lg:grid-cols-12 lg:items-end lg:p-5">
      <div className="lg:col-span-2">
        <label className="label">Finalidade</label>
        <select className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          <option value="SALE">Comprar</option>
          <option value="RENT">Alugar</option>
        </select>
      </div>
      <div className="lg:col-span-2">
        <label className="label">Tipo</label>
        <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Todos</option>
          <option value="APARTMENT">Apartamento</option>
          <option value="HOUSE">Casa</option>
          <option value="LAND">Terreno</option>
          <option value="PENTHOUSE">Cobertura</option>
          <option value="COMMERCIAL">Comercial</option>
          <option value="RURAL">Rural</option>
        </select>
      </div>
      <div className="lg:col-span-2">
        <label className="label">Cidade</label>
        <input className="input" placeholder="Cabo Frio" value={city} onChange={(e) => setCity(e.target.value)} />
      </div>
      <div className="lg:col-span-2">
        <label className="label">Bairro</label>
        <input className="input" placeholder="Praia do Forte" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
      </div>
      <div className="lg:col-span-2">
        <label className="label">Preço máx.</label>
        <input className="input" type="number" placeholder="R$" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
      </div>
      <div className="lg:col-span-2">
        <button className="btn-primary w-full">
          <Search className="h-4 w-4" />
          Buscar
        </button>
      </div>
    </form>
  );
}

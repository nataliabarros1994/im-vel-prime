import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, Phone, Clock, Home } from "lucide-react";
import { useState } from "react";
import { api, company } from "../lib/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState(false);
  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/newsletter", { email });
      setOk(true);
      setEmail("");
    } catch {
      alert("Não foi possível cadastrar agora");
    }
  }
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800" role="contentinfo">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
              <Home className="h-5 w-5" />
            </div>
            <div className="font-extrabold">{company.name}</div>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Há mais de uma década realizando sonhos em Cabo Frio e região.
            Compra, venda e locação com transparência e atendimento humano.
          </p>
          <p className="mt-3 text-xs text-slate-500">CNPJ: {company.cnpj}</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Links úteis</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/imoveis" className="hover:text-white">Imóveis</Link></li>
            <li><Link to="/imoveis?purpose=SALE" className="hover:text-white">Comprar</Link></li>
            <li><Link to="/imoveis?purpose=RENT" className="hover:text-white">Alugar</Link></li>
            <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link to="/contato" className="hover:text-white">Contato</Link></li>
            <li><Link to="/login" className="hover:text-white">Área do cliente</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Contato</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{company.address}</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" />{company.phone}</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" />{company.email}</li>
            <li className="flex items-center gap-2"><Clock className="h-4 w-4" />{company.hours}</li>
          </ul>
          <div className="mt-3 flex gap-2">
            <a href="#" aria-label="Facebook" className="rounded-full border border-slate-700 p-2 hover:border-white hover:text-white"><Facebook className="h-4 w-4" /></a>
            <a href="#" aria-label="Instagram" className="rounded-full border border-slate-700 p-2 hover:border-white hover:text-white"><Instagram className="h-4 w-4" /></a>
          </div>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Newsletter</h4>
          <p className="mb-3 text-sm text-slate-400">Receba os melhores imóveis no seu email.</p>
          <form onSubmit={subscribe} className="flex flex-col gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
            />
            <button className="btn-primary">Cadastrar</button>
            {ok && <p className="text-xs text-green-400">Inscrição realizada!</p>}
          </form>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {company.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}

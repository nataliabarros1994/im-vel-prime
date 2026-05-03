import { useState } from "react";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { api, company } from "../lib/api";
import GMap from "../components/GMap";
import Seo from "../components/Seo";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/leads", { name, email, phone, message });
    setSent(true);
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <Seo
        title="Fale conosco"
        description="Entre em contato com a ImóvelPrime em Cabo Frio. Atendimento por WhatsApp, telefone ou pelo formulário."
      />
      <h1 className="text-3xl font-extrabold">Fale conosco</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Estamos prontos para te ajudar.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          {sent ? (
            <p className="text-green-600">Mensagem enviada! Em breve entraremos em contato.</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="label">Nome</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="label">Telefone</label>
                <input className="input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="label">Mensagem</label>
                <textarea className="input" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              <button className="btn-primary w-full">Enviar</button>
            </form>
          )}
        </div>
        <div className="card space-y-4 p-6">
          <h2 className="text-xl font-bold">Informações</h2>
          <p className="flex gap-2 text-sm"><MapPin className="h-5 w-5 text-brand-600" /> {company.address}</p>
          <p className="flex gap-2 text-sm"><Phone className="h-5 w-5 text-brand-600" /> {company.phone}</p>
          <p className="flex gap-2 text-sm"><Mail className="h-5 w-5 text-brand-600" /> {company.email}</p>
          <p className="flex gap-2 text-sm"><Clock className="h-5 w-5 text-brand-600" /> {company.hours}</p>
          <div className="mt-3">
            <GMap
              lat={-22.879}
              lng={-42.0184}
              query="Rua das Palmeiras 450, Cabo Frio RJ"
              height="256px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

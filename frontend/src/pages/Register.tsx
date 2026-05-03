import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../store/auth";
import GoogleButton from "../components/GoogleButton";
import Seo from "../components/Seo";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { register, loading } = useAuth();
  const nav = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await register(name, email, password, phone);
      nav("/");
    } catch (e: any) {
      setError(e.response?.data?.error || "Erro ao cadastrar");
    }
  }
  return (
    <div className="mx-auto max-w-md px-4 py-12 lg:px-8">
      <Seo title="Criar conta" description="Cadastre-se para favoritar imóveis e agendar visitas." noindex />
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold">Criar conta</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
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
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="label">Senha</label>
            <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Cadastrando..." : "Cadastrar"}
          </button>
        </form>
        <GoogleButton />
        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
          Já tem conta? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Entrar</Link>
        </p>
      </div>
    </div>
  );
}

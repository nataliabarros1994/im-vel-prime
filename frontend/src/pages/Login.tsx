import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../store/auth";
import GoogleButton from "../components/GoogleButton";
import Seo from "../components/Seo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loading } = useAuth();
  const nav = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      nav("/");
    } catch (e: any) {
      setError(e.response?.data?.error || "Erro ao entrar");
    }
  }
  return (
    <div className="mx-auto max-w-md px-4 py-12 lg:px-8">
      <Seo title="Entrar" description="Acesse sua conta na ImóvelPrime." noindex />
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold">Entrar</h1>
        <p className="mt-1 text-sm text-slate-500">Acesse sua conta na ImóvelPrime</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Senha</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <GoogleButton />
        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
          Não tem conta? <Link to="/cadastro" className="font-semibold text-brand-600 hover:underline">Cadastrar</Link>
        </p>
        <div className="mt-6 rounded-lg bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <strong>Admin demo:</strong> admin@imovelprime.com.br / Admin@123<br />
          <strong>Cliente demo:</strong> cliente@imovelprime.com.br / Cliente@123
        </div>
      </div>
    </div>
  );
}

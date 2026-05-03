import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { formatBRL } from "../lib/format";

export default function FinanceSimulator() {
  const [params] = useSearchParams();
  const [price, setPrice] = useState(Number(params.get("price")) || 500000);
  const [downPercent, setDownPercent] = useState(20);
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(10);

  const sim = useMemo(() => {
    const down = (price * downPercent) / 100;
    const principal = Math.max(0, price - down);
    const months = years * 12;
    const i = rate / 100 / 12;
    const monthly =
      principal > 0 && i > 0
        ? (principal * (i * Math.pow(1 + i, months))) / (Math.pow(1 + i, months) - 1)
        : 0;
    const totalPaid = monthly * months;
    const totalInterest = totalPaid - principal;

    const series: { year: number; saldo: number; juros: number; principal: number }[] = [];
    let balance = principal;
    let cumPrincipal = 0;
    let cumInterest = 0;
    for (let m = 1; m <= months; m++) {
      const interest = balance * i;
      const amort = monthly - interest;
      balance -= amort;
      cumPrincipal += amort;
      cumInterest += interest;
      if (m % 12 === 0) {
        series.push({
          year: m / 12,
          saldo: Math.max(0, balance),
          principal: cumPrincipal,
          juros: cumInterest,
        });
      }
    }

    return { down, principal, monthly, totalPaid, totalInterest, series };
  }, [price, downPercent, years, rate]);

  return (
    <div className="card mt-3 grid gap-6 p-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div>
          <label className="label">Valor do imóvel</label>
          <input type="number" className="input" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Entrada ({downPercent}% = {formatBRL(sim.down)})</label>
          <input
            type="range"
            min={0}
            max={80}
            step={1}
            className="w-full accent-brand-600"
            value={downPercent}
            onChange={(e) => setDownPercent(Number(e.target.value))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Prazo (anos)</label>
            <input type="number" min={1} max={35} className="input" value={years} onChange={(e) => setYears(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Juros (% a.a.)</label>
            <input type="number" step="0.1" className="input" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          </div>
        </div>

        <div className="mt-2 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sim.series} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gPrincipal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1f5ff0" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#1f5ff0" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gJuros" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:!stroke-slate-800" />
              <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v}a`} />
              <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v) => formatBRL(Number(v))}
                labelFormatter={(y) => `Ano ${y}`}
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="principal" name="Pago — principal" stroke="#1f5ff0" fill="url(#gPrincipal)" strokeWidth={2} />
              <Area type="monotone" dataKey="juros" name="Pago — juros" stroke="#ef4444" fill="url(#gJuros)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl bg-brand-50 p-5 text-center dark:bg-slate-800">
          <div className="text-xs uppercase tracking-wide text-slate-500">Parcela mensal</div>
          <div className="mt-1 text-3xl font-extrabold text-brand-700 dark:text-brand-300">{formatBRL(sim.monthly)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="text-slate-500">Financiado</div>
            <div className="mt-1 font-semibold">{formatBRL(sim.principal)}</div>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div className="text-slate-500">Total pago</div>
            <div className="mt-1 font-semibold">{formatBRL(sim.totalPaid)}</div>
          </div>
          <div className="col-span-2 rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/40 dark:bg-rose-900/10">
            <div className="text-rose-700 dark:text-rose-300">Total em juros</div>
            <div className="mt-1 font-semibold text-rose-700 dark:text-rose-300">{formatBRL(sim.totalInterest)}</div>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Cálculo via Tabela Price (referencial). Consulte um banco para condições reais.
        </p>
      </div>
    </div>
  );
}

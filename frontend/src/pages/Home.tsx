import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Home as HomeIcon,
  Trees,
  Crown,
  Briefcase,
  Sprout,
  Award,
  Heart,
  ShieldCheck,
  Headset,
  Star,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { api, company } from "../lib/api";
import SearchBar from "../components/SearchBar";
import PropertyCard from "../components/PropertyCard";
import GMap from "../components/GMap";
import Seo from "../components/Seo";
import { PropertyCardSkeletonGrid } from "../components/Skeleton";
import { organizationLd } from "../lib/seo";
import { Property } from "../types";

const categories = [
  { type: "APARTMENT", label: "Apartamentos", Icon: Building2 },
  { type: "HOUSE", label: "Casas", Icon: HomeIcon },
  { type: "LAND", label: "Terrenos", Icon: Trees },
  { type: "PENTHOUSE", label: "Coberturas", Icon: Crown },
  { type: "COMMERCIAL", label: "Comerciais", Icon: Briefcase },
  { type: "RURAL", label: "Rurais", Icon: Sprout },
];

const differentiators = [
  { Icon: Award, title: "10+ anos de mercado", text: "Experiência consolidada na região dos lagos." },
  { Icon: ShieldCheck, title: "Negociações seguras", text: "Documentação 100% verificada por especialistas." },
  { Icon: Heart, title: "Atendimento humano", text: "Cada cliente atendido por um corretor dedicado." },
  { Icon: Headset, title: "Pós-venda completo", text: "Suporte após o fechamento do contrato." },
];

const testimonials = [
  { name: "Renata B.", text: "Atendimento impecável, encontrei minha casa em duas semanas!", rating: 5, photo: "https://i.pravatar.cc/100?img=12" },
  { name: "Marcos T.", text: "Negociaram condições muito boas para mim. Recomendo demais.", rating: 5, photo: "https://i.pravatar.cc/100?img=33" },
  { name: "Camila R.", text: "Profissionais sérios, transparentes e prestativos.", rating: 5, photo: "https://i.pravatar.cc/100?img=47" },
];

function Counter({ to, label, suffix = "" }: { to: number; label: string; suffix?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1500);
      setN(Math.floor(to * (0.2 + 0.8 * p)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <div className="text-center">
      <div className="text-3xl font-extrabold text-brand-600 dark:text-brand-300 sm:text-4xl">
        {n}
        {suffix}
      </div>
      <div className="text-sm text-slate-600 dark:text-slate-300">{label}</div>
    </div>
  );
}

export default function Home() {
  const [featured, setFeatured] = useState<Property[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    api.get("/properties", { params: { featured: true, pageSize: 8 } })
      .then((r) => setFeatured(r.data.items));
    Promise.all(
      categories.map((c) =>
        api.get("/properties", { params: { type: c.type, pageSize: 1 } }).then((r) => [c.type, r.data.total])
      )
    ).then((entries) => setCounts(Object.fromEntries(entries as any)));
  }, []);

  return (
    <div>
      <Seo
        title="Imóveis em Cabo Frio"
        description="Encontre apartamentos, casas, coberturas e terrenos em Cabo Frio e região com a ImóvelPrime. Atendimento humano e negociações seguras há mais de 10 anos."
        keywords="imóveis cabo frio, apartamentos cabo frio, casas cabo frio, imobiliária cabo frio, comprar imóvel cabo frio, alugar cabo frio"
        path="/"
        jsonLd={organizationLd()}
      />
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
        <div className="absolute inset-0 -z-10 opacity-20" style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=2000&q=60')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }} />
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <span className="badge !bg-white/15 !text-white">Cabo Frio • Região dos Lagos</span>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Encontre o imóvel perfeito para você
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/90 sm:text-lg">
              Compra, venda e locação com a confiança de quem conhece a região
              como ninguém. Mais de uma década realizando sonhos.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="mt-8"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* Counters */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <Counter to={120} label="Imóveis disponíveis" suffix="+" />
          <Counter to={2300} label="Clientes atendidos" suffix="+" />
          <Counter to={12} label="Anos de experiência" suffix="" />
          <Counter to={8} label="Cidades atendidas" suffix="" />
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Imóveis em destaque</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Selecionados a dedo pela nossa equipe</p>
          </div>
          <Link to="/imoveis" className="btn-secondary hidden sm:inline-flex">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <PropertyCardSkeletonGrid />
        ) : (
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {featured.map((p) => (
              <motion.div
                key={p.id}
                variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <PropertyCard p={p} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* Categorias */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <h2 className="mb-6 text-2xl font-extrabold sm:text-3xl">Categorias</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map(({ type, label, Icon }) => (
            <Link
              key={type}
              to={`/imoveis?type=${type}`}
              className="card flex flex-col items-center justify-center gap-2 p-6 text-center transition hover:-translate-y-0.5 hover:border-brand-400"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-300">
                <Icon className="h-6 w-6" />
              </div>
              <div className="text-sm font-semibold">{label}</div>
              <div className="text-xs text-slate-500">{counts[type] ?? 0} disponíveis</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Diferenciais */}
      <section className="bg-slate-100 py-14 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <h2 className="mb-2 text-2xl font-extrabold sm:text-3xl">Por que escolher a ImóvelPrime?</h2>
          <p className="mb-8 text-sm text-slate-600 dark:text-slate-400">
            Quatro diferenciais que fazem toda a diferença na sua jornada.
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {differentiators.map(({ Icon, title, text }) => (
              <div key={title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <h2 className="mb-6 text-2xl font-extrabold sm:text-3xl">O que nossos clientes dizem</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-6">
              <div className="flex items-center gap-3">
                <img src={t.photo} alt={t.name} loading="lazy" decoding="async" className="h-12 w-12 rounded-full object-cover" />
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="flex">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">"{t.text}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mapa do escritório */}
      <section className="mx-auto max-w-7xl px-4 pb-14 lg:px-8">
        <div className="card overflow-hidden lg:grid lg:grid-cols-2">
          <div className="p-8">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Visite nosso escritório</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Estamos no coração de Cabo Frio para te receber pessoalmente.
            </p>
            <div className="mt-6 space-y-2 text-sm">
              <p>{company.address}</p>
              <p>Telefone: {company.phone}</p>
              <p>Email: {company.email}</p>
              <p>{company.hours}</p>
            </div>
            <a href="https://maps.google.com/?q=Cabo+Frio+RJ" target="_blank" rel="noopener" className="btn-primary mt-6">
              Ver no Google Maps
            </a>
          </div>
          <GMap
            lat={-22.879}
            lng={-42.0184}
            zoom={14}
            height="100%"
            query="Rua das Palmeiras 450, Cabo Frio RJ"
            className="h-72 w-full lg:h-full"
          />
        </div>
      </section>
    </div>
  );
}

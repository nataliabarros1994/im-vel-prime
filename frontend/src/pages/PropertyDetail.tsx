import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bed,
  Bath,
  Car,
  Maximize,
  MapPin,
  Heart,
  Share2,
  Calendar,
  CheckCircle2,
  Phone,
  Mail,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, company } from "../lib/api";
import { Property } from "../types";
import { formatBRL, propertyTypeLabel, purposeLabel } from "../lib/format";
import PropertyCard from "../components/PropertyCard";
import GMap from "../components/GMap";
import Seo from "../components/Seo";
import { Skeleton } from "../components/Skeleton";
import { breadcrumbLd, realEstateListingLd } from "../lib/seo";
import { useAuth } from "../store/auth";

export default function PropertyDetail() {
  const { id } = useParams();
  const [data, setData] = useState<{ item: Property; similar: Property[] } | null>(null);
  const [idx, setIdx] = useState(0);
  const [favorited, setFavorited] = useState(false);
  const [showVisit, setShowVisit] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setNotFound(false);
    setData(null);
    api
      .get(`/properties/${id}`)
      .then((r) => setData(r.data))
      .catch((err) => {
        if (err?.response?.status === 404) setNotFound(true);
        else console.error(err);
      });
  }, [id]);

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center lg:px-8">
        <Seo title="Imóvel não encontrado" noindex />
        <h1 className="text-3xl font-extrabold">Imóvel não encontrado</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Este imóvel pode ter sido removido ou o link está desatualizado.
        </p>
        <Link to="/imoveis" className="btn-primary mt-6 inline-flex">
          Ver outros imóveis
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8" aria-busy="true">
        <Skeleton className="mb-4 h-3 w-1/3" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div>
            <Skeleton className="aspect-[16/10] !rounded-2xl" />
            <div className="card mt-6 space-y-3 p-6">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-40 w-full !rounded-2xl" />
            <Skeleton className="h-64 w-full !rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }
  const p = data.item;
  const cover = p.images[idx]?.url ?? "https://picsum.photos/1200/800";
  const total =
    Number(p.price) +
    Number(p.condominiumFee || 0) +
    Number(p.iptu || 0) / 12;

  const wppUrl = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(
    `Olá! Tenho interesse no imóvel "${p.title}" (cód. ${p.id}).`
  )}`;

  async function toggleFavorite() {
    if (!user) return alert("Faça login para favoritar");
    const r = await api.post(`/favorites/${p.id}/toggle`);
    setFavorited(r.data.favorited);
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: p.title, url });
      } catch {}
    } else {
      await navigator.clipboard.writeText(url);
      alert("Link copiado!");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <Seo
        title={p.title}
        description={`${propertyTypeLabel[p.type]} para ${purposeLabel[p.purpose].toLowerCase()} em ${p.neighborhood}, ${p.city}. ${p.bedrooms ? `${p.bedrooms} dormitórios. ` : ""}${p.area}m². ${formatBRL(p.price)}.`}
        image={p.images?.[0]?.url}
        type="product"
        path={`/imoveis/${p.id}`}
        jsonLd={[
          realEstateListingLd(p),
          breadcrumbLd([
            { name: "Início", path: "/" },
            { name: "Imóveis", path: "/imoveis" },
            { name: p.title, path: `/imoveis/${p.id}` },
          ]),
        ]}
      />
      <nav className="mb-4 text-xs text-slate-500" aria-label="Navegação estrutural">
        <Link to="/" className="hover:underline">Início</Link> ·{" "}
        <Link to="/imoveis" className="hover:underline">Imóveis</Link> ·{" "}
        <span>{p.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          {/* Galeria */}
          <div className="card overflow-hidden">
            <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800">
              <img
                src={cover}
                alt={p.title}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
              {p.images.length > 1 && (
                <>
                  <button
                    onClick={() => setIdx((i) => (i - 1 + p.images.length) % p.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Anterior"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setIdx((i) => (i + 1) % p.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Próxima"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {p.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {p.images.map((im, i) => (
                  <button
                    key={im.id}
                    onClick={() => setIdx(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-md border-2 ${
                      i === idx ? "border-brand-500" : "border-transparent"
                    }`}
                  >
                    <img src={im.url} alt={`Foto ${i + 1} do imóvel`} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cabeçalho */}
          <div className="card mt-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="badge">{purposeLabel[p.purpose]}</span>
                  <span className="badge">{propertyTypeLabel[p.type]}</span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{p.title}</h1>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                  <MapPin className="h-4 w-4" /> {p.address}, {p.neighborhood}, {p.city} - {p.zipcode}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-brand-600 dark:text-brand-300">
                  {formatBRL(p.price)}
                  {p.purpose === "RENT" && <span className="text-sm font-medium text-slate-500">/mês</span>}
                </div>
                <div className="mt-2 flex justify-end gap-2">
                  <button onClick={toggleFavorite} className="btn-ghost" aria-label="Favoritar">
                    <Heart className={`h-4 w-4 ${favorited ? "fill-rose-500 text-rose-500" : ""}`} />
                  </button>
                  <button onClick={share} className="btn-ghost" aria-label="Compartilhar">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {p.bedrooms > 0 && (
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800">
                  <Bed className="mx-auto h-5 w-5 text-brand-600" />
                  <div className="mt-1 text-lg font-bold">{p.bedrooms}</div>
                  <div className="text-xs text-slate-500">Quartos</div>
                </div>
              )}
              {p.bathrooms > 0 && (
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800">
                  <Bath className="mx-auto h-5 w-5 text-brand-600" />
                  <div className="mt-1 text-lg font-bold">{p.bathrooms}</div>
                  <div className="text-xs text-slate-500">Banheiros</div>
                </div>
              )}
              {p.parking > 0 && (
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800">
                  <Car className="mx-auto h-5 w-5 text-brand-600" />
                  <div className="mt-1 text-lg font-bold">{p.parking}</div>
                  <div className="text-xs text-slate-500">Vagas</div>
                </div>
              )}
              <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800">
                <Maximize className="mx-auto h-5 w-5 text-brand-600" />
                <div className="mt-1 text-lg font-bold">{p.area}</div>
                <div className="text-xs text-slate-500">m²</div>
              </div>
            </div>

            <h2 className="mt-8 text-lg font-bold">Descrição</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {p.description}
            </p>

            {p.features.length > 0 && (
              <>
                <h2 className="mt-8 text-lg font-bold">Características</h2>
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {p.features.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-brand-600" /> {f.feature}
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 className="mt-8 text-lg font-bold">Detalhes</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {p.usableArea && <Detail term="Área útil" def={`${p.usableArea} m²`} />}
              {p.suites > 0 && <Detail term="Suítes" def={String(p.suites)} />}
              {p.floor != null && <Detail term="Andar" def={String(p.floor)} />}
              <Detail term="Mobiliado" def={p.furnished ? "Sim" : "Não"} />
              <Detail term="Aceita pets" def={p.petsAllowed ? "Sim" : "Não"} />
              {p.condominiumFee && <Detail term="Condomínio" def={formatBRL(p.condominiumFee)} />}
              {p.iptu && <Detail term="IPTU" def={`${formatBRL(p.iptu)}/ano`} />}
              {p.purpose === "RENT" && (
                <Detail term="Total mensal estimado" def={formatBRL(total)} />
              )}
            </dl>

            <h2 className="mt-8 text-lg font-bold">Localização</h2>
            <div className="mt-2">
              <GMap
                lat={p.latitude ?? -22.879}
                lng={p.longitude ?? -42.0184}
                zoom={15}
                height="288px"
                query={`${p.address}, ${p.neighborhood}, ${p.city}`}
              />
            </div>
          </div>

          {/* Similares */}
          {data.similar.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-4 text-xl font-bold">Imóveis similares</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {data.similar.map((s) => (
                  <PropertyCard key={s.id} p={s} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {p.creator && (
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <img
                  src={p.creator.avatar || `https://i.pravatar.cc/100?u=${p.creator.id}`}
                  className="h-14 w-14 rounded-full object-cover"
                  alt={p.creator.name}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <div className="font-semibold">{p.creator.name}</div>
                  <div className="text-xs text-slate-500">Corretor responsável</div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                {p.creator.phone && (
                  <a href={`tel:${p.creator.phone}`} className="flex items-center gap-2 hover:text-brand-600">
                    <Phone className="h-4 w-4" /> {p.creator.phone}
                  </a>
                )}
                <a href={`mailto:${p.creator.email}`} className="flex items-center gap-2 hover:text-brand-600">
                  <Mail className="h-4 w-4" /> {p.creator.email}
                </a>
              </div>
            </div>
          )}

          <div className="card p-5">
            <h3 className="font-semibold">Tem interesse?</h3>
            <p className="mt-1 text-xs text-slate-500">
              Nossa equipe responde em poucos minutos.
            </p>
            <a href={wppUrl} target="_blank" rel="noopener" className="btn-primary mt-3 w-full bg-[#25D366] hover:bg-[#128C7E]">
              <MessageCircle className="h-4 w-4" /> Falar no WhatsApp
            </a>
            <button onClick={() => setShowVisit(true)} className="btn-secondary mt-2 w-full">
              <Calendar className="h-4 w-4" /> Agendar visita
            </button>
            {p.purpose === "SALE" && (
              <Link to={`/cliente?price=${p.price}`} className="btn-ghost mt-2 w-full justify-center text-xs">
                Simular financiamento
              </Link>
            )}
            <ContactForm propertyId={p.id} />
          </div>
        </aside>
      </div>

      {showVisit && <VisitModal propertyId={p.id} onClose={() => setShowVisit(false)} />}
    </div>
  );
}

function Detail({ term, def }: { term: string; def: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{term}</dt>
      <dd className="mt-1 font-semibold">{def}</dd>
    </div>
  );
}

function ContactForm({ propertyId }: { propertyId: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Tenho interesse neste imóvel.");
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/leads", { name, email, phone, message, propertyId });
    setSent(true);
  }
  if (sent) return <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">Mensagem enviada! Entraremos em contato.</div>;
  return (
    <form onSubmit={submit} className="mt-4 space-y-2">
      <input className="input" placeholder="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
      <input className="input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="input" placeholder="Telefone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
      <textarea className="input" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      <button className="btn-primary w-full">Enviar</button>
    </form>
  );
}

function VisitModal({ propertyId, onClose }: { propertyId: string; onClose: () => void }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/visits", { propertyId, date, time });
    await api.post("/leads", { name, email, phone, propertyId, message: `Solicitação de visita em ${date} ${time}` });
    setDone(true);
  }

  return (
    <AnimatePresence>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="visit-modal-title"
      >
        {done ? (
          <>
            <h3 id="visit-modal-title" className="text-lg font-bold">Visita solicitada!</h3>
            <p className="mt-2 text-sm text-slate-600">Confirmaremos por WhatsApp em breve.</p>
            <button onClick={onClose} className="btn-primary mt-4 w-full">Fechar</button>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <h3 id="visit-modal-title" className="text-lg font-bold">Agendar visita</h3>
            <input className="input" placeholder="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" placeholder="Telefone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              <select className="input" value={time} onChange={(e) => setTime(e.target.value)}>
                {["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <button className="btn-primary w-full">Solicitar</button>
          </form>
        )}
      </motion.div>
    </motion.div>
    </AnimatePresence>
  );
}

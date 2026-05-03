import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Bed, Bath, Car, Maximize, MapPin } from "lucide-react";
import { Property } from "../types";
import { formatBRL, propertyTypeLabel, purposeLabel } from "../lib/format";

export default function PropertyCard({ p }: { p: Property }) {
  const fallback = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";
  const cover = p.images?.[0]?.url ?? fallback;
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
    <Link
      to={`/imoveis/${p.id}`}
      className="card group block overflow-hidden transition hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          loading="lazy"
          src={cover}
          alt={p.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow">
            {purposeLabel[p.purpose]}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow">
            {propertyTypeLabel[p.type]}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="text-lg font-extrabold text-brand-700 dark:text-brand-300">
          {formatBRL(p.price)}
          {p.purpose === "RENT" && <span className="text-xs font-medium text-slate-500">/mês</span>}
        </div>
        <h3 className="mt-1 line-clamp-1 text-sm font-semibold">{p.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3 w-3" />
          {p.neighborhood}, {p.city}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {p.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="h-4 w-4" />{p.bedrooms}</span>}
          {p.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="h-4 w-4" />{p.bathrooms}</span>}
          {p.parking > 0 && <span className="flex items-center gap-1"><Car className="h-4 w-4" />{p.parking}</span>}
          <span className="flex items-center gap-1"><Maximize className="h-4 w-4" />{p.area}m²</span>
        </div>
      </div>
    </Link>
    </motion.div>
  );
}

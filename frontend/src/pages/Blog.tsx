import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Seo from "../components/Seo";

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  image?: string | null;
  createdAt: string;
  author?: { name: string } | null;
}

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  useEffect(() => {
    api.get("/blog", { params: { q, category: cat } }).then((r) => setPosts(r.data));
  }, [q, cat]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <Seo
        title="Blog"
        description="Dicas e tendências do mercado imobiliário em Cabo Frio: compra, aluguel, decoração e investimento."
        keywords="blog imóveis, mercado imobiliário cabo frio, dicas imóveis"
      />
      <h1 className="text-3xl font-extrabold">Blog</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">Conteúdo para te ajudar a decidir melhor.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <input className="input max-w-sm" placeholder="Buscar artigo..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-xs" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas categorias</option>
          <option value="compra">Compra</option>
          <option value="aluguel">Aluguel</option>
          <option value="investimento">Investimento</option>
          <option value="decoracao">Decoração</option>
          <option value="mercado imobiliário">Mercado imobiliário</option>
        </select>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Link to={`/blog/${p.slug}`} key={p.id} className="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
            {p.image && <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />}
            <div className="p-5">
              <span className="badge">{p.category}</span>
              <h3 className="mt-2 line-clamp-2 font-semibold">{p.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{p.excerpt}</p>
              <p className="mt-3 text-xs text-slate-500">
                {new Date(p.createdAt).toLocaleDateString("pt-BR")} {p.author && `· ${p.author.name}`}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

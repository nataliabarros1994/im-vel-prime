import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import Seo from "../components/Seo";
import { breadcrumbLd } from "../lib/seo";

export default function BlogPost() {
  const { slug } = useParams();
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    api.get(`/blog/${slug}`).then((r) => setData(r.data));
  }, [slug]);
  if (!data) return <div className="mx-auto max-w-4xl px-4 py-12">Carregando...</div>;
  const { post, related } = data;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.image,
    datePublished: post.createdAt,
    author: post.author?.name ? { "@type": "Person", name: post.author.name } : undefined,
    publisher: { "@type": "Organization", name: "ImóvelPrime Negócios Imobiliários" },
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
      <Seo
        title={post.title}
        description={post.excerpt}
        image={post.image || undefined}
        type="article"
        path={`/blog/${post.slug}`}
        jsonLd={[
          articleLd,
          breadcrumbLd([
            { name: "Início", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <span className="badge">{post.category}</span>
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{post.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {new Date(post.createdAt).toLocaleDateString("pt-BR")} {post.author && `· ${post.author.name}`}
      </p>
      {post.image && <img src={post.image} alt={post.title} loading="lazy" decoding="async" className="mt-6 w-full rounded-2xl" />}
      <div className="prose prose-slate mt-6 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content }} />
      {related?.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Artigos relacionados</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r: any) => (
              <Link to={`/blog/${r.slug}`} key={r.id} className="card overflow-hidden">
                {r.image && <img src={r.image} alt={r.title} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />}
                <div className="p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold">{r.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

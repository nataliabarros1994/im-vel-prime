import { Helmet } from "react-helmet-async";

const SITE = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";
const DEFAULT_IMG = `${SITE}/icon-512.png`;

type Props = {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  path?: string;
  type?: "website" | "article" | "product";
  jsonLd?: object | object[];
  noindex?: boolean;
};

const BRAND = "ImóvelPrime Negócios Imobiliários";

export default function Seo({
  title,
  description = "Compra, venda e locação de imóveis em Cabo Frio e região com a ImóvelPrime — atendimento humano e negociações seguras há mais de 10 anos.",
  keywords,
  image = DEFAULT_IMG,
  path,
  type = "website",
  jsonLd,
  noindex = false,
}: Props) {
  const fullTitle = title ? `${title} · ${BRAND}` : BRAND;
  const url = `${SITE}${path ?? (typeof window !== "undefined" ? window.location.pathname : "/")}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={BRAND} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="pt_BR" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {jsonLd &&
        (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((obj, i) => (
          <script key={i} type="application/ld+json">
            {JSON.stringify(obj)}
          </script>
        ))}
    </Helmet>
  );
}

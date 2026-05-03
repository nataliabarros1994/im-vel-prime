import { Property } from "../types";

const SITE = typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "ImóvelPrime Negócios Imobiliários",
    url: SITE,
    logo: `${SITE}/icon-512.png`,
    image: `${SITE}/icon-512.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua das Palmeiras, 450, Sala 12",
      addressLocality: "Cabo Frio",
      addressRegion: "RJ",
      postalCode: "28905-000",
      addressCountry: "BR",
    },
    areaServed: "Cabo Frio e Região dos Lagos",
    priceRange: "$$",
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE}${it.path}`,
    })),
  };
}

export function realEstateListingLd(p: Property) {
  const cover = p.images?.[0]?.url;
  const offerType = p.purpose === "RENT" ? "RentAction" : "SellAction";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description,
    url: `${SITE}/imoveis/${p.id}`,
    image: cover ? [cover] : undefined,
    datePosted: p.createdAt,
    address: {
      "@type": "PostalAddress",
      streetAddress: p.address,
      addressLocality: p.city,
      addressRegion: "RJ",
      postalCode: p.zipcode,
      addressCountry: "BR",
    },
    geo:
      p.latitude && p.longitude
        ? { "@type": "GeoCoordinates", latitude: p.latitude, longitude: p.longitude }
        : undefined,
    floorSize: { "@type": "QuantitativeValue", value: p.area, unitCode: "MTK" },
    numberOfRooms: p.bedrooms || undefined,
    numberOfBathroomsTotal: p.bathrooms || undefined,
    offers: {
      "@type": "Offer",
      price: Number(p.price),
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      "@id": `${SITE}/imoveis/${p.id}#${offerType}`,
    },
  };
}

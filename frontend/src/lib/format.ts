export const formatBRL = (v: number | string | null | undefined) => {
  if (v == null) return "—";
  const n = typeof v === "string" ? Number(v) : v;
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
};

export const propertyTypeLabel: Record<string, string> = {
  APARTMENT: "Apartamento",
  HOUSE: "Casa",
  LAND: "Terreno",
  PENTHOUSE: "Cobertura",
  COMMERCIAL: "Comercial",
  RURAL: "Rural",
};

export const purposeLabel: Record<string, string> = {
  SALE: "Venda",
  RENT: "Aluguel",
};

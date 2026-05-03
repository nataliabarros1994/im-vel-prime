import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
});

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const company = {
  name: import.meta.env.VITE_COMPANY_NAME || "ImóvelPrime Negócios Imobiliários",
  phone: import.meta.env.VITE_COMPANY_PHONE || "(00) 00000-0000",
  whatsapp: import.meta.env.VITE_COMPANY_WHATSAPP || "5500000000000",
  email: import.meta.env.VITE_COMPANY_EMAIL || "contato@imovelprime.com.br",
  address: "Rua das Palmeiras, 450, Sala 12 - Cabo Frio, RJ - CEP: 28905-000",
  hours: "Seg-Sex 8h às 18h • Sáb 8h às 12h",
  cnpj: "12.345.678/0001-99",
};

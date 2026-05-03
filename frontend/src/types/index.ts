export type PropertyType =
  | "APARTMENT"
  | "HOUSE"
  | "LAND"
  | "PENTHOUSE"
  | "COMMERCIAL"
  | "RURAL";

export type Purpose = "SALE" | "RENT";
export type PropertyStatus = "ACTIVE" | "INACTIVE" | "SOLD" | "RENTED";

export interface PropertyImage { id: string; url: string; order: number }
export interface PropertyFeature { id: string; feature: string }

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  purpose: Purpose;
  price: string;
  area: number;
  usableArea?: number | null;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  floor?: number | null;
  furnished: boolean;
  petsAllowed: boolean;
  address: string;
  city: string;
  neighborhood: string;
  zipcode: string;
  latitude?: number | null;
  longitude?: number | null;
  condominiumFee?: string | null;
  iptu?: string | null;
  status: PropertyStatus;
  featured: boolean;
  createdAt: string;
  images: PropertyImage[];
  features: PropertyFeature[];
  creator?: { id: string; name: string; email: string; phone?: string | null; avatar?: string | null } | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "AGENT" | "CLIENT";
  phone?: string | null;
  avatar?: string | null;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId?: string | null;
  message?: string | null;
  status: "NEW" | "CONTACTED" | "CONVERTED" | "LOST";
  createdAt: string;
  property?: { id: string; title: string } | null;
}

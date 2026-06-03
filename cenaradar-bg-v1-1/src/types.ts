export type SortMode = "low-high" | "high-low";
export type Currency = "лв" | "€";

export type OfferSource = "demo" | "manual" | "ai_scan" | "scraper";

export type Offer = {
  id: string;
  store: string;
  productName: string;
  brand?: string;
  category: string;
  packageSize: string;
  price: number;
  oldPrice?: number;
  currency: Currency;
  unitPrice: number;
  unitLabel: string;
  isPromo: boolean;
  validUntil?: string;
  lastCheckedAt: string;
  sourceUrl: string;
  tags: string[];
  sourceType: OfferSource;
};

export type BasketMatch = {
  term: string;
  offer: Offer | null;
};

export type OfferFormState = {
  store: string;
  productName: string;
  brand: string;
  category: string;
  packageSize: string;
  price: string;
  oldPrice: string;
  currency: Currency;
  unitPrice: string;
  unitLabel: string;
  isPromo: boolean;
  validUntil: string;
  sourceUrl: string;
  tags: string;
};

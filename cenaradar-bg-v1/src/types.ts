export type SortMode = "low-high" | "high-low";
export type Currency = "лв" | "€";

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
};

export type BasketMatch = {
  term: string;
  offer: Offer | null;
};

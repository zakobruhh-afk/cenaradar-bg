export type SortMode = "low-high" | "high-low";
export type Currency = "лв" | "€";
export type OfferSource = "demo" | "manual" | "ai_scan" | "scraper";
export type StorageMode = "supabase" | "localStorage";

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
  validFrom?: string;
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
  validFrom: string;
  validUntil: string;
  sourceUrl: string;
  tags: string;
};

export type BrochureDraft = OfferFormState & {
  draftId: string;
  confidence: number;
  approved: boolean;
  note: string;
};

export type DatabaseOfferRow = {
  id: string;
  store: string;
  product_name: string;
  brand: string | null;
  category: string;
  package_size: string;
  price: number | string;
  old_price: number | string | null;
  currency: Currency;
  unit_price: number | string;
  unit_label: string;
  is_promo: boolean;
  valid_from: string | null;
  valid_until: string | null;
  last_checked_at: string;
  source_url: string;
  tags: string[] | null;
  source_type: OfferSource;
  created_at?: string;
};

export type StoreResult = {
  offers: Offer[];
  mode: StorageMode;
  error?: string;
};

import type { Offer } from "@/types";

export const CUSTOM_OFFERS_STORAGE_KEY = "cenaradar-bg-custom-offers-v1";

export function loadCustomOffers(): Offer[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(CUSTOM_OFFERS_STORAGE_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isOfferLike);
  } catch {
    return [];
  }
}

export function saveCustomOffers(offers: Offer[]): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CUSTOM_OFFERS_STORAGE_KEY, JSON.stringify(offers, null, 2));
}

export function clearCustomOffers(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(CUSTOM_OFFERS_STORAGE_KEY);
}

function isOfferLike(value: unknown): value is Offer {
  if (!value || typeof value !== "object") {
    return false;
  }

  const maybeOffer = value as Partial<Offer>;

  return (
    typeof maybeOffer.id === "string" &&
    typeof maybeOffer.store === "string" &&
    typeof maybeOffer.productName === "string" &&
    typeof maybeOffer.category === "string" &&
    typeof maybeOffer.packageSize === "string" &&
    typeof maybeOffer.price === "number" &&
    typeof maybeOffer.unitPrice === "number" &&
    Array.isArray(maybeOffer.tags)
  );
}

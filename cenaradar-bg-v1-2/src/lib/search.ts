import type { BasketMatch, Offer, SortMode } from "@/types";

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,;:()\[\]{}!?"'`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function offerMatchesQuery(offer: Offer, query: string): boolean {
  const cleanQuery = normalizeText(query);

  if (!cleanQuery) {
    return true;
  }

  const haystack = normalizeText(
    [
      offer.productName,
      offer.brand ?? "",
      offer.category,
      offer.store,
      offer.packageSize,
      ...offer.tags
    ].join(" ")
  );

  const queryWords = cleanQuery.split(" ").filter(Boolean);

  return queryWords.every((word) => haystack.includes(word));
}

export function sortOffers(offers: Offer[], sortMode: SortMode): Offer[] {
  return [...offers].sort((a, b) => {
    if (sortMode === "low-high") {
      return a.price - b.price;
    }

    return b.price - a.price;
  });
}

export function formatPrice(offer: Pick<Offer, "price" | "currency">): string {
  return `${offer.price.toFixed(2)} ${offer.currency}`;
}

export function discountPercent(offer: Offer): number | null {
  if (!offer.oldPrice || offer.oldPrice <= offer.price) {
    return null;
  }

  return Math.round(((offer.oldPrice - offer.price) / offer.oldPrice) * 100);
}

export function findCheapestForTerm(offers: Offer[], term: string): Offer | null {
  const matches = offers.filter((offer) => offerMatchesQuery(offer, term));

  if (matches.length === 0) {
    return null;
  }

  return sortOffers(matches, "low-high")[0];
}

export function buildBasketMatches(offers: Offer[], basketText: string): BasketMatch[] {
  const terms = basketText
    .split(/[\n,]+/g)
    .map((term) => term.trim())
    .filter(Boolean);

  return terms.map((term) => ({
    term,
    offer: findCheapestForTerm(offers, term)
  }));
}

export function getUniqueStores(offers: Offer[]): string[] {
  return Array.from(new Set(offers.map((offer) => offer.store))).sort();
}

export function getUniqueCategories(offers: Offer[]): string[] {
  return Array.from(new Set(offers.map((offer) => offer.category))).sort();
}

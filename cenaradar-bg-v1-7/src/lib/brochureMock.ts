import type { BrochureDraft, Currency, Offer } from "@/types";

function getMockValidDates() {
  const today = new Date();
  const from = new Date(today);
  const until = new Date(today);
  until.setDate(until.getDate() + 7);

  return {
    validFrom: from.toISOString().slice(0, 10),
    validUntil: until.toISOString().slice(0, 10)
  };
}

const sampleProducts = [
  {
    productName: "Олио слънчогледово 1л",
    brand: "",
    category: "Основни продукти",
    packageSize: "1 л",
    price: "2.99",
    oldPrice: "3.79",
    unitPrice: "2.99",
    unitLabel: "лв/л",
    tags: "олио, слънчогледово, 1л",
    confidence: 91
  },
  {
    productName: "Кисело мляко 3.6% 400г",
    brand: "",
    category: "Млечни",
    packageSize: "400 г",
    price: "1.19",
    oldPrice: "1.49",
    unitPrice: "2.98",
    unitLabel: "лв/кг",
    tags: "кисело мляко, мляко, 400г, 3.6",
    confidence: 87
  },
  {
    productName: "Яйца размер M 10 бр.",
    brand: "",
    category: "Основни продукти",
    packageSize: "10 бр.",
    price: "3.99",
    oldPrice: "4.69",
    unitPrice: "0.40",
    unitLabel: "лв/бр",
    tags: "яйца, 10 бр, размер m",
    confidence: 82
  },
  {
    productName: "Краве сирене 500г",
    brand: "",
    category: "Млечни",
    packageSize: "500 г",
    price: "6.29",
    oldPrice: "7.49",
    unitPrice: "12.58",
    unitLabel: "лв/кг",
    tags: "сирене, краве сирене, 500г",
    confidence: 76
  },
  {
    productName: "Пилешко филе 1кг",
    brand: "",
    category: "Месо",
    packageSize: "1 кг",
    price: "10.99",
    oldPrice: "13.99",
    unitPrice: "10.99",
    unitLabel: "лв/кг",
    tags: "пилешко, филе, пилешко филе, месо",
    confidence: 89
  }
];

export function createMockBrochureDrafts(store: string, currency: Currency, sourceUrl: string): BrochureDraft[] {
  const validity = getMockValidDates();

  return sampleProducts.map((product, index) => ({
    draftId: `draft-${Date.now()}-${index}`,
    store,
    productName: product.productName,
    brand: product.brand,
    category: product.category,
    packageSize: product.packageSize,
    price: product.price,
    oldPrice: product.oldPrice,
    currency,
    unitPrice: product.unitPrice,
    unitLabel: product.unitLabel,
    isPromo: true,
    validFrom: validity.validFrom,
    validUntil: validity.validUntil,
    sourceUrl: sourceUrl || "#",
    tags: product.tags,
    confidence: product.confidence,
    approved: product.confidence >= 80,
    note: product.confidence < 80 ? "Провери внимателно преди запис." : "Изглежда надеждно."
  }));
}

export function draftToOffer(draft: BrochureDraft): Offer | null {
  const price = parsePositiveNumber(draft.price);
  const unitPrice = parsePositiveNumber(draft.unitPrice || draft.price);
  const oldPrice = draft.oldPrice.trim() ? parsePositiveNumber(draft.oldPrice) : null;

  if (!draft.productName.trim() || !price || !unitPrice) {
    return null;
  }

  if (oldPrice !== null && oldPrice <= price) {
    return null;
  }

  const now = new Date();

  return {
    id: `ai-scan-${now.getTime()}-${draft.draftId}`,
    store: draft.store.trim() || "Неизвестен магазин",
    productName: draft.productName.trim(),
    brand: draft.brand.trim() || undefined,
    category: draft.category.trim() || "Друго",
    packageSize: draft.packageSize.trim() || "1 бр.",
    price,
    oldPrice: oldPrice ?? undefined,
    currency: draft.currency,
    unitPrice,
    unitLabel: draft.unitLabel.trim() || "лв/бр",
    isPromo: draft.isPromo,
    validFrom: draft.validFrom || undefined,
    validUntil: draft.validUntil || undefined,
    lastCheckedAt: now.toLocaleString("bg-BG"),
    sourceUrl: draft.sourceUrl.trim() || "#",
    tags: draft.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    sourceType: "ai_scan"
  };
}

function parsePositiveNumber(value: string): number | null {
  const normalized = value.replace(",", ".").trim();
  const parsed = Number(normalized);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

import { NextRequest, NextResponse } from "next/server";
import { createMockBrochureDrafts } from "@/lib/brochureMock";
import type { BrochureDraft, Currency } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

type ExtractedProduct = {
  store?: string;
  productName?: string;
  brand?: string;
  category?: string;
  packageSize?: string;
  price?: string | number;
  oldPrice?: string | number | null;
  currency?: Currency;
  unitPrice?: string | number;
  unitLabel?: string;
  isPromo?: boolean;
  validFrom?: string | null;
  validUntil?: string | null;
  sourceUrl?: string;
  tags?: string[] | string;
  confidence?: number;
  note?: string;
};

type ExtractedPayload = {
  products?: ExtractedProduct[];
  warnings?: string[];
};

type GeminiPart = {
  text?: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
  };
};

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

function getTextField(formData: FormData, name: string, fallback: string): string {
  const value = formData.get(name);

  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  return value.trim();
}

function normalizeCurrency(value: string): Currency {
  return value === "€" ? "€" : "лв";
}

function toText(value: unknown, fallback = ""): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  return String(value).trim() || fallback;
}

function toNumberText(value: unknown, fallback = ""): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const normalized = String(value).replace(",", ".").replace(/[^\d.]/g, "");
  const number = Number(normalized);

  if (!Number.isFinite(number) || number <= 0) {
    return fallback;
  }

  return number.toFixed(2);
}

function tagsToString(value: unknown, fallbackProductName: string): string {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean).join(", ");
  }

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  return fallbackProductName
    .toLowerCase()
    .split(/\s+/g)
    .filter(Boolean)
    .slice(0, 8)
    .join(", ");
}

function normalizeConfidence(value: unknown): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 70;
  }

  return Math.max(1, Math.min(100, Math.round(parsed)));
}

function extractJsonFromText(text: string): ExtractedPayload {
  const cleaned = text
    .trim()
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as ExtractedPayload;
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace >= 0 && lastBrace > firstBrace) {
      const jsonSlice = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(jsonSlice) as ExtractedPayload;
    }

    throw new Error("Gemini response was not valid JSON.");
  }
}

function productToDraft(
  product: ExtractedProduct,
  index: number,
  fallbackStore: string,
  fallbackCurrency: Currency,
  fallbackSourceUrl: string
): BrochureDraft | null {
  const productName = toText(product.productName);

  if (!productName) {
    return null;
  }

  const price = toNumberText(product.price);
  const unitPrice = toNumberText(product.unitPrice, price);
  const oldPrice = toNumberText(product.oldPrice);

  if (!price || !unitPrice) {
    return null;
  }

  const confidence = normalizeConfidence(product.confidence);

  return {
    draftId: `gemini-draft-${Date.now()}-${index}`,
    store: toText(product.store, fallbackStore),
    productName,
    brand: toText(product.brand),
    category: toText(product.category, "Друго"),
    packageSize: toText(product.packageSize, "1 бр."),
    price,
    oldPrice,
    currency: normalizeCurrency(toText(product.currency, fallbackCurrency)),
    unitPrice,
    unitLabel: toText(product.unitLabel, fallbackCurrency === "€" ? "€/бр" : "лв/бр"),
    isPromo: product.isPromo ?? true,
    validFrom: toText(product.validFrom),
    validUntil: toText(product.validUntil),
    sourceUrl: toText(product.sourceUrl, fallbackSourceUrl || "#"),
    tags: tagsToString(product.tags, productName),
    confidence,
    approved: confidence >= 80,
    note: toText(
      product.note,
      confidence >= 80
        ? "Gemini extraction. Провери преди запис."
        : "Ниска увереност. Провери внимателно продукта, цената и разфасовката."
    )
  };
}

function buildPrompt(storeName: string, currency: Currency, sourceUrl: string, fileName: string): string {
  return `
You are extracting grocery promotion offers from a Bulgarian store brochure.

File name: ${fileName}
Selected store fallback: ${storeName}
Currency fallback: ${currency}
Source URL fallback: ${sourceUrl || "#"}

Task:
Extract as many visible discounted/promotional products as possible from ALL pages, not just the first page.

Very important promotion validity:
- Brochures often show a global validity period such as "валидно от 03.06 до 09.06", "офертите са валидни от ... до ...", or similar.
- Search the brochure header, footer, first page, last page, and small print for the validity period.
- If one global validity period applies to the brochure, apply it to every product.
- Return dates as ISO format YYYY-MM-DD when you can infer the year.
- If the year is missing, infer the most likely current year from the brochure context/file date. If unsure, leave the field empty and mention it in note.
- If a specific product has a different validity date, use the product-specific date.
Do not stop after 4 or 5 products. If the brochure has many offers, extract up to 100 of the clearest offers.

Important:
- If the brochure visibly shows the real store name/logo, use that store name for each product.
- If no store name is visible, use the selected store fallback.
- Prices must come only from the brochure. Do not invent prices.
- If both old and new price are visible, use price = new promo price and oldPrice = crossed/old price.
- If unit price is visible, extract it. If not visible, calculate it only when package size is obvious, otherwise use the product price.
- Use Bulgarian product names.
- Return ONLY valid JSON. No markdown. No commentary.

Return this exact JSON shape:
{
  "products": [
    {
      "store": "Billa",
      "productName": "Олио слънчогледово 1л",
      "brand": "",
      "category": "Основни продукти",
      "packageSize": "1 л",
      "price": "2.99",
      "oldPrice": "3.79",
      "validFrom": "2026-06-03",
      "validUntil": "2026-06-09",
      "currency": "${currency}",
      "unitPrice": "2.99",
      "unitLabel": "${currency}/л",
      "isPromo": true,
      "validUntil": "",
      "sourceUrl": "${sourceUrl || "#"}",
      "tags": ["олио", "слънчогледово", "1л"],
      "confidence": 90,
      "note": "Short note if unsure"
    }
  ],
  "warnings": []
}
`.trim();
}

function getGeminiText(data: GeminiResponse): string {
  const text = data.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  return text ?? "";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const fileValue = formData.get("file");
    const storeName = getTextField(formData, "store", "Неизвестен магазин");
    const currency = normalizeCurrency(getTextField(formData, "currency", "лв"));
    const sourceUrl = getTextField(formData, "sourceUrl", "#");

    if (!(fileValue instanceof File)) {
      return NextResponse.json(
        { error: "No brochure file was uploaded." },
        { status: 400 }
      );
    }

    if (fileValue.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File is too large. Maximum size for this MVP is 50 MB." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey.includes("your-gemini-api-key")) {
      const drafts = createMockBrochureDrafts(storeName, currency, sourceUrl);

      return NextResponse.json({
        mode: "mock",
        message:
          "GEMINI_API_KEY is missing, so the app used mock extraction. Add GEMINI_API_KEY in .env.local for real PDF/image scanning.",
        drafts
      });
    }

    const mimeType = fileValue.type || "application/octet-stream";
    const isPdf = mimeType === "application/pdf" || fileValue.name.toLowerCase().endsWith(".pdf");
    const isImage = mimeType.startsWith("image/");

    if (!isPdf && !isImage) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload a PDF or image file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await fileValue.arrayBuffer());
    const base64 = buffer.toString("base64");
    const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
    const prompt = buildPrompt(storeName, currency, sourceUrl, fileValue.name);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: isPdf ? "application/pdf" : mimeType,
                    data: base64
                  }
                },
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1
          }
        })
      }
    );

    const data = (await response.json()) as GeminiResponse;

    if (!response.ok) {
      throw new Error(data.error?.message ?? `Gemini request failed with status ${response.status}.`);
    }

    const outputText = getGeminiText(data);

    if (!outputText) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = extractJsonFromText(outputText);
    const drafts = (parsed.products ?? [])
      .map((product, index) => productToDraft(product, index, storeName, currency, sourceUrl))
      .filter((draft): draft is BrochureDraft => draft !== null);

    return NextResponse.json({
      mode: "gemini",
      model,
      message: `Gemini extracted ${drafts.length} products. Review everything before saving.`,
      drafts,
      warnings: parsed.warnings ?? []
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown scan error.";

    return NextResponse.json(
      {
        error: message
      },
      { status: 500 }
    );
  }
}

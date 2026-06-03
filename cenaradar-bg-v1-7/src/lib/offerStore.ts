import { clearCustomOffers, loadCustomOffers, saveCustomOffers } from "@/lib/customOffers";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { DatabaseOfferRow, Offer, StoreResult } from "@/types";

export async function loadSavedOffers(): Promise<StoreResult> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return {
      offers: loadCustomOffers(),
      mode: "localStorage"
    };
  }

  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      offers: loadCustomOffers(),
      mode: "localStorage",
      error: `Supabase error: ${error.message}. Falling back to localStorage.`
    };
  }

  return {
    offers: (data ?? []).map(rowToOffer),
    mode: "supabase"
  };
}

export async function addSavedOffer(offer: Offer, currentLocalOffers: Offer[]): Promise<StoreResult> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    const nextOffers = [offer, ...currentLocalOffers];
    saveCustomOffers(nextOffers);

    return {
      offers: nextOffers,
      mode: "localStorage"
    };
  }

  const { data, error } = await supabase
    .from("offers")
    .insert(offerToRow(offer))
    .select()
    .single();

  if (error) {
    const nextOffers = [offer, ...currentLocalOffers];
    saveCustomOffers(nextOffers);

    return {
      offers: nextOffers,
      mode: "localStorage",
      error: `Supabase insert failed: ${error.message}. Saved to localStorage instead.`
    };
  }

  return {
    offers: [rowToOffer(data as DatabaseOfferRow), ...currentLocalOffers],
    mode: "supabase"
  };
}

export async function addManySavedOffers(newOffers: Offer[], currentLocalOffers: Offer[]): Promise<StoreResult> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    const nextOffers = [...newOffers, ...currentLocalOffers];
    saveCustomOffers(nextOffers);

    return {
      offers: nextOffers,
      mode: "localStorage"
    };
  }

  const { data, error } = await supabase
    .from("offers")
    .insert(newOffers.map(offerToRow))
    .select();

  if (error) {
    const nextOffers = [...newOffers, ...currentLocalOffers];
    saveCustomOffers(nextOffers);

    return {
      offers: nextOffers,
      mode: "localStorage",
      error: `Supabase batch insert failed: ${error.message}. Saved to localStorage instead.`
    };
  }

  return {
    offers: [...((data ?? []) as DatabaseOfferRow[]).map(rowToOffer), ...currentLocalOffers],
    mode: "supabase"
  };
}

export async function deleteSavedOffer(id: string, currentOffers: Offer[]): Promise<StoreResult> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    const nextOffers = currentOffers.filter((offer) => offer.id !== id);
    saveCustomOffers(nextOffers);

    return {
      offers: nextOffers,
      mode: "localStorage"
    };
  }

  const { error } = await supabase.from("offers").delete().eq("id", id);

  if (error) {
    return {
      offers: currentOffers,
      mode: "supabase",
      error: `Supabase delete failed: ${error.message}`
    };
  }

  return {
    offers: currentOffers.filter((offer) => offer.id !== id),
    mode: "supabase"
  };
}

export async function clearSavedOffers(currentOffers: Offer[]): Promise<StoreResult> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    clearCustomOffers();

    return {
      offers: [],
      mode: "localStorage"
    };
  }

  const { error } = await supabase
    .from("offers")
    .delete()
    .in("source_type", ["manual", "ai_scan", "scraper"]);

  if (error) {
    return {
      offers: currentOffers,
      mode: "supabase",
      error: `Supabase clear failed: ${error.message}`
    };
  }

  return {
    offers: [],
    mode: "supabase"
  };
}

export function rowToOffer(row: DatabaseOfferRow): Offer {
  return {
    id: row.id,
    store: row.store,
    productName: row.product_name,
    brand: row.brand ?? undefined,
    category: row.category,
    packageSize: row.package_size,
    price: Number(row.price),
    oldPrice: row.old_price === null || row.old_price === undefined ? undefined : Number(row.old_price),
    currency: row.currency,
    unitPrice: Number(row.unit_price),
    unitLabel: row.unit_label,
    isPromo: row.is_promo,
    validFrom: row.valid_from ?? undefined,
    validUntil: row.valid_until ?? undefined,
    lastCheckedAt: row.last_checked_at,
    sourceUrl: row.source_url,
    tags: row.tags ?? [],
    sourceType: row.source_type
  };
}

export function offerToRow(offer: Offer): DatabaseOfferRow {
  return {
    id: offer.id,
    store: offer.store,
    product_name: offer.productName,
    brand: offer.brand ?? null,
    category: offer.category,
    package_size: offer.packageSize,
    price: offer.price,
    old_price: offer.oldPrice ?? null,
    currency: offer.currency,
    unit_price: offer.unitPrice,
    unit_label: offer.unitLabel,
    is_promo: offer.isPromo,
    valid_from: offer.validFrom ?? null,
    valid_until: offer.validUntil ?? null,
    last_checked_at: offer.lastCheckedAt,
    source_url: offer.sourceUrl,
    tags: offer.tags,
    source_type: offer.sourceType
  };
}

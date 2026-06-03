"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { offers as demoOffers } from "@/data/offers";
import { addSavedOffer, clearSavedOffers, deleteSavedOffer, loadSavedOffers } from "@/lib/offerStore";
import { discountPercent, formatPrice, getUniqueCategories, getUniqueStores } from "@/lib/search";
import type { Currency, Offer, OfferFormState, StorageMode } from "@/types";

const initialFormState: OfferFormState = {
  store: "Lidl",
  productName: "",
  brand: "",
  category: "Основни продукти",
  packageSize: "1 бр.",
  price: "",
  oldPrice: "",
  currency: "лв",
  unitPrice: "",
  unitLabel: "лв/бр",
  isPromo: true,
  validFrom: "",
  validUntil: "",
  sourceUrl: "#",
  tags: ""
};

export default function AdminPage() {
  const [form, setForm] = useState<OfferFormState>(initialFormState);
  const [savedOffers, setSavedOffers] = useState<Offer[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>("localStorage");
  const [message, setMessage] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    async function loadData() {
      const result = await loadSavedOffers();
      setSavedOffers(result.offers);
      setStorageMode(result.mode);

      if (result.error) {
        setMessage(result.error);
      }
    }

    loadData();
  }, []);

  const knownStores = useMemo(() => getUniqueStores([...demoOffers, ...savedOffers]), [savedOffers]);
  const knownCategories = useMemo(() => getUniqueCategories([...demoOffers, ...savedOffers]), [savedOffers]);

  function updateForm<K extends keyof OfferFormState>(key: K, value: OfferFormState[K]) {
    setForm((current) => ({
      ...current,
      [key]: value
    }));
  }

  function parseNumber(value: string): number | null {
    const normalized = value.replace(",", ".").trim();
    const number = Number(normalized);

    if (!Number.isFinite(number) || number <= 0) {
      return null;
    }

    return number;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = parseNumber(form.price);
    const unitPrice = parseNumber(form.unitPrice || form.price);
    const oldPrice = form.oldPrice.trim() ? parseNumber(form.oldPrice) : null;

    if (!form.productName.trim()) {
      setMessage("Моля въведи име на продукт.");
      return;
    }

    if (!price || !unitPrice) {
      setMessage("Моля въведи валидна цена и цена за единица.");
      return;
    }

    if (oldPrice !== null && oldPrice <= price) {
      setMessage("Старата цена трябва да е по-висока от новата цена.");
      return;
    }

    const now = new Date();

    const offer: Offer = {
      id: `manual-${now.getTime()}`,
      store: form.store.trim() || "Неизвестен магазин",
      productName: form.productName.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category.trim() || "Друго",
      packageSize: form.packageSize.trim() || "1 бр.",
      price,
      oldPrice: oldPrice ?? undefined,
      currency: form.currency,
      unitPrice,
      unitLabel: form.unitLabel.trim() || "лв/бр",
      isPromo: form.isPromo,
      validFrom: form.validFrom || undefined,
      validUntil: form.validUntil || undefined,
      lastCheckedAt: now.toLocaleString("bg-BG"),
      sourceUrl: form.sourceUrl.trim() || "#",
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      sourceType: "manual"
    };

    setIsBusy(true);
    const result = await addSavedOffer(offer, savedOffers);
    setSavedOffers(result.offers);
    setStorageMode(result.mode);
    setIsBusy(false);

    setForm({
      ...initialFormState,
      store: form.store,
      category: form.category,
      currency: form.currency,
      unitLabel: form.unitLabel
    });

    setMessage(result.error ?? `Офертата е добавена успешно (${result.mode}).`);
  }

  async function handleDeleteOffer(id: string) {
    setIsBusy(true);
    const result = await deleteSavedOffer(id, savedOffers);
    setSavedOffers(result.offers);
    setStorageMode(result.mode);
    setIsBusy(false);
    setMessage(result.error ?? "Офертата беше изтрита.");
  }

  async function handleClearAll() {
    const confirmed = window.confirm("Сигурен ли си, че искаш да изтриеш всички admin/scanner оферти?");

    if (!confirmed) {
      return;
    }

    setIsBusy(true);
    const result = await clearSavedOffers(savedOffers);
    setSavedOffers(result.offers);
    setStorageMode(result.mode);
    setIsBusy(false);
    setMessage(result.error ?? "Всички admin/scanner оферти са изтрити.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(savedOffers, null, 2)], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cenaradar-admin-offers.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page-shell">
      <nav className="top-nav">
        <Link href="/" className="brand-link">CenaRadar BG</Link>
        <div className="nav-actions">
          <span className="version-badge">v1.6</span>
          <span className={storageMode === "supabase" ? "mode-badge online" : "mode-badge"}>
            {storageMode === "supabase" ? "Supabase" : "localStorage"}
          </span>
          <Link href="/scanner" className="nav-button alt">Scanner</Link>
          <Link href="/" className="nav-button">Търсачка</Link>
        </div>
      </nav>

      <section className="admin-hero">
        <div>
          <p className="eyebrow">Admin · manual data entry</p>
          <h1>Добавяне на оферти</h1>
          <p className="hero-text">
            Ръчно добавяне на оферти. Scanner страницата използва същия storage слой,
            но маркира офертите като `ai_scan`.
          </p>
        </div>
      </section>

      {message ? <p className="status-message top-status">{message}</p> : null}

      <section className="admin-grid">
        <form className="panel admin-form" onSubmit={handleSubmit}>
          <div className="form-row two-columns">
            <label>
              Магазин
              <input
                list="known-stores"
                value={form.store}
                onChange={(event) => updateForm("store", event.target.value)}
                placeholder="Lidl, Kaufland, Billa..."
              />
              <datalist id="known-stores">
                {knownStores.map((store) => (
                  <option value={store} key={store} />
                ))}
              </datalist>
            </label>

            <label>
              Категория
              <input
                list="known-categories"
                value={form.category}
                onChange={(event) => updateForm("category", event.target.value)}
                placeholder="Основни продукти"
              />
              <datalist id="known-categories">
                {knownCategories.map((category) => (
                  <option value={category} key={category} />
                ))}
              </datalist>
            </label>
          </div>

          <label>
            Име на продукт
            <input
              value={form.productName}
              onChange={(event) => updateForm("productName", event.target.value)}
              placeholder="Пример: Олио Калиакра 1л"
            />
          </label>

          <div className="form-row two-columns">
            <label>
              Марка
              <input
                value={form.brand}
                onChange={(event) => updateForm("brand", event.target.value)}
                placeholder="Калиакра, Боженци..."
              />
            </label>

            <label>
              Разфасовка
              <input
                value={form.packageSize}
                onChange={(event) => updateForm("packageSize", event.target.value)}
                placeholder="1 л, 400 г, 10 бр."
              />
            </label>
          </div>

          <div className="form-row three-columns">
            <label>
              Цена
              <input
                value={form.price}
                onChange={(event) => updateForm("price", event.target.value)}
                placeholder="3.29"
                inputMode="decimal"
              />
            </label>

            <label>
              Стара цена
              <input
                value={form.oldPrice}
                onChange={(event) => updateForm("oldPrice", event.target.value)}
                placeholder="4.19"
                inputMode="decimal"
              />
            </label>

            <label>
              Валута
              <select
                value={form.currency}
                onChange={(event) => updateForm("currency", event.target.value as Currency)}
              >
                <option value="лв">лв</option>
                <option value="€">€</option>
              </select>
            </label>
          </div>

          <div className="form-row two-columns">
            <label>
              Цена за единица
              <input
                value={form.unitPrice}
                onChange={(event) => updateForm("unitPrice", event.target.value)}
                placeholder="3.29"
                inputMode="decimal"
              />
            </label>

            <label>
              Единица
              <input
                value={form.unitLabel}
                onChange={(event) => updateForm("unitLabel", event.target.value)}
                placeholder="лв/л, лв/кг, лв/бр"
              />
            </label>
          </div>

          <div className="form-row three-columns">
            <label>
              Валидна от
              <input
                type="date"
                value={form.validFrom}
                onChange={(event) => updateForm("validFrom", event.target.value)}
              />
            </label>

            <label>
              Валидна до
              <input
                type="date"
                value={form.validUntil}
                onChange={(event) => updateForm("validUntil", event.target.value)}
              />
            </label>

            <label>
              Source URL
              <input
                value={form.sourceUrl}
                onChange={(event) => updateForm("sourceUrl", event.target.value)}
                placeholder="https://..."
              />
            </label>
          </div>

          <label>
            Tags за търсене
            <input
              value={form.tags}
              onChange={(event) => updateForm("tags", event.target.value)}
              placeholder="олио, слънчогледово, 1л"
            />
          </label>

          <label className="checkbox-row checkbox-row-form">
            <input
              type="checkbox"
              checked={form.isPromo}
              onChange={(event) => updateForm("isPromo", event.target.checked)}
            />
            Това е промоция
          </label>

          <button type="submit" className="primary-button" disabled={isBusy}>
            {isBusy ? "Записване..." : "Добави оферта"}
          </button>
        </form>

        <section className="panel admin-list-panel">
          <div className="admin-list-header">
            <div>
              <h2>Admin/scanner оферти</h2>
              <p className="muted">{savedOffers.length} оферти · режим: {storageMode}</p>
            </div>
            <div className="admin-actions">
              <button type="button" onClick={exportJson} disabled={savedOffers.length === 0 || isBusy}>
                Export JSON
              </button>
              <button type="button" onClick={handleClearAll} disabled={savedOffers.length === 0 || isBusy}>
                Clear
              </button>
            </div>
          </div>

          <div className="admin-offers-list">
            {savedOffers.map((offer) => {
              const discount = discountPercent(offer);

              return (
                <article className="admin-offer-card" key={offer.id}>
                  <div>
                    <p className="store-name">{offer.store}</p>
                    <h3>{offer.productName}</h3>
                    <p className="offer-meta">
                      {offer.category} · {offer.packageSize} · {offer.unitPrice.toFixed(2)} {offer.unitLabel}
                    </p>
                    <p className="offer-meta">Валидност: {offer.validFrom || "?"} – {offer.validUntil || "?"}</p>
                    <p className="offer-meta">Source: {offer.sourceType}</p>
                    {discount ? <p className="discount-line">Намаление: -{discount}%</p> : null}
                  </div>

                  <div className="admin-offer-actions">
                    <strong>{formatPrice(offer)}</strong>
                    <button type="button" onClick={() => handleDeleteOffer(offer.id)} disabled={isBusy}>
                      Изтрий
                    </button>
                  </div>
                </article>
              );
            })}

            {savedOffers.length === 0 ? (
              <div className="empty-state">
                <h3>Още няма admin/scanner оферти</h3>
                <p>Добави ръчно или използвай scanner flow.</p>
              </div>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  );
}

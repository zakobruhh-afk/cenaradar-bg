"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { loadCustomOffers, saveCustomOffers, clearCustomOffers } from "@/lib/customOffers";
import { discountPercent, formatPrice, getUniqueCategories, getUniqueStores } from "@/lib/search";
import { offers as demoOffers } from "@/data/offers";
import type { Currency, Offer, OfferFormState } from "@/types";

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
  validUntil: "",
  sourceUrl: "#",
  tags: ""
};

export default function AdminPage() {
  const [form, setForm] = useState<OfferFormState>(initialFormState);
  const [customOffers, setCustomOffers] = useState<Offer[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setCustomOffers(loadCustomOffers());
  }, []);

  const knownStores = useMemo(() => getUniqueStores([...demoOffers, ...customOffers]), [customOffers]);
  const knownCategories = useMemo(() => getUniqueCategories([...demoOffers, ...customOffers]), [customOffers]);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
      validUntil: form.validUntil || undefined,
      lastCheckedAt: now.toLocaleString("bg-BG"),
      sourceUrl: form.sourceUrl.trim() || "#",
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      sourceType: "manual"
    };

    const nextOffers = [offer, ...customOffers];

    setCustomOffers(nextOffers);
    saveCustomOffers(nextOffers);
    setForm({
      ...initialFormState,
      store: form.store,
      category: form.category,
      currency: form.currency,
      unitLabel: form.unitLabel
    });
    setMessage("Офертата е добавена успешно.");
  }

  function deleteOffer(id: string) {
    const nextOffers = customOffers.filter((offer) => offer.id !== id);
    setCustomOffers(nextOffers);
    saveCustomOffers(nextOffers);
    setMessage("Офертата беше изтрита.");
  }

  function clearAll() {
    const confirmed = window.confirm("Сигурен ли си, че искаш да изтриеш всички ръчно добавени оферти?");

    if (!confirmed) {
      return;
    }

    setCustomOffers([]);
    clearCustomOffers();
    setMessage("Всички ръчно добавени оферти са изтрити.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(customOffers, null, 2)], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cenaradar-custom-offers.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page-shell">
      <nav className="top-nav">
        <Link href="/" className="brand-link">CenaRadar BG</Link>
        <div className="nav-actions">
          <span className="version-badge">v1.1</span>
          <Link href="/" className="nav-button">Към търсачката</Link>
        </div>
      </nav>

      <section className="admin-hero">
        <div>
          <p className="eyebrow">Admin · manual data entry</p>
          <h1>Добавяне на оферти</h1>
          <p className="hero-text">
            Тук въвеждаш оферти ръчно. Това е временна версия преди Supabase.
            По-късно AI scanner-ът ще попълва тази форма автоматично от снимка/PDF брошура.
          </p>
        </div>
      </section>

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

          <div className="form-row two-columns">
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

          <button type="submit" className="primary-button">Добави оферта</button>
          {message ? <p className="status-message">{message}</p> : null}
        </form>

        <section className="panel admin-list-panel">
          <div className="admin-list-header">
            <div>
              <h2>Ръчно добавени оферти</h2>
              <p className="muted">{customOffers.length} оферти в localStorage</p>
            </div>
            <div className="admin-actions">
              <button type="button" onClick={exportJson} disabled={customOffers.length === 0}>
                Export JSON
              </button>
              <button type="button" onClick={clearAll} disabled={customOffers.length === 0}>
                Clear
              </button>
            </div>
          </div>

          <div className="admin-offers-list">
            {customOffers.map((offer) => {
              const discount = discountPercent(offer);

              return (
                <article className="admin-offer-card" key={offer.id}>
                  <div>
                    <p className="store-name">{offer.store}</p>
                    <h3>{offer.productName}</h3>
                    <p className="offer-meta">
                      {offer.category} · {offer.packageSize} · {offer.unitPrice.toFixed(2)} {offer.unitLabel}
                    </p>
                    {discount ? <p className="discount-line">Намаление: -{discount}%</p> : null}
                  </div>

                  <div className="admin-offer-actions">
                    <strong>{formatPrice(offer)}</strong>
                    <button type="button" onClick={() => deleteOffer(offer.id)}>Изтрий</button>
                  </div>
                </article>
              );
            })}

            {customOffers.length === 0 ? (
              <div className="empty-state">
                <h3>Още няма ръчно добавени оферти</h3>
                <p>Добави първата оферта и после я провери в основната търсачка.</p>
              </div>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  );
}

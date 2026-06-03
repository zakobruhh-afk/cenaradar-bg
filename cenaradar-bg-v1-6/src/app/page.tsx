"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { offers as demoOffers } from "@/data/offers";
import { loadSavedOffers } from "@/lib/offerStore";
import {
  buildBasketMatches,
  discountPercent,
  formatPrice,
  formatValidity,
  getValidityStatus,
  getUniqueCategories,
  getUniqueStores,
  offerMatchesQuery,
  sortOffers
} from "@/lib/search";
import type { Offer, SortMode, StorageMode } from "@/types";

export default function HomePage() {
  const [savedOffers, setSavedOffers] = useState<Offer[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>("localStorage");
  const [storeError, setStoreError] = useState("");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("low-high");
  const [storeFilter, setStoreFilter] = useState("Всички");
  const [categoryFilter, setCategoryFilter] = useState("Всички");
  const [onlyPromos, setOnlyPromos] = useState(false);
  const [basketText, setBasketText] = useState("олио\nмляко\nяйца");

  useEffect(() => {
    async function loadData() {
      const result = await loadSavedOffers();
      setSavedOffers(result.offers);
      setStorageMode(result.mode);
      setStoreError(result.error ?? "");
    }

    loadData();
  }, []);

  const allOffers = useMemo(() => [...savedOffers, ...demoOffers], [savedOffers]);
  const stores = useMemo(() => getUniqueStores(allOffers), [allOffers]);
  const categories = useMemo(() => getUniqueCategories(allOffers), [allOffers]);

  const filteredOffers = useMemo(() => {
    const result = allOffers.filter((offer) => {
      const matchesQuery = offerMatchesQuery(offer, query);
      const matchesStore = storeFilter === "Всички" || offer.store === storeFilter;
      const matchesCategory = categoryFilter === "Всички" || offer.category === categoryFilter;
      const matchesPromo = !onlyPromos || offer.isPromo;

      return matchesQuery && matchesStore && matchesCategory && matchesPromo;
    });

    return sortOffers(result, sortMode);
  }, [allOffers, query, sortMode, storeFilter, categoryFilter, onlyPromos]);

  const basketMatches = useMemo(() => buildBasketMatches(allOffers, basketText), [allOffers, basketText]);

  const basketTotal = basketMatches.reduce((total, match) => {
    if (!match.offer) {
      return total;
    }

    return total + match.offer.price;
  }, 0);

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
          <Link href="/admin" className="nav-button">Admin</Link>
        </div>
      </nav>

      {storeError ? <p className="warning-message">{storeError}</p> : null}

      <section className="hero">
        <div>
          <p className="eyebrow">MVP v1.6 · Brochure scanner flow</p>
          <h1>CenaRadar BG</h1>
          <p className="hero-text">
            Търси продукти, сравнявай промоции и виж къде е най-евтино. v1.6 добавя
            първи scanner flow: качване на брошура, AI mock extraction, review и запис.
          </p>
        </div>

        <div className="hero-card">
          <span className="hero-card-number">{allOffers.length}</span>
          <span className="hero-card-label">общо оферти</span>
          <span className="hero-card-small">{savedOffers.length} добавени през admin/scanner</span>
        </div>
      </section>

      <section className="grid-layout">
        <div className="main-column">
          <section className="panel search-panel">
            <label htmlFor="search">Търси продукт</label>
            <input
              id="search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Пример: олио, мляко, яйца, сирене..."
            />

            <div className="filters">
              <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
                <option value="low-high">Цена: ниска към висока</option>
                <option value="high-low">Цена: висока към ниска</option>
              </select>

              <select value={storeFilter} onChange={(event) => setStoreFilter(event.target.value)}>
                <option>Всички</option>
                {stores.map((store) => (
                  <option key={store}>{store}</option>
                ))}
              </select>

              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option>Всички</option>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={onlyPromos}
                  onChange={(event) => setOnlyPromos(event.target.checked)}
                />
                Само промоции
              </label>
            </div>
          </section>

          <section className="results-header">
            <div>
              <h2>Резултати</h2>
              <p>{filteredOffers.length} намерени оферти</p>
            </div>
          </section>

          <section className="offers-list">
            {filteredOffers.map((offer) => {
              const discount = discountPercent(offer);
              const validityStatus = getValidityStatus(offer);

              return (
                <article className={offer.sourceType !== "demo" ? "offer-card manual-offer" : "offer-card"} key={offer.id}>
                  <div className="offer-top">
                    <div>
                      <p className="store-name">{offer.store}</p>
                      <h3>{offer.productName}</h3>
                      <p className="offer-meta">
                        {offer.category} · {offer.packageSize}
                      </p>
                    </div>

                    <div className="price-block">
                      <span className="price">{formatPrice(offer)}</span>
                      {offer.oldPrice ? <span className="old-price">{offer.oldPrice.toFixed(2)} {offer.currency}</span> : null}
                    </div>
                  </div>

                  <div className="offer-bottom">
                    <span>{offer.unitPrice.toFixed(2)} {offer.unitLabel}</span>
                    <span>{offer.isPromo ? "Промоция" : "Редовна цена"}</span>
                    {discount ? <span>-{discount}%</span> : null}
                    <span>{offer.sourceType === "ai_scan" ? "Gemini scan" : offer.sourceType === "manual" ? "Admin" : "Demo"}</span>
                    <span className={`validity-badge ${validityStatus}`}>{formatValidity(offer)}</span>
                    <span>Проверено: {offer.lastCheckedAt}</span>
                  </div>
                </article>
              );
            })}

            {filteredOffers.length === 0 ? (
              <div className="empty-state">
                <h3>Няма резултати</h3>
                <p>Пробвай с по-обща дума като “мляко”, “олио” или махни някой филтър.</p>
              </div>
            ) : null}
          </section>
        </div>

        <aside className="side-column">
          <section className="panel">
            <h2>Бърза кошница</h2>
            <p className="muted">
              Напиши продукти на нов ред. Приложението намира най-евтината оферта за всеки.
            </p>
            <textarea
              value={basketText}
              onChange={(event) => setBasketText(event.target.value)}
              rows={6}
              placeholder="олио\nмляко\nяйца"
            />

            <div className="basket-list">
              {basketMatches.map((match) => (
                <div className="basket-row" key={match.term}>
                  <span>{match.term}</span>
                  {match.offer ? (
                    <strong>
                      {match.offer.store} · {formatPrice(match.offer)}
                    </strong>
                  ) : (
                    <strong>няма резултат</strong>
                  )}
                </div>
              ))}
            </div>

            <div className="basket-total">
              <span>Общо намерено:</span>
              <strong>{basketTotal.toFixed(2)} лв</strong>
            </div>
          </section>

          <section className="panel scanner-panel">
            <p className="eyebrow">Ново във v1.6</p>
            <h2>Gemini scanner flow</h2>
            <p>
              Качи брошура, прегледай извлечените продукти и запиши одобрените като оферти.
            </p>
            <Link href="/scanner" className="dark-card-link">Отвори scanner</Link>
          </section>
        </aside>
      </section>
    </main>
  );
}

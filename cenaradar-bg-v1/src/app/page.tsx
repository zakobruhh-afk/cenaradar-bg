"use client";

import { useMemo, useState } from "react";
import { categories, offers, stores } from "@/data/offers";
import { buildBasketMatches, discountPercent, formatPrice, offerMatchesQuery, sortOffers } from "@/lib/search";
import type { SortMode } from "@/types";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("low-high");
  const [storeFilter, setStoreFilter] = useState("Всички");
  const [categoryFilter, setCategoryFilter] = useState("Всички");
  const [onlyPromos, setOnlyPromos] = useState(false);
  const [basketText, setBasketText] = useState("олио\nмляко\nяйца");

  const filteredOffers = useMemo(() => {
    const result = offers.filter((offer) => {
      const matchesQuery = offerMatchesQuery(offer, query);
      const matchesStore = storeFilter === "Всички" || offer.store === storeFilter;
      const matchesCategory = categoryFilter === "Всички" || offer.category === categoryFilter;
      const matchesPromo = !onlyPromos || offer.isPromo;

      return matchesQuery && matchesStore && matchesCategory && matchesPromo;
    });

    return sortOffers(result, sortMode);
  }, [query, sortMode, storeFilter, categoryFilter, onlyPromos]);

  const basketMatches = useMemo(() => buildBasketMatches(offers, basketText), [basketText]);

  const basketTotal = basketMatches.reduce((total, match) => {
    if (!match.offer) {
      return total;
    }

    return total + match.offer.price;
  }, 0);

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">MVP v1 · Demo data</p>
          <h1>CenaRadar BG</h1>
          <p className="hero-text">
            Търси продукти, сравнявай промоции и виж къде е най-евтино. Първата версия
            работи с примерни данни, за да изградим интерфейса и логиката преди реални
            брошури, scraping и AI сканиране.
          </p>
        </div>

        <div className="hero-card">
          <span className="hero-card-number">{offers.length}</span>
          <span className="hero-card-label">примерни оферти</span>
          <span className="hero-card-small">следва: база данни + AI scanner</span>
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

              return (
                <article className="offer-card" key={offer.id}>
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
            <p className="eyebrow">Следваща функция</p>
            <h2>AI сканиране на брошура</h2>
            <p>
              След MVP-то добавяме upload на снимка/PDF. AI ще извлича продукт, цена,
              стара цена и магазин, а човек ще потвърждава преди запис в базата.
            </p>
          </section>
        </aside>
      </section>
    </main>
  );
}

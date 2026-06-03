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
  getUniqueCategories,
  getUniqueStores,
  getValidityStatus,
  offerMatchesQuery,
  sortOffers
} from "@/lib/search";
import type { Offer, SortMode, StorageMode } from "@/types";

const CART_STORAGE_KEY = "cenaradar-bg-cart-v1";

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
  const [cartItems, setCartItems] = useState<Offer[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      const result = await loadSavedOffers();
      setSavedOffers(result.offers);
      setStorageMode(result.mode);
      setStoreError(result.error ?? "");
    }

    loadData();

    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);

      if (raw) {
        try {
          const parsed = JSON.parse(raw);

          if (Array.isArray(parsed)) {
            setCartItems(parsed);
          }
        } catch {
          // ignore invalid cart cache
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems]);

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

  const cartTotal = cartItems.reduce((total, offer) => total + offer.price, 0);
  const cartSavings = cartItems.reduce((total, offer) => {
    if (!offer.oldPrice || offer.oldPrice <= offer.price) {
      return total;
    }

    return total + (offer.oldPrice - offer.price);
  }, 0);

  function addToCart(offer: Offer) {
    setCartItems((current) => {
      const exists = current.some((item) => item.id === offer.id);
      if (exists) {
        return current;
      }
      return [...current, offer];
    });
    setIsCartOpen(true);
  }

  function removeFromCart(id: string) {
    setCartItems((current) => current.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCartItems([]);
  }

  function addCheapestMatchesToCart() {
    const validOffers = basketMatches
      .map((match) => match.offer)
      .filter((offer): offer is Offer => offer !== null);

    if (validOffers.length === 0) {
      return;
    }

    setCartItems((current) => {
      const existingIds = new Set(current.map((item) => item.id));
      const nextItems = [...current];

      for (const offer of validOffers) {
        if (!existingIds.has(offer.id)) {
          nextItems.push(offer);
          existingIds.add(offer.id);
        }
      }

      return nextItems;
    });

    setIsCartOpen(true);
  }

  return (
    <main className="page-shell">
      <nav className="top-nav">
        <Link href="/" className="brand-link">CenaRadar BG</Link>
        <div className="nav-actions">
          <span className="version-badge">v1.7</span>
          <span className={storageMode === "supabase" ? "mode-badge online" : "mode-badge"}>
            {storageMode === "supabase" ? "Supabase" : "localStorage"}
          </span>
          <Link href="/scanner" className="nav-button alt">Scanner</Link>
          <Link href="/admin" className="nav-button">Admin</Link>
          <button type="button" className="cart-button" onClick={() => setIsCartOpen(true)}>
            🛒 Количка <span className="cart-count">{cartItems.length}</span>
          </button>
        </div>
      </nav>

      {storeError ? <p className="warning-message">{storeError}</p> : null}

      <section className="hero hero-friendly">
        <div>
          <p className="eyebrow">MVP v1.7 · По-user-friendly начална страница</p>
          <h1>Изгубен си в промоции и брошури? CenaRadar е тук за теб!</h1>
          <p className="hero-text">
            Спри да отваряш 10 сайта и 15 брошури. Потърси продукт, сравни цените,
            виж къде е най-евтино и си събери количка с най-добрите оферти.
          </p>

          <div className="hero-points">
            <div className="hero-point">
              <strong>Сравнявай лесно</strong>
              <span>Виж най-добрите оферти от различни магазини на едно място.</span>
            </div>
            <div className="hero-point">
              <strong>Пази време</strong>
              <span>Бързата количка намира най-евтините предложения за ежедневни продукти.</span>
            </div>
            <div className="hero-point">
              <strong>Следи валидността</strong>
              <span>Виж от кога до кога е активна промоцията.</span>
            </div>
          </div>
        </div>

        <div className="hero-card">
          <span className="hero-card-number">{allOffers.length}</span>
          <span className="hero-card-label">общо оферти</span>
          <span className="hero-card-small">{savedOffers.length} добавени през admin/scanner</span>
          <div className="hero-mini-stats">
            <div>
              <strong>{filteredOffers.length}</strong>
              <span>резултата</span>
            </div>
            <div>
              <strong>{cartItems.length}</strong>
              <span>в количката</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid-layout">
        <div className="main-column">
          <section className="panel search-panel">
            <div className="section-heading">
              <div>
                <h2>Търси и сравнявай</h2>
                <p className="muted">Напиши продукт като “олио”, “мляко”, “кафе”, “сирене”.</p>
              </div>
            </div>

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

                  <div className="product-card-actions">
                    <button type="button" className="secondary-button" onClick={() => addToCart(offer)}>
                      Добави в количка
                    </button>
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
          <section className="panel quick-basket-panel">
            <div className="section-heading">
              <div>
                <h2>Бърза кошница</h2>
                <p className="muted">
                  Напиши продукти на нов ред и CenaRadar ще намери най-евтините предложения.
                </p>
              </div>
            </div>

            <textarea
              value={basketText}
              onChange={(event) => setBasketText(event.target.value)}
              rows={6}
              placeholder={"олио\nмляко\nяйца\nсирене"}
            />

            <div className="basket-actions">
              <button type="button" className="primary-button" onClick={addCheapestMatchesToCart}>
                Добави най-евтините в количката
              </button>
              <button type="button" className="secondary-button" onClick={() => setIsCartOpen(true)}>
                Виж количката
              </button>
            </div>

            <div className="basket-list detailed-basket-list">
              {basketMatches.map((match) => {
                if (!match.offer) {
                  return (
                    <div className="basket-match-card missing" key={match.term}>
                      <div>
                        <strong>{match.term}</strong>
                        <p>Няма намерена оферта за този продукт.</p>
                      </div>
                    </div>
                  );
                }

                const discount = discountPercent(match.offer);

                return (
                  <div className="basket-match-card" key={match.term}>
                    <div className="basket-match-main">
                      <div>
                        <span className="basket-label">Търсено:</span>
                        <strong>{match.term}</strong>
                        <h4>{match.offer.productName}</h4>
                        <p>{match.offer.store} · {match.offer.packageSize}</p>
                      </div>

                      <div className="basket-price-side">
                        <strong>{formatPrice(match.offer)}</strong>
                        {discount ? <span className="discount-pill">-{discount}%</span> : <span className="discount-pill neutral">Без намаление</span>}
                      </div>
                    </div>

                    <div className="basket-match-bottom">
                      <span>{match.offer.unitPrice.toFixed(2)} {match.offer.unitLabel}</span>
                      <span>{formatValidity(match.offer)}</span>
                      <button type="button" className="link-button" onClick={() => addToCart(match.offer!)}>
                        Добави в количката
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="basket-total detailed-total">
              <span>Общо намерено:</span>
              <strong>{basketTotal.toFixed(2)} лв</strong>
            </div>
          </section>

          <section className="panel scanner-panel">
            <p className="eyebrow">Ново във v1.7</p>
            <h2>По-удобна количка</h2>
            <p>
              Вече можеш да добавяш оферти директно в количка, да виждаш магазин,
              цена, намаление и обща сума на едно място.
            </p>
            <button type="button" className="dark-card-link button-reset" onClick={() => setIsCartOpen(true)}>
              Отвори количката
            </button>
          </section>
        </aside>
      </section>

      {isCartOpen ? (
        <div className="cart-overlay" onClick={() => setIsCartOpen(false)}>
          <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="cart-drawer-header">
              <div>
                <h2>Твоята количка</h2>
                <p className="muted">{cartItems.length} продукта</p>
              </div>
              <button type="button" className="icon-close" onClick={() => setIsCartOpen(false)}>✕</button>
            </div>

            <div className="cart-drawer-body">
              {cartItems.length === 0 ? (
                <div className="empty-state compact">
                  <h3>Количката е празна</h3>
                  <p>Добави продукти от резултатите или от бързата кошница.</p>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cartItems.map((item) => {
                    const discount = discountPercent(item);
                    const validityLabel = formatValidity(item)
                      .replace("Валидно: ", "")
                      .replace("Валидно до: ", "до ")
                      .replace("Валидно от: ", "от ");

                    return (
                      <article className="cart-item-card" key={item.id}>
                        <div className="cart-item-top">
                          <div>
                            <p className="store-name">{item.store}</p>
                            <h3>{item.productName}</h3>
                            <p className="offer-meta">{item.packageSize}</p>
                          </div>
                          <button type="button" className="remove-link" onClick={() => removeFromCart(item.id)}>
                            Премахни
                          </button>
                        </div>

                        <div className="cart-item-meta">
                          <span><strong>Цена:</strong> {formatPrice(item)}</span>
                          <span><strong>Магазин:</strong> {item.store}</span>
                          <span><strong>Валидност:</strong> {validityLabel}</span>
                          {discount ? (
                            <span><strong>Намаление:</strong> -{discount}%</span>
                          ) : (
                            <span><strong>Намаление:</strong> няма</span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-summary-row">
                <span>Общо:</span>
                <strong>{cartTotal.toFixed(2)} лв</strong>
              </div>
              <div className="cart-summary-row">
                <span>Спестяваш:</span>
                <strong>{cartSavings.toFixed(2)} лв</strong>
              </div>

              <div className="cart-footer-actions">
                <button type="button" className="secondary-button" onClick={clearCart} disabled={cartItems.length === 0}>
                  Изчисти
                </button>
                <button type="button" className="primary-button" onClick={() => setIsCartOpen(false)}>
                  Продължи
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
}

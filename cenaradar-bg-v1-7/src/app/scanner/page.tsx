"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { addManySavedOffers, loadSavedOffers } from "@/lib/offerStore";
import { draftToOffer } from "@/lib/brochureMock";
import type { BrochureDraft, Currency, Offer, OfferFormState, StorageMode } from "@/types";

type ScanResponse = {
  mode?: "gemini" | "mock";
  model?: string;
  message?: string;
  drafts?: BrochureDraft[];
  warnings?: string[];
  error?: string;
};

export default function ScannerPage() {
  const [savedOffers, setSavedOffers] = useState<Offer[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>("localStorage");
  const [storeName, setStoreName] = useState("Billa");
  const [currency, setCurrency] = useState<Currency>("лв");
  const [sourceUrl, setSourceUrl] = useState("#");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [drafts, setDrafts] = useState<BrochureDraft[]>([]);
  const [message, setMessage] = useState("");
  const [scanMode, setScanMode] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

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

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const approvedCount = useMemo(() => drafts.filter((draft) => draft.approved).length, [drafts]);

  function detectStoreFromFileName(name: string): string | null {
    const lowerName = name.toLowerCase();

    if (lowerName.includes("billa")) return "Billa";
    if (lowerName.includes("lidl")) return "Lidl";
    if (lowerName.includes("kaufland")) return "Kaufland";
    if (lowerName.includes("fantastico") || lowerName.includes("фантастико")) return "Фантастико";
    if (lowerName.includes("tmarket") || lowerName.includes("t-market")) return "T Market";

    return null;
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setSelectedFile(file);
    setFileName(file.name);
    setDrafts([]);
    setScanMode("");

    const detectedStore = detectStoreFromFileName(file.name);

    if (detectedStore) {
      setStoreName(detectedStore);
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl("");
    }

    setMessage(
      detectedStore
        ? `Файлът е избран. Разпознат магазин от името на файла: ${detectedStore}. Натисни “Scan brochure”.`
        : "Файлът е избран. Провери магазина горе и натисни “Scan brochure”."
    );
  }

  async function runScan() {
    if (!selectedFile) {
      setMessage("Първо избери снимка или PDF брошура.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("store", storeName);
    formData.append("currency", currency);
    formData.append("sourceUrl", sourceUrl);

    setIsScanning(true);
    setMessage("Сканиране... При PDF с много страници може да отнеме повече време.");

    try {
      const response = await fetch("/api/scan-brochure", {
        method: "POST",
        body: formData
      });

      const payload = (await response.json()) as ScanResponse;

      if (!response.ok) {
        throw new Error(payload.error ?? "Scan failed.");
      }

      setDrafts(payload.drafts ?? []);
      setScanMode(payload.mode === "gemini" ? `Gemini · ${payload.model ?? "model"}` : "Mock scan");
      setMessage(payload.message ?? `Извлечени са ${payload.drafts?.length ?? 0} продукта.`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown scan error.";
      setMessage(errorMessage);
    } finally {
      setIsScanning(false);
    }
  }

  function updateDraft<K extends keyof OfferFormState>(
    draftId: string,
    key: K,
    value: OfferFormState[K]
  ) {
    setDrafts((currentDrafts) =>
      currentDrafts.map((draft) =>
        draft.draftId === draftId
          ? {
              ...draft,
              [key]: value
            }
          : draft
      )
    );
  }

  function updateDraftMeta(draftId: string, data: Partial<Pick<BrochureDraft, "approved" | "note" | "confidence">>) {
    setDrafts((currentDrafts) =>
      currentDrafts.map((draft) =>
        draft.draftId === draftId
          ? {
              ...draft,
              ...data
            }
          : draft
      )
    );
  }

  async function saveApprovedDrafts() {
    const approvedDrafts = drafts.filter((draft) => draft.approved);
    const offersToSave = approvedDrafts
      .map(draftToOffer)
      .filter((offer): offer is Offer => offer !== null);

    if (offersToSave.length === 0) {
      setMessage("Няма валидни одобрени оферти за запис.");
      return;
    }

    setIsBusy(true);
    const result = await addManySavedOffers(offersToSave, savedOffers);
    setSavedOffers(result.offers);
    setStorageMode(result.mode);
    setIsBusy(false);

    setDrafts((currentDrafts) => currentDrafts.filter((draft) => !draft.approved));
    setMessage(result.error ?? `Записани са ${offersToSave.length} оферти (${result.mode}).`);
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
          {scanMode ? <span className="mode-badge online">{scanMode}</span> : null}
          <Link href="/admin" className="nav-button alt">Admin</Link>
          <Link href="/" className="nav-button">Търсачка</Link>
        </div>
      </nav>

      <section className="admin-hero">
        <div>
          <p className="eyebrow">Scanner · Gemini extraction + validity dates</p>
          <h1>Сканиране на брошура</h1>
          <p className="hero-text">
            Качи снимка/PDF на брошура. Ако има GEMINI_API_KEY, приложението ще опита
            реално Gemini извличане. Ако няма ключ, ще върне mock данни, за да можеш пак
            да тестваш review flow-а.
          </p>
        </div>
      </section>

      {message ? <p className="status-message top-status">{message}</p> : null}

      <section className="scanner-grid">
        <section className="panel scanner-upload-panel">
          <h2>1. Upload</h2>

          <div className="form-row two-columns">
            <label>
              Магазин fallback
              <input
                value={storeName}
                onChange={(event) => setStoreName(event.target.value)}
                placeholder="Billa, Lidl, Kaufland..."
              />
            </label>

            <label>
              Валута
              <select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
                <option value="лв">лв</option>
                <option value="€">€</option>
              </select>
            </label>
          </div>

          <label>
            Source URL / линк към брошура
            <input
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://..."
            />
          </label>

          <label className="file-upload">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
            />
            <span>Избери снимка или PDF</span>
          </label>

          {fileName ? <p className="file-name">Избран файл: {fileName}</p> : null}

          {previewUrl ? (
            <div className="brochure-preview">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Brochure preview" />
            </div>
          ) : fileName ? (
            <div className="pdf-placeholder">
              <strong>PDF избран</strong>
              <span>Gemini endpoint-ът ще обработи PDF-а server-side, ако имаш GEMINI_API_KEY.</span>
            </div>
          ) : null}

          <button type="button" className="primary-button" onClick={runScan} disabled={isScanning}>
            {isScanning ? "Scanning..." : "Scan brochure"}
          </button>
        </section>

        <section className="panel scanner-help-panel">
          <h2>Какво се промени във v1.6?</h2>
          <ol>
            <li>Вече има реален `/api/scan-brochure` endpoint.</li>
            <li>PDF/снимката се праща към server-side route.</li>
            <li>Ако има GEMINI_API_KEY, endpoint-ът използва AI за extraction.</li>
            <li>Ако няма ключ, fallback-ва към mock extraction.</li>
            <li>Gemini е инструктиран да извлича до 100 оферти и периода на промоцията, не само 4–5.</li>
          </ol>
          <p className="muted">
            Пак трябва review. Gemini може да обърка цена, стара цена, магазин или разфасовка.
          </p>
        </section>
      </section>

      <section className="panel review-panel">
        <div className="review-header">
          <div>
            <h2>2. Review extracted offers</h2>
            <p className="muted">
              {drafts.length} реда · {approvedCount} одобрени за запис
            </p>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={saveApprovedDrafts}
            disabled={approvedCount === 0 || isBusy}
          >
            {isBusy ? "Записване..." : `Запиши одобрените (${approvedCount})`}
          </button>
        </div>

        <div className="drafts-list">
          {drafts.map((draft) => (
            <article className={draft.approved ? "draft-card approved" : "draft-card"} key={draft.draftId}>
              <div className="draft-card-top">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={draft.approved}
                    onChange={(event) => updateDraftMeta(draft.draftId, { approved: event.target.checked })}
                  />
                  Одобрена
                </label>

                <span className={draft.confidence >= 85 ? "confidence good" : draft.confidence >= 75 ? "confidence medium" : "confidence low"}>
                  Confidence: {draft.confidence}%
                </span>
              </div>

              <div className="form-row two-columns">
                <label>
                  Магазин
                  <input
                    value={draft.store}
                    onChange={(event) => updateDraft(draft.draftId, "store", event.target.value)}
                  />
                </label>
                <label>
                  Категория
                  <input
                    value={draft.category}
                    onChange={(event) => updateDraft(draft.draftId, "category", event.target.value)}
                  />
                </label>
              </div>

              <label>
                Име на продукт
                <input
                  value={draft.productName}
                  onChange={(event) => updateDraft(draft.draftId, "productName", event.target.value)}
                />
              </label>

              <div className="form-row three-columns">
                <label>
                  Цена
                  <input
                    value={draft.price}
                    onChange={(event) => updateDraft(draft.draftId, "price", event.target.value)}
                    inputMode="decimal"
                  />
                </label>
                <label>
                  Стара цена
                  <input
                    value={draft.oldPrice}
                    onChange={(event) => updateDraft(draft.draftId, "oldPrice", event.target.value)}
                    inputMode="decimal"
                  />
                </label>
                <label>
                  Разфасовка
                  <input
                    value={draft.packageSize}
                    onChange={(event) => updateDraft(draft.draftId, "packageSize", event.target.value)}
                  />
                </label>
              </div>

              <div className="form-row four-columns">
                <label>
                  Цена за единица
                  <input
                    value={draft.unitPrice}
                    onChange={(event) => updateDraft(draft.draftId, "unitPrice", event.target.value)}
                    inputMode="decimal"
                  />
                </label>
                <label>
                  Единица
                  <input
                    value={draft.unitLabel}
                    onChange={(event) => updateDraft(draft.draftId, "unitLabel", event.target.value)}
                  />
                </label>
                <label>
                  Валидна от
                  <input
                    type="date"
                    value={draft.validFrom}
                    onChange={(event) => updateDraft(draft.draftId, "validFrom", event.target.value)}
                  />
                </label>
                <label>
                  Валидна до
                  <input
                    type="date"
                    value={draft.validUntil}
                    onChange={(event) => updateDraft(draft.draftId, "validUntil", event.target.value)}
                  />
                </label>
              </div>

              <label>
                Tags
                <input
                  value={draft.tags}
                  onChange={(event) => updateDraft(draft.draftId, "tags", event.target.value)}
                />
              </label>

              <p className="draft-note">{draft.note}</p>
            </article>
          ))}

          {drafts.length === 0 ? (
            <div className="empty-state">
              <h3>Още няма извлечени продукти</h3>
              <p>Качи файл и натисни “Scan brochure”.</p>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { emptyL10n, LOCALES } from "@/lib/l10n";
import type { SiteContent } from "@/lib/site-content";
import type { Currency, HotelRecord, Tour, TourType, Transfer } from "@/types";
import { CoverImage } from "@/components/ui/CoverImage";
import { CopyEditor, fieldClass, GalleryField, L10nFields } from "./fields";
import { admin, localeLabel } from "./labels";

const NAV = [
  ["texts", admin.nav.texts],
  ["contact", admin.nav.contact],
  ["rates", admin.nav.rates],
  ["tours", admin.nav.tours],
  ["hotels", admin.nav.hotels],
  ["transfers", admin.nav.transfers],
  ["hero", admin.nav.hero],
  ["seo", admin.nav.seo],
] as const;

type Section = (typeof NAV)[number][0];

const INCLUDED = ["transport", "lunch", "guide", "hotel", "transfer"] as const;

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function AdminDashboard() {
  const { content, setContent } = useApp();
  const [draft, setDraft] = useState<SiteContent>(content);
  const [section, setSection] = useState<Section>("texts");
  const [locale, setLocale] = useState<(typeof LOCALES)[number]>("en");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [tourId, setTourId] = useState<string | null>(null);
  const [hotelId, setHotelId] = useState<string | null>(null);
  const [transferId, setTransferId] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setStatus("");
    const response = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setSaving(false);
    if (!response.ok) {
      const failed = (await response.json().catch(() => null)) as { error?: string } | null;
      setStatus(failed?.error || admin.saveFailed);
      return;
    }
    const saved = (await response.json()) as SiteContent;
    setDraft(saved);
    setContent(saved);
    setStatus(admin.saved);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  const tour = draft.tours.find((item) => item.id === tourId) ?? null;
  const hotel = draft.hotels.find((item) => item.id === hotelId) ?? null;
  const transfer = draft.transfers.find((item) => item.id === transferId) ?? null;

  function patchTour(id: string, patch: Partial<Tour>) {
    setDraft((current) => ({
      ...current,
      tours: current.tours.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function patchHotel(id: string, patch: Partial<HotelRecord>) {
    setDraft((current) => ({
      ...current,
      hotels: current.hotels.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function patchTransfer(id: string, patch: Partial<Transfer>) {
    setDraft((current) => ({
      ...current,
      transfers: current.transfers.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  return (
    <div className="min-h-screen bg-ink-950 text-gold-50">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-gold-500/20 bg-ink-950/95 px-4 py-4 backdrop-blur md:px-8">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-gold-400">{admin.brand}</p>
          <h1 className="font-display text-2xl">{admin.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/" className="rounded-full border border-gold-500/30 px-4 py-2 text-xs uppercase tracking-[0.14em] text-gold-200">
            {admin.viewSite}
          </a>
          <button type="button" onClick={logout} className="rounded-full border border-gold-500/30 px-4 py-2 text-xs uppercase tracking-[0.14em] text-gold-200">
            {admin.logout}
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-full bg-gold-sheen px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-950 disabled:opacity-50"
          >
            {saving ? admin.saving : admin.save}
          </button>
        </div>
      </header>
      {status ? <p className="px-4 pt-4 text-sm text-gold-300 md:px-8">{status}</p> : null}

      <div className="grid gap-6 px-4 py-6 md:grid-cols-[18rem_1fr] md:px-8">
        <nav className="sticky top-[4.75rem] z-10 flex gap-2 self-start overflow-auto bg-ink-950 py-1 md:top-28 md:flex-col">
          {NAV.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`rounded-full px-4 py-2 text-left text-xs uppercase tracking-[0.14em] ${
                section === id ? "bg-gold-sheen text-ink-950" : "border border-gold-500/20 text-gold-200"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <section className="min-w-0 rounded-2xl border border-gold-500/15 bg-ink-900 p-4 md:p-6">
          {section === "texts" ? (
            <>
              <div className="mb-4 flex flex-wrap gap-2">
                {LOCALES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.14em] ${
                      locale === code ? "bg-gold-sheen text-ink-950" : "border border-gold-500/25 text-gold-200"
                    }`}
                  >
                    {localeLabel[code]}
                  </button>
                ))}
              </div>
              <CopyEditor
                value={draft.dictionaries[locale] as unknown as Record<string, unknown>}
                onChange={(next) =>
                  setDraft((current) => ({
                    ...current,
                    dictionaries: {
                      ...current.dictionaries,
                      [locale]: next as SiteContent["dictionaries"][typeof locale],
                    },
                  }))
                }
              />
            </>
          ) : null}

          {section === "contact" ? (
            <div className="grid max-w-xl gap-4">
              {(
                [
                  ["phone", admin.contactFields.phone],
                  ["email", admin.contactFields.email],
                  ["whatsapp", admin.contactFields.whatsapp],
                  ["telegram", admin.contactFields.telegram],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="grid gap-1">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{label}</span>
                  <input
                    className={fieldClass}
                    value={draft.contact[key]}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        contact: { ...current.contact, [key]: event.target.value },
                      }))
                    }
                  />
                </label>
              ))}
              <p className="text-xs text-gold-100/45">
                {admin.contactHint}
              </p>
            </div>
          ) : null}

          {section === "rates" ? (
            <div className="grid max-w-md gap-4">
              <p className="text-sm text-gold-100/60">{admin.ratesHint}</p>
              {(Object.keys(draft.rates) as Currency[]).map((code) => (
                <label key={code} className="grid gap-1">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{code}</span>
                  <input
                    className={fieldClass}
                    type="number"
                    min={0}
                    step="0.01"
                    disabled={code === "USD"}
                    value={draft.rates[code]}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        rates: { ...current.rates, [code]: Number(event.target.value) },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          ) : null}

          {section === "tours" ? (
            <CatalogList
              items={draft.tours.map((item) => ({ id: item.id, title: item.title.en, image: item.gallery?.[0] || item.image, meta: `$${item.priceUsd}` }))}
              onAdd={() => {
                const id = newId("tour");
                const next: Tour = {
                  id,
                  slug: id,
                  durationDays: 1,
                  durationLabel: emptyL10n("1 օր"),
                  title: emptyL10n("Նոր տուր"),
                  description: emptyL10n(""),
                  image: "",
                  gallery: [],
                  priceUsd: 0,
                  rating: 5,
                  reviews: 0,
                  type: "private",
                  included: ["transport", "guide"],
                  highlights: [emptyL10n("")],
                };
                setDraft((current) => ({ ...current, tours: [...current.tours, next] }));
                setTourId(id);
              }}
              onEdit={setTourId}
              onDelete={(id) => {
                if (!window.confirm(admin.deleteTour)) return;
                setDraft((current) => ({ ...current, tours: current.tours.filter((item) => item.id !== id) }));
              }}
            />
          ) : null}

          {section === "hotels" ? (
            <CatalogList
              items={draft.hotels.map((item) => ({ id: item.id, title: item.name.en, image: item.images[0] || "", meta: item.priceUsd ? `$${item.priceUsd}` : item.place.en }))}
              onAdd={() => {
                const id = newId("hotel");
                setDraft((current) => ({
                  ...current,
                  hotels: [...current.hotels, { id, images: [], name: emptyL10n("Նոր հյուրանոց"), place: emptyL10n(""), note: emptyL10n(""), priceUsd: 0 }],
                }));
                setHotelId(id);
              }}
              onEdit={setHotelId}
              onDelete={(id) => {
                if (!window.confirm(admin.deleteHotel)) return;
                setDraft((current) => ({ ...current, hotels: current.hotels.filter((item) => item.id !== id) }));
              }}
            />
          ) : null}

          {section === "transfers" ? (
            <CatalogList
              items={draft.transfers.map((item) => ({ id: item.id, title: item.vehicle.en, image: item.gallery?.[0] || item.image || "", meta: `$${item.priceUsd}` }))}
              onAdd={() => {
                const id = newId("transfer");
                setDraft((current) => ({
                  ...current,
                  transfers: [
                    ...current.transfers,
                    { id, vehicle: emptyL10n("Նոր մեքենա"), seats: 3, priceUsd: 0, features: [emptyL10n("")], image: "", gallery: [] },
                  ],
                }));
                setTransferId(id);
              }}
              onEdit={setTransferId}
              onDelete={(id) => {
                if (!window.confirm(admin.deleteTransfer)) return;
                setDraft((current) => ({ ...current, transfers: current.transfers.filter((item) => item.id !== id) }));
              }}
            />
          ) : null}

          {section === "hero" ? (
            <div className="grid gap-6">
              {draft.heroSlides.map((slide, index) => (
                <div key={`${slide.image}-${index}`} className="rounded-xl border border-gold-500/15 p-4">
                  <GalleryField
                    images={slide.image ? [slide.image] : []}
                    onChange={(images) =>
                      setDraft((current) => ({
                        ...current,
                        heroSlides: current.heroSlides.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, image: images.at(-1) || "" } : item
                        ),
                      }))
                    }
                  />
                  <L10nFields
                    label={admin.caption}
                    value={slide.caption}
                    onChange={(caption) =>
                      setDraft((current) => ({
                        ...current,
                        heroSlides: current.heroSlides.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, caption } : item
                        ),
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="mt-3 text-xs uppercase tracking-[0.14em] text-gold-400"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        heroSlides: current.heroSlides.filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                  >
                    {admin.removeSlide}
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    heroSlides: [...current.heroSlides, { image: "", caption: emptyL10n("Նոր սլայդ") }],
                  }))
                }
                className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-500/30 px-4 py-2 text-xs uppercase tracking-[0.14em]"
              >
                <Plus className="h-4 w-4" /> {admin.addSlide}
              </button>
            </div>
          ) : null}

          {section === "seo" ? (
            <div className="grid max-w-2xl gap-2">
              <L10nFields
                label={admin.metaTitle}
                value={draft.seo.title}
                onChange={(title) => setDraft((current) => ({ ...current, seo: { ...current.seo, title } }))}
              />
              <L10nFields
                label={admin.metaDescription}
                value={draft.seo.description}
                onChange={(description) => setDraft((current) => ({ ...current, seo: { ...current.seo, description } }))}
              />
              <p className="pt-3 text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.ogImage}</p>
              <GalleryField
                images={draft.seo.ogImage ? [draft.seo.ogImage] : []}
                onChange={(images) =>
                  setDraft((current) => ({ ...current, seo: { ...current.seo, ogImage: images.at(-1) || "" } }))
                }
              />
              <label className="mt-3 grid gap-1">
                <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.siteUrl}</span>
                <input
                  className={fieldClass}
                  placeholder="https://armeniaelite.am"
                  value={draft.seo.siteUrl}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, seo: { ...current.seo, siteUrl: event.target.value } }))
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.gaId}</span>
                <input
                  className={fieldClass}
                  placeholder="G-XXXXXXXX"
                  value={draft.seo.gaId}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, seo: { ...current.seo, gaId: event.target.value } }))
                  }
                />
              </label>
              <label className="grid gap-1">
                <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.gtmId}</span>
                <input
                  className={fieldClass}
                  placeholder="GTM-XXXXXXX"
                  value={draft.seo.gtmId}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, seo: { ...current.seo, gtmId: event.target.value } }))
                  }
                />
              </label>
              <p className="text-xs leading-relaxed text-gold-100/50">
                {admin.seoHint}
              </p>
            </div>
          ) : null}
        </section>
      </div>

      {tour ? (
        <EditorModal title={admin.editTour} onClose={() => setTourId(null)}>
          <GalleryField images={tour.gallery ?? []} onChange={(gallery) => patchTour(tour.id, { gallery, image: gallery[0] || "" })} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <NumberField label={admin.priceUsd} value={tour.priceUsd} onChange={(priceUsd) => patchTour(tour.id, { priceUsd })} />
            <NumberField label={admin.days} value={tour.durationDays} onChange={(durationDays) => patchTour(tour.id, { durationDays })} />
            <NumberField label={admin.rating} value={tour.rating} onChange={(rating) => patchTour(tour.id, { rating })} />
            <NumberField label={admin.reviews} value={tour.reviews} onChange={(reviews) => patchTour(tour.id, { reviews })} />
          </div>
          <label className="mt-3 grid gap-1">
            <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.type}</span>
            <select className={fieldClass} value={tour.type} onChange={(event) => patchTour(tour.id, { type: event.target.value as TourType })}>
              <option value="private">{admin.tourTypes.private}</option>
              <option value="group">{admin.tourTypes.group}</option>
              <option value="vip">{admin.tourTypes.vip}</option>
            </select>
          </label>
          <L10nFields label={admin.titleField} value={tour.title} onChange={(title) => patchTour(tour.id, { title })} />
          <L10nFields label={admin.durationLabel} value={tour.durationLabel} onChange={(durationLabel) => patchTour(tour.id, { durationLabel })} />
          <L10nFields label={admin.description} value={tour.description} onChange={(description) => patchTour(tour.id, { description })} />
          <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-gold-400">{admin.included}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {INCLUDED.map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm text-gold-100">
                <input
                  type="checkbox"
                  checked={tour.included.includes(key)}
                  onChange={(event) =>
                    patchTour(tour.id, {
                      included: event.target.checked
                        ? [...tour.included, key]
                        : tour.included.filter((item) => item !== key),
                    })
                  }
                />
                {admin.includedItems[key]}
              </label>
            ))}
          </div>
          <div className="mt-4">
            {tour.highlights.map((highlight, index) => (
              <L10nFields
                key={index}
                label={admin.highlight(index + 1)}
                value={highlight}
                onChange={(next) =>
                  patchTour(tour.id, {
                    highlights: tour.highlights.map((item, itemIndex) => (itemIndex === index ? next : item)),
                  })
                }
              />
            ))}
            <button
              type="button"
              className="mt-2 text-xs uppercase tracking-[0.14em] text-gold-300"
              onClick={() => patchTour(tour.id, { highlights: [...tour.highlights, emptyL10n("")] })}
            >
              {admin.addHighlight}
            </button>
          </div>
        </EditorModal>
      ) : null}

      {hotel ? (
        <EditorModal title={admin.editHotel} onClose={() => setHotelId(null)}>
          <GalleryField images={hotel.images} onChange={(images) => patchHotel(hotel.id, { images })} />
          <L10nFields label={admin.name} value={hotel.name} onChange={(name) => patchHotel(hotel.id, { name })} />
          <L10nFields label={admin.place} value={hotel.place} onChange={(place) => patchHotel(hotel.id, { place })} />
          <L10nFields label={admin.note} value={hotel.note} onChange={(note) => patchHotel(hotel.id, { note })} />
          <NumberField label={admin.priceUsd} value={hotel.priceUsd} onChange={(priceUsd) => patchHotel(hotel.id, { priceUsd })} />
        </EditorModal>
      ) : null}

      {transfer ? (
        <EditorModal title={admin.editTransfer} onClose={() => setTransferId(null)}>
          <GalleryField
            images={transfer.gallery ?? []}
            onChange={(gallery) => patchTransfer(transfer.id, { gallery, image: gallery[0] || "" })}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <NumberField label={admin.priceUsd} value={transfer.priceUsd} onChange={(priceUsd) => patchTransfer(transfer.id, { priceUsd })} />
            <NumberField label={admin.seats} value={transfer.seats} onChange={(seats) => patchTransfer(transfer.id, { seats })} />
          </div>
          <L10nFields label={admin.vehicle} value={transfer.vehicle} onChange={(vehicle) => patchTransfer(transfer.id, { vehicle })} />
          {transfer.features.map((feature, index) => (
            <L10nFields
              key={index}
              label={admin.feature(index + 1)}
              value={feature}
              onChange={(next) =>
                patchTransfer(transfer.id, {
                  features: transfer.features.map((item, itemIndex) => (itemIndex === index ? next : item)),
                })
              }
            />
          ))}
          <button
            type="button"
            className="mt-2 text-xs uppercase tracking-[0.14em] text-gold-300"
            onClick={() => patchTransfer(transfer.id, { features: [...transfer.features, emptyL10n("")] })}
          >
            {admin.addFeature}
          </button>
        </EditorModal>
      ) : null}
    </div>
  );
}

function CatalogList({
  items,
  onAdd,
  onEdit,
  onDelete,
}: {
  items: { id: string; title: string; image: string; meta: string }[];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <article key={item.id} className="flex items-center gap-4 rounded-xl border border-gold-500/15 bg-ink-800 p-3">
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-ink-700">
            {item.image ? <CoverImage src={item.image} alt="" sizes="80px" /> : null}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg">{item.title}</h2>
            <p className="text-xs text-gold-100/50">{item.meta}</p>
          </div>
          <button type="button" onClick={() => onEdit(item.id)} className="rounded-full border border-gold-500/30 p-2 text-gold-200" aria-label={admin.editAria(item.title)}>
            <Pencil className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onDelete(item.id)} className="rounded-full border border-gold-500/30 p-2 text-gold-200" aria-label={admin.deleteAria(item.title)}>
            <Trash2 className="h-4 w-4" />
          </button>
        </article>
      ))}
      <button type="button" onClick={onAdd} className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-500/30 px-4 py-2 text-xs uppercase tracking-[0.14em]">
        <Plus className="h-4 w-4" /> {admin.add}
      </button>
    </div>
  );
}

function EditorModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink-950/70 p-4 sm:items-center">
      <div className="max-h-[90svh] w-full max-w-2xl overflow-auto rounded-2xl border border-gold-500/20 bg-ink-800 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="text-xs uppercase tracking-[0.14em] text-gold-300">
            {admin.done}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1">
      <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{label}</span>
      <input className={fieldClass} type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

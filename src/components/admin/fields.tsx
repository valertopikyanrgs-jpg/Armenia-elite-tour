"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { LOCALES } from "@/lib/l10n";
import type { L10n } from "@/types";
import { CoverImage } from "@/components/ui/CoverImage";
import { admin, labelFor, localeLabel } from "./labels";

export const fieldClass =
  "w-full rounded-lg border border-gold-500/20 bg-ink-900 px-3 py-2 text-sm text-gold-50 outline-none focus:border-gold-400";

export function TextRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="border-b border-gold-500/10 py-3">
      <div className="mb-1 text-[10px] uppercase tracking-[0.16em] text-gold-400">{label}</div>
      {editing ? (
        <textarea
          className={fieldClass}
          rows={Math.min(8, Math.max(2, value.split("\n").length + 1))}
          value={value}
          autoFocus
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => setEditing(false)}
        />
      ) : (
        <div className="flex items-start gap-3">
          <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm text-gold-100/80">{value || "—"}</p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-full border border-gold-500/30 p-2 text-gold-200 hover:border-gold-300"
            aria-label={admin.editField(label)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function L10nFields({
  label,
  value,
  onChange,
}: {
  label: string;
  value: L10n;
  onChange: (value: L10n) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-gold-500/10 py-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{label}</span>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="rounded-full border border-gold-500/30 p-2 text-gold-200"
          aria-label={admin.editAllLanguages(label)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
      <label className="grid gap-1">
        <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{localeLabel.en}</span>
        <input
          className={fieldClass}
          value={value.en}
          onChange={(event) => onChange({ ...value, en: event.target.value })}
        />
      </label>
      {open ? (
        <div className="mt-3 grid gap-2">
          {LOCALES.filter((locale) => locale !== "en").map((locale) => (
            <label key={locale} className="grid gap-1">
              <span className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{localeLabel[locale]}</span>
              <textarea
                className={fieldClass}
                rows={2}
                value={value[locale]}
                onChange={(event) => onChange({ ...value, [locale]: event.target.value })}
              />
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function GalleryField({
  images,
  onChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const json = (await response.json()) as { url?: string; error?: string };
    setBusy(false);
    if (!response.ok || !json.url) {
      setError(json.error || admin.uploadFailed);
      return;
    }
    onChange([...images, json.url]);
  }

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((src, index) => (
          <div key={`${src}-${index}`} className="group relative h-28 overflow-hidden rounded-xl border border-gold-500/15">
            <CoverImage src={src} alt="" sizes="240px" />
            <button
              type="button"
              onClick={() => onChange(images.filter((_, imageIndex) => imageIndex !== index))}
              className="absolute right-2 top-2 rounded-full bg-ink-950/80 p-1.5 text-gold-100"
              aria-label={admin.removePhoto}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <label className="inline-flex w-fit cursor-pointer rounded-full border border-gold-500/30 px-4 py-2 text-xs uppercase tracking-[0.14em] text-gold-200">
        {busy ? admin.uploading : admin.uploadPhoto}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
            event.target.value = "";
          }}
        />
      </label>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
    </div>
  );
}

function CopyNode({
  value,
  onChange,
  field,
  parentKey,
}: {
  value: unknown;
  onChange: (value: unknown) => void;
  field: string;
  parentKey?: string;
}) {
  if (typeof value === "string") {
    return <TextRow label={labelFor(field)} value={value} onChange={onChange} />;
  }
  if (Array.isArray(value)) {
    return (
      <div className="my-2 rounded-xl border border-gold-500/10 p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-gold-400">{labelFor(field)}</p>
        {value.map((item, index) => (
          <CopyNode
            key={`${field}-${index}`}
            field={admin.item(index + 1)}
            value={item}
            onChange={(next) => {
              const copy = [...value];
              copy[index] = next;
              onChange(copy);
            }}
          />
        ))}
      </div>
    );
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([key]) => !(parentKey === "hotels" && key === "items")
    );
    return (
      <div className={field ? "pl-1" : undefined}>
        {parentKey === "hotels" ? (
          <p className="py-2 text-xs text-gold-100/45">{admin.hotelsNote}</p>
        ) : null}
        {entries.map(([key, child]) => (
          <CopyNode
            key={key}
            field={key}
            parentKey={key}
            value={child}
            onChange={(next) => onChange({ ...(value as object), [key]: next })}
          />
        ))}
      </div>
    );
  }
  return null;
}

export function CopyEditor({
  value,
  onChange,
}: {
  value: Record<string, unknown>;
  onChange: (value: Record<string, unknown>) => void;
}) {
  return (
    <div>
      {Object.entries(value).map(([key, child]) => (
        <details key={key} className="border-b border-gold-500/15">
          <summary className="cursor-pointer py-4 text-sm uppercase tracking-[0.18em] text-gold-100">
            {labelFor(key)}
          </summary>
          <div className="pb-4">
            <CopyNode
              field={key}
              parentKey={key}
              value={child}
              onChange={(next) => onChange({ ...value, [key]: next })}
            />
          </div>
        </details>
      ))}
    </div>
  );
}

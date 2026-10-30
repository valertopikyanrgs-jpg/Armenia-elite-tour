"use client";

import { useApp } from "@/context/AppProviders";

const DATE_PATTERN = String.raw`(\d{2}[./-]\d{2}[./-]\d{4}|\d{4}[./-]\d{2}[./-]\d{2})`;

export function DateField({
  required,
  className,
  label,
}: {
  required?: boolean;
  className?: string;
  label?: string;
}) {
  const { t } = useApp();

  return (
    <input
      required={required}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={t.dateHint}
      title={t.dateHint}
      aria-label={label ?? t.dateHint}
      pattern={DATE_PATTERN}
      className={className}
    />
  );
}

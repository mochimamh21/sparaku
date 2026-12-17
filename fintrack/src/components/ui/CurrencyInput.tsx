"use client";

import { useState } from "react";

// Input nominal rupiah: tampil dengan pemisah ribuan (id-ID), tapi mengirim
// angka mentah lewat input tersembunyi agar FormData tetap numerik.
export function CurrencyInput({
  id,
  name,
  defaultValue,
  required,
  className,
  placeholder = "0",
}: {
  id?: string;
  name: string;
  defaultValue?: number | string | null;
  required?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const init =
    defaultValue == null || defaultValue === "" ? "" : String(defaultValue).replace(/\D/g, "");
  const [digits, setDigits] = useState(init);
  const display = digits ? Number(digits).toLocaleString("id-ID") : "";

  return (
    <>
      <input type="hidden" name={name} value={digits} />
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        required={required}
        value={display}
        onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
        placeholder={placeholder}
        className={className}
      />
    </>
  );
}

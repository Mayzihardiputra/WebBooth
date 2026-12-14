import { useEffect, useState } from 'react';

/**
 * useState yang diingat di localStorage (hanya preferensi seperti layout & durasi, BUKAN foto).
 * `isValid` menyaring nilai lama/rusak supaya perubahan config tidak membuat aplikasi error.
 */
export function usePersistentState<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  const storageKey = `webbooth:${key}`;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) return parsed;
      }
    } catch {
      /* localStorage bisa diblokir (mis. mode privat lama): pakai nilai awal. */
    }
    return initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      /* abaikan */
    }
  }, [storageKey, value]);

  return [value, setValue] as const;
}

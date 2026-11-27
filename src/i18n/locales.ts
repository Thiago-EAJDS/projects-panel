export const locales = ['pt', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'pt';

/** BCP 47 tags for `<html lang>`, hreflang and og:locale. */
export const localeMeta = {
  pt: { lang: 'pt-BR', hreflang: 'pt-BR', og: 'pt_BR' },
  en: { lang: 'en', hreflang: 'en', og: 'en_US' },
} as const satisfies Record<Locale, { lang: string; hreflang: string; og: string }>;

// Locales written right to left. A locale is listed here before it is added to
// `languages`, so the layout is ready the day the language is turned on.
const rtlLocales = new Set(["ar"]);

export type LocaleDirection = "ltr" | "rtl";

export const getLocaleDirection = (locale: string): LocaleDirection =>
  rtlLocales.has(locale.split("-")[0] ?? locale) ? "rtl" : "ltr";

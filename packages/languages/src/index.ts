import { languages } from "./languages";

export { getLocaleDirection, type LocaleDirection } from "./direction";

export type SupportedLocale = keyof typeof languages;

export const supportedLngs = Object.keys(languages);

export const defaultLocale = "en";

export default languages;

export { languages };

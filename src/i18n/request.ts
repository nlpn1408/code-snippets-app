import {getRequestConfig} from "next-intl/server";

import { locales } from "./locales";

const supportedLocales = new Set(locales);

type AppLocale = (typeof locales)[number];

export default getRequestConfig(async ({ locale }) => {
  const safeLocale = supportedLocales.has(locale as AppLocale)
    ? (locale as AppLocale)
    : "en";

  return {
    locale: safeLocale,
    messages: (await import(`./messages/${safeLocale}.json`)).default,
  };
});

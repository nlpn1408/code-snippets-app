import createMiddleware from "next-intl/middleware";

const locales = ["en", "vi"] as const;

export default createMiddleware({
  locales,
  defaultLocale: "en",
});

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};

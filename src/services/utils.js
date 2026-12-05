// drive_method és gearbox IntegerField → tartalék (magyar) jelentés
export const HAJTAS = { 0: "Elsőkerék-hajtás", 1: "Hátsókerék-hajtás", 2: "Összkerék-hajtás" };
export const VALTO = { 0: "Manuális", 1: "Automata" };

const getLocale = (lang) => (lang === "en" ? "en-US" : "hu-HU");

export const ft = (n, lang = "hu") => new Intl.NumberFormat(getLocale(lang)).format(n);
export const year = (d) => (d ? new Date(d).getFullYear() : null);
export const datum = (d, lang = "hu") =>
  d ? new Date(d).toLocaleDateString(getLocale(lang)) : "–";
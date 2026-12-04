/** Exact official base palettes verified against Roamstead Brand Guidelines pp. 11–15.
 * Supporting semantic tones remain implementation-derived and are documented separately. */
export const officialPalettes = {
  primary: { wasatchRange: "#4A6E57", jordanelleBlue: "#3D5A6B", midwayBirch: "#AB8062", neutral12: "#291D16", neutral1: "#FFFCFB" },
  winter: { parkCityNavy: "#3D5A75", blueBirdSky: "#6BA8D4", lodgeTimber: "#9D7F6B" },
  spring: { provoRiver: "#5B9AA8", springSky: "#9DDBFA", firstLeaf: "#6D9E5F" },
  summer: { alpineMeadow: "#7A9350", summitBlue: "#4A8FC4", goldenHour: "#E5A74D" },
  fall: { senatorRed: "#A83E3E", harvestSky: "#D4915F", aspenGold: "#D4A84F" },
} as const;

/** Accessible supporting tones derived from the official winter colors.
 * Sky/timber are accents, not white-text small-label backgrounds. */
export const winterSemanticTokens = {
  "color-bg-canvas": "#FFFCFB", "color-bg-subtle": "#F4F8FB", "color-bg-surface": "#EAF2F8",
  "color-bg-surface-hover": "#DDEBF5", "color-bg-second-surface": "#3D5A75",
  "color-border-subtle": "#D7E2EB", "color-border-default": "#B9CBD9", "color-border-strong": "#8AA4BA",
  "color-text-primary": "#253A4C", "color-text-secondary": "#4D6172", "color-text-muted": "#536C80",
  "color-text-disabled": "#748799", "color-text-dark-primary": "#FFFCFB", "color-text-dark-secondary": "#EAF2F8",
  "color-text-dark-muted": "#D7E2EB", "color-text-dark-disabled": "#B9CBD9",
  "color-brand-subtle": "#EAF2F8", "color-brand-default": "#3D5A75", "color-brand-hover": "#30495F",
  "color-brand-active": "#30495F", "color-brand-text": "#3D5A75",
  "color-button-primary-bg": "#3D5A75", "color-button-primary-text": "#FFFCFB", "color-button-primary-hover": "#30495F",
  "color-button-primary-active": "#253A4C", "color-button-secondary-bg": "#EAF2F8", "color-button-secondary-text": "#253A4C",
  "color-button-secondary-hover": "#DDEBF5", "season-nav-bg": "#3D5A75", "season-nav-text": "#FFFCFB",
  "season-nav-border": "#6BA8D4", "season-selected-bg": "#FFFCFB", "season-selected-text": "#3D5A75",
  "season-sky": "#6BA8D4", "season-timber": "#9D7F6B",
} as const;

// These roles preserve exact existing non-winter values while replacing public hardcoded styling.
export const publicColorRoles = {
  "action": {
    "base": "#4A6E57",
    "winter": "#3D5A75"
  },
  "heading": {
    "base": "#1F3125",
    "winter": "#3D5A75"
  },
  "action-hover": {
    "base": "#3C6049",
    "winter": "#30495F"
  },
  "body": {
    "base": "#5F534B",
    "winter": "#4D6172"
  },
  "secondary": {
    "base": "#6D6057",
    "winter": "#4D6172"
  },
  "caption": {
    "base": "#786D65",
    "winter": "#536C80"
  },
  "control-border": {
    "base": "#D8CCC4",
    "winter": "#8AA4BA"
  },
  "surface": {
    "base": "#F4EFEC",
    "winter": "#EAF2F8"
  },
  "divider": {
    "base": "#E7DFDB",
    "winter": "#D7E2EB"
  },
  "control-hover-border": {
    "base": "#9CAD9E",
    "winter": "#6BA8D4"
  },
  "selection-tint": {
    "base": "#E5EDE7",
    "winter": "#DDEBF5"
  },
  "action-ink": {
    "base": "#253329",
    "winter": "#253A4C"
  },
  "soft-border": {
    "base": "#B6C5B9",
    "winter": "#B9CBD9"
  },
  "default-border": {
    "base": "#E1D7D1",
    "winter": "#B9CBD9"
  },
  "interactive-border": {
    "base": "#8FA393",
    "winter": "#6BA8D4"
  },
  "input-border": {
    "base": "#CFC4BC",
    "winter": "#8AA4BA"
  },
  "body-warm": {
    "base": "#62584F",
    "winter": "#4D6172"
  },
  "accent-border": {
    "base": "#9BB1A1",
    "winter": "#6BA8D4"
  },
  "emphasis": {
    "base": "#365A43",
    "winter": "#3D5A75"
  },
  "quiet-border": {
    "base": "#DDD4CD",
    "winter": "#D7E2EB"
  },
  "primary-ink": {
    "base": "#291D16",
    "winter": "#253A4C"
  },
  "muted-border": {
    "base": "#AFA69C",
    "winter": "#8AA4BA"
  },
  "brand-tint": {
    "base": "#E8F5EC",
    "winter": "#EAF2F8"
  },
  "disabled-border": {
    "base": "#B5ADA7",
    "winter": "#B9CBD9"
  },
  "card-border": {
    "base": "#D9CDC6",
    "winter": "#B9CBD9"
  },
  "card-action-ink": {
    "base": "#2B302A",
    "winter": "#253A4C"
  },
  "link-hover": {
    "base": "#416D50",
    "winter": "#30495F"
  },
  "deep-ink": {
    "base": "#1B3023",
    "winter": "#253A4C"
  },
  "body-deep": {
    "base": "#514B43",
    "winter": "#4D6172"
  },
  "link": {
    "base": "#3D604B",
    "winter": "#3D5A75"
  },
  "icon-muted": {
    "base": "#A9B9A9",
    "winter": "#6BA8D4"
  },
  "body-strong": {
    "base": "#4E433C",
    "winter": "#253A4C"
  },
  "highlight-surface": {
    "base": "#E6F0E5",
    "winter": "#EAF2F8"
  },
  "highlight-border": {
    "base": "#C8DCC7",
    "winter": "#B9CBD9"
  }
} as const;

const rgb = (hex: string) => hex.slice(1).match(/../g)!.map(part => parseInt(part, 16)).join(" ");
const roleDeclarations = (mode: "base" | "winter") => Object.entries(publicColorRoles).map(([name, colors]) => `--tone-${name}:${rgb(colors[mode])};`).join("");
const winterDeclarations = Object.entries(winterSemanticTokens).map(([name, value]) => `--${name}:${value};`).join("");
/** Preserve the approved translucent hero treatment; winter uses navy and its deep supporting tone. */
export const propertyHeroPanels = {
  base: "linear-gradient(180deg,rgba(18,35,26,0.91) 0%,rgba(21,37,28,0.83) 46%,rgba(21,37,28,0.73) 100%)",
  winter: "linear-gradient(180deg,rgba(37,58,76,0.91) 0%,rgba(61,90,117,0.83) 46%,rgba(61,90,117,0.73) 100%)",
} as const;
export const seasonalBrandStyles = `:root{${roleDeclarations("base")}--property-hero-panel-base:${propertyHeroPanels.base};--property-hero-panel:${propertyHeroPanels.base};}html[data-season="winter"]{${winterDeclarations}${roleDeclarations("winter")}--property-hero-panel:${propertyHeroPanels.winter};--rs-ink:#3D5A75;--rs-ink-gradient:radial-gradient(120% 140% at 12% 0%,#4E6D89 0%,#3D5A75 42%,#30495F 100%);--rs-green-gradient:radial-gradient(120% 140% at 12% 0%,#4E6D89 0%,#3D5A75 50%,#30495F 100%);}`;

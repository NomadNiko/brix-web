export type GlasswareOption = {
  id: string;
  label: string;
  image: string;
};

export const GLASSWARE_OPTIONS: GlasswareOption[] = [
  {
    id: "old-fashioned-glass",
    label: "Old Fashioned Glass",
    image: "/glass/oldFashionedGlass.jpg",
  },
  { id: "rocks-glass", label: "Rocks Glass", image: "/glass/whiskeyGlass.jpg" },
  {
    id: "highball-glass",
    label: "Highball Glass",
    image: "/glass/highballGlass.jpg",
  },
  {
    id: "collins-glass",
    label: "Collins Glass",
    image: "/glass/collinsGlass.jpg",
  },
  { id: "coupe-glass", label: "Coupe Glass", image: "/glass/coupGlass.jpg" },
  {
    id: "martini-glass",
    label: "Martini Glass",
    image: "/glass/martiniGlass.jpg",
  },
  {
    id: "cocktail-glass",
    label: "Cocktail Glass",
    image: "/glass/cocktailGlass.jpg",
  },
  {
    id: "nick-and-nora-glass",
    label: "Nick & Nora Glass",
    image: "/glass/nickAndNoraGlass.jpg",
  },
  {
    id: "champagne-flute",
    label: "Champagne Flute",
    image: "/glass/champagneFlute.jpg",
  },
  { id: "wine-glass", label: "Wine Glass", image: "/glass/wineGlass.jpg" },
  {
    id: "white-wine-glass",
    label: "White Wine Glass",
    image: "/glass/whiteWineGlass.jpg",
  },
  {
    id: "margarita-glass",
    label: "Margarita Glass",
    image: "/glass/margaritaGlass.jpg",
  },
  {
    id: "margarita-coupette-glass",
    label: "Margarita Coupette Glass",
    image: "/glass/MargaritaCoupetteGlass.jpg",
  },
  {
    id: "hurricane-glass",
    label: "Hurricane Glass",
    image: "/glass/hurricanGlass.jpg",
  },
  {
    id: "balloon-glass",
    label: "Balloon Glass",
    image: "/glass/balloonGlass.jpg",
  },
  {
    id: "brandy-snifter",
    label: "Brandy Snifter",
    image: "/glass/brandySnifter.jpg",
  },
  {
    id: "cordial-glass",
    label: "Cordial Glass",
    image: "/glass/cordialGlass.jpg",
  },
  { id: "shot-glass", label: "Shot Glass", image: "/glass/shotGlass.jpg" },
  {
    id: "pousse-cafe-glass",
    label: "Pousse-Café Glass",
    image: "/glass/pousseCafeGlass.jpg",
  },
  {
    id: "parfait-glass",
    label: "Parfait Glass",
    image: "/glass/parfaitGlass.jpg",
  },
  {
    id: "whiskey-sour-glass",
    label: "Whiskey Sour Glass",
    image: "/glass/whiskeySourGlass.jpg",
  },
  { id: "pint-glass", label: "Pint Glass", image: "/glass/pintGlass.jpg" },
  { id: "beer-glass", label: "Beer Glass", image: "/glass/beerGlass.jpg" },
  {
    id: "beer-pilsner",
    label: "Beer Pilsner",
    image: "/glass/beerPilsner.jpg",
  },
  { id: "beer-mug", label: "Beer Mug", image: "/glass/beerMug.jpg" },
  { id: "copper-mug", label: "Copper Mug", image: "/glass/copperMug.jpg" },
  { id: "coffee-mug", label: "Coffee Mug", image: "/glass/coffeeMug.jpg" },
  {
    id: "irish-coffee-cup",
    label: "Irish Coffee Cup",
    image: "/glass/irishCoffeeCup.jpg",
  },
  { id: "julep-tin", label: "Julep Tin", image: "/glass/julepTin.jpg" },
  { id: "mason-jar", label: "Mason Jar", image: "/glass/masonJar.jpg" },
  { id: "jar", label: "Jar", image: "/glass/jar.jpg" },
  { id: "pitcher", label: "Pitcher", image: "/glass/pitcher.jpg" },
  { id: "punch-bowl", label: "Punch Bowl", image: "/glass/punchBowl.jpg" },
];

/**
 * Find a glassware option by its label (case-insensitive) or id.
 * Falls back to undefined if not found (for custom/legacy values).
 */
const glasswareLookup = new Map<string, GlasswareOption>();
for (const option of GLASSWARE_OPTIONS) {
  glasswareLookup.set(option.id, option);
  glasswareLookup.set(option.label.toLowerCase(), option);
}

export function findGlasswareOption(
  value: string
): GlasswareOption | undefined {
  return glasswareLookup.get(value.toLowerCase());
}

/**
 * Get the image path for a glassware value.
 * Returns null if no matching image found.
 */
export function getGlasswareImage(value: string): string | null {
  const option = findGlasswareOption(value);
  return option?.image ?? null;
}

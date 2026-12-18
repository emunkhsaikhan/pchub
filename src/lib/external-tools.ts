/*
 * Tools on other sites that the shop links out to. They open in a new tab;
 * nothing of theirs is copied or embedded here.
 */

/**
 * HowManyFPS estimates a game's FPS for a chosen processor and video card.
 * Opens on its Counter-Strike 2 page, the same link x86.mn uses; the visitor
 * picks the parts there (the site documents no way to preselect them).
 */
export const FPS_CALCULATOR_URL = "https://howmanyfps.com/games/counter-strike-2";

/**
 * EloShapes lays mouse shapes over each other. One name opens that mouse,
 * several open them side by side. Names are EloShapes' own (see
 * `Product.eloshapes`); its links join them with "-vs.-".
 */
export function eloshapesUrl(names: string[]): string {
  return `https://www.eloshapes.com/mouse/compare?p=${names.map(encodeURIComponent).join("-vs.-")}`;
}

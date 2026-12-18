export const THEME_STORAGE_KEY = "pchub-theme";

/**
 * Runs in <head> before first paint, so a saved dark preference never flashes
 * light. The page is always server-rendered with the light default.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

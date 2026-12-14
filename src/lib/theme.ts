import { themeConfig, type ResolvedTheme, type ThemeMode } from "@/config/theme";

/**
 * Script inline exécuté dans <head> AVANT le premier rendu :
 * applique le thème (choix mémorisé, sinon heure locale) → aucun flash.
 */
export const themeInitScript = `(function(){try{var k=${JSON.stringify(
  themeConfig.storageKey,
)},d=document.documentElement,m=null;try{m=localStorage.getItem(k)}catch(e){}var h=new Date().getHours();var a=(h>=${themeConfig.lightStartHour}&&h<${themeConfig.darkStartHour})?"light":"dark";var f=(m==="light"||m==="dark");var t=f?m:a;d.setAttribute("data-theme",t);d.setAttribute("data-theme-mode",f?m:"auto");d.style.colorScheme=t}catch(e){}})();`;

export function resolveAuto(date = new Date()): ResolvedTheme {
  const h = date.getHours();
  return h >= themeConfig.lightStartHour && h < themeConfig.darkStartHour ? "light" : "dark";
}

export function readStoredMode(): ThemeMode {
  try {
    const v = localStorage.getItem(themeConfig.storageKey);
    return v === "light" || v === "dark" ? v : "auto";
  } catch {
    return "auto";
  }
}

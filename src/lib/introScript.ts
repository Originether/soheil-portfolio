import { introConfig } from "@/config/intro";

/**
 * Script inline exécuté dans <head> AVANT le premier rendu : décide si l'intro
 * s'affiche (1re visite de la session, `?intro=1` ou ALWAYS_SHOW_INTRO) et pose
 * `data-intro="on"` sur <html> → l'overlay est visible dès le HTML, sans flash du site.
 */
export const introInitScript = `(function(){try{var d=document.documentElement,seen=null;try{seen=sessionStorage.getItem(${JSON.stringify(
  introConfig.STORAGE_KEY,
)})}catch(e){}var q=new RegExp("[?&]${introConfig.URL_PARAM}=1(&|$)").test(location.search);if(${introConfig.ALWAYS_SHOW_INTRO}||q||!seen)d.setAttribute("data-intro","on")}catch(e){}})();`;

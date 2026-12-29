export const THEME_KEY = "nocfi_theme";
export type ThemeChoice = "light" | "dark" | "system";

/**
 * Runs before first paint (inlined in <head>) so the wrong theme never flashes.
 * It also keeps "system" in step with the device and across open tabs.
 */
export const THEME_SCRIPT = `(function(){
  var d=document.documentElement, m=window.matchMedia("(prefers-color-scheme: dark)");
  function apply(){
    var c; try{c=localStorage.getItem("${THEME_KEY}")}catch(e){}
    var dark=c==="dark"||(c!=="light"&&m.matches);
    d.setAttribute("data-theme",dark?"dark":"light");
    var t=document.querySelector('meta[name="theme-color"]');
    if(t)t.setAttribute("content",dark?"#06111f":"#001F3D");
  }
  apply();
  if(m.addEventListener)m.addEventListener("change",apply);else if(m.addListener)m.addListener(apply);
  window.addEventListener("storage",apply);
  window.addEventListener("nocfi:theme",apply);
  document.addEventListener("DOMContentLoaded",apply);
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__nocfiInstallPrompt=e;window.dispatchEvent(new Event("nocfi:installable"));});
  window.addEventListener("appinstalled",function(){window.__nocfiInstallPrompt=null;window.__nocfiInstalled=true;window.dispatchEvent(new Event("nocfi:installed"));});
})();`;

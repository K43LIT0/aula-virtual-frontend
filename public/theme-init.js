// Fija data-theme antes de que el navegador pinte. Preferencia guardada: "light", "dark" o "system".
(function () {
  try {
    var pref = localStorage.getItem("aula-theme") || "system";
    var dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();

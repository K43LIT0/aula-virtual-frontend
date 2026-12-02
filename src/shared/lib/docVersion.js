// Versión de un documento: cuándo se emitió, en segundos y base 36 (unos 6 caracteres). Va dentro del QR como ?e=…
// La página de verificación la compara con la emisión vigente para avisar si el documento quedó desactualizado.
// No es un secreto ni una firma: la página siempre muestra los datos reales del registro, nunca los del enlace.
const secs = (iso) => Math.floor(Date.parse(iso) / 1000);

/** Marca de versión de una emisión, para el QR. */
export const versionTag = (issuedAt) => secs(issuedAt).toString(36);

/** Compara la marca del documento con la emisión vigente: "same", "older" (hay una versión nueva), "newer" (no cuadra) o null si no hay marca. */
export function compareVersion(tag, currentIssuedAt) {
  const t = /^[0-9a-z]{1,8}$/.test(tag || "") ? parseInt(tag, 36) : NaN, cur = secs(currentIssuedAt);
  if (Number.isNaN(t) || Number.isNaN(cur)) return null;
  return t === cur ? "same" : t < cur ? "older" : "newer";
}

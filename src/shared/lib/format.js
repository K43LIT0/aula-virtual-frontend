export const longDate = (iso) => {
  try { return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; }
};
export const shortDate = (iso) => {
  try { return new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }); } catch { return ""; }
};
/** Nota con un decimal, o un guion si aún no existe. */
export const notaText = (n) => (n == null ? "—" : Number(n).toFixed(1));

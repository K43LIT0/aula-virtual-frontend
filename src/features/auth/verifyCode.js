/** Saca el código AV-XXXXX-XXXXX de lo que escribió o pegó la persona: acepta minúsculas, espacios, guiones de menos o un enlace completo. */
export function extractCode(text = "") {
  const m = String(text).toUpperCase().replace(/\s+/g, "").match(/AV-?([A-Z2-9]{5})-?([A-Z2-9]{5})/);
  return m ? `AV-${m[1]}-${m[2]}` : null;
}

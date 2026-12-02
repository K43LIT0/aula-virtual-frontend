import qrcode from "qrcode-generator";

/** Matriz del código QR de un texto: filas de booleanos (true = módulo oscuro). Corrección de errores M (≈15 %). */
export function qrMatrix(text) {
  const qr = qrcode(0, "M");
  qr.addData(String(text));
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

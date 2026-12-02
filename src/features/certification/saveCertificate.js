import { longDate, notaText } from "../../shared/lib/format";
import { qrMatrix } from "../../shared/lib/qr";

// El documento se guarda como imagen PNG horizontal (A4 apaisado), solo con el certificado: sin menús, barra lateral ni márgenes.
// Se dibuja en un canvas con los mismos colores del documento en pantalla, así no hace falta imprimir ni abrir un diálogo.
const W = 2970, H = 2100;
const SHIELD = ["M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z", "m9 12 2 2 4-4"];
const AWARD = ["M18 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0z", "m8.5 14-1.5 8 5-3 5 3-1.5-8"];

/** Parte un texto en líneas que caben en `max` píxeles con la fuente actual del contexto. */
function lines(ctx, text, max) {
  const out = []; let line = "";
  for (const w of text.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(t).width > max) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** Texto con partes en negrita: [["texto", false], ["negrita", true], …]. Centra y ajusta a `max`. */
function richParagraph(ctx, parts, cx, y, max, lh, size, family, ink) {
  const words = parts.flatMap(([t, b]) => t.split(/(\s+)/).filter((s) => s.trim()).map((s) => ({ s, b })));
  const font = (b) => `${b ? 700 : 400} ${size}px ${family}`;
  const rows = []; let row = [], rw = 0;
  const space = (() => { ctx.font = font(false); return ctx.measureText(" ").width; })();
  for (const w of words) {
    ctx.font = font(w.b); const wd = ctx.measureText(w.s).width;
    if (row.length && rw + space + wd > max) { rows.push({ row, rw }); row = []; rw = 0; }
    row.push({ ...w, wd }); rw += (row.length > 1 ? space : 0) + wd;
  }
  rows.push({ row, rw });
  ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  rows.forEach(({ row: r, rw: w }, i) => {
    let x = cx - w / 2;
    for (const p of r) { ctx.font = font(p.b); ctx.fillText(p.s, x, y + i * lh); x += p.wd + space; }
  });
  return y + rows.length * lh;
}

function draw({ name, type, nota, min, issuedAt, code, verifyUrl, qrUrl }) {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  const paper = v("--paper") || "#FBFAF6", ink = v("--ink") || "#14202E", accent = v("--paper-accent") || "#0F766E", muted = v("--paper-muted") || "#4A5A6A", rule = v("--paper-rule") || "#B7791F";
  const sans = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif", serif = 'Georgia, "Times New Roman", serif', mono = v("--mono") || "ui-monospace, Consolas, monospace";
  const cert = type === "certificado";
  const title = cert ? "Certificado de aprobación" : "Constancia de participación";

  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);

  // Marco doble
  ctx.strokeStyle = accent; ctx.lineWidth = 14; ctx.strokeRect(90, 90, W - 180, H - 180);
  ctx.lineWidth = 5; ctx.strokeRect(124, 124, W - 248, H - 248);

  const cx = W / 2; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

  // Marca de agua: escudo muy tenue detrás del texto.
  ctx.save(); ctx.globalAlpha = .05; ctx.translate(cx - 12 * 50, 1030 - 12 * 50); ctx.scale(50, 50);
  ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.lineJoin = "round"; ctx.stroke(new Path2D(SHIELD[0])); ctx.restore();

  // Esquinas
  ctx.strokeStyle = rule; ctx.lineWidth = 8; ctx.lineCap = "butt"; ctx.lineJoin = "miter";
  for (const [x, y, dx, dy] of [[164, 164, 1, 1], [W - 164, 164, -1, 1], [164, H - 164, 1, -1], [W - 164, H - 164, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * 130, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 130); ctx.stroke();
  }

  // Marca: escudo + nombre del aula
  const brand = "Aula Virtual · Pentesting Ético";
  ctx.font = `600 54px ${sans}`; const bw = ctx.measureText(brand).width, icon = 84, gap = 24;
  const bx = cx - (bw + icon + gap) / 2;
  ctx.save(); ctx.translate(bx, 262 - icon * .78); ctx.scale(icon / 24, icon / 24);
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const d of SHIELD) ctx.stroke(new Path2D(d));
  ctx.restore();
  ctx.fillStyle = accent; ctx.textAlign = "left"; ctx.fillText(brand, bx + icon + gap, 262); ctx.textAlign = "center";

  // Título
  ctx.fillStyle = ink; ctx.font = `700 150px ${serif}`; ctx.fillText(title, cx, 560);
  // Separador con rombo
  ctx.strokeStyle = rule; ctx.fillStyle = rule; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 330, 640); ctx.lineTo(cx - 36, 640); ctx.moveTo(cx + 36, 640); ctx.lineTo(cx + 330, 640); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 626); ctx.lineTo(cx + 14, 640); ctx.lineTo(cx, 654); ctx.lineTo(cx - 14, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = muted; ctx.font = `400 58px ${sans}`; ctx.fillText(cert ? "Se otorga a" : "Se deja constancia de que", cx, 725);

  // Nombre, ajustado al ancho disponible
  let size = 190; const maxName = W - 560;
  do { ctx.font = `italic 700 ${size}px ${serif}`; size -= 6; } while (ctx.measureText(name).width > maxName && size > 80);
  ctx.fillStyle = accent; ctx.fillText(name, cx, 935);
  const nw = Math.max(ctx.measureText(name).width + 160, W * .5);
  ctx.strokeStyle = rule; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - nw / 2, 995); ctx.lineTo(cx + nw / 2, 995); ctx.stroke();

  // Texto del documento
  const n = notaText(nota);
  const parts = cert
    ? [["por haber aprobado el curso ", false], ["Pentesting Ético", true], [` (4 módulos, 20 clases) con una nota final de `, false], [n, true], [` sobre 20, siendo ${min} la nota mínima aprobatoria.`, false]]
    : [["participó en el curso ", false], ["Pentesting Ético", true], [` (4 módulos, 20 clases) y obtuvo una nota final de `, false], [n, true], [` sobre 20. No alcanzó la nota mínima aprobatoria de ${min}, por lo que recibe esta constancia de participación.`, false]];
  richParagraph(ctx, parts, cx, 1140, 1900, 84, 60, sans, ink);

  // Sello: medalla con el estado del documento
  const sc = cert ? rule : accent, sy = 1500, sr = 104;
  ctx.fillStyle = paper; ctx.beginPath(); ctx.arc(cx, sy, sr + 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = sc; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, sy, sr, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, sy, sr + 14, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(cx - 12 * 3.6, sy - 12 * 3.6 - 16); ctx.scale(3.6, 3.6); ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const d of AWARD) ctx.stroke(new Path2D(d));
  ctx.restore();
  ctx.fillStyle = sc; ctx.font = `700 22px ${sans}`; ctx.textAlign = "center"; ctx.letterSpacing = "2px";
  ctx.fillText(cert ? "APROBADO" : "PARTICIPÓ", cx + 1, sy + 58); ctx.letterSpacing = "0px";

  // Pie: fecha, código y verificación
  const col = (x, label, value, font, align, maxW = 560) => {
    ctx.textAlign = align; ctx.fillStyle = muted; ctx.font = `400 42px ${sans}`; ctx.fillText(label, x, 1690);
    ctx.fillStyle = ink; ctx.font = font;
    const rows = Array.isArray(value) ? value : lines(ctx, value, maxW); rows.forEach((r, i) => ctx.fillText(r, x, 1752 + i * 54));
  };
  // La dirección va en dos renglones (ruta y código) para que quepa sin pisar las otras columnas.
  const shown = verifyUrl.replace(/^https?:\/\//, ""), cut = shown.lastIndexOf("/") + 1;
  col(300, "Fecha de emisión", longDate(issuedAt), `700 46px ${sans}`, "left");
  col(1280, "Código de verificación", code, `700 46px ${mono}`, "center");
  col(2110, "Verifica la autenticidad en", [shown.slice(0, cut), shown.slice(cut)], `700 40px ${sans}`, "right");

  // Código QR (lleva a la página de verificación). Módulos enteros y margen de 4 módulos, como pide el estándar.
  const m = qrMatrix(qrUrl || verifyUrl), mod = Math.floor(500 / (m.length + 8)), box = mod * (m.length + 8);
  const qx = W - 300 - box + mod * 4 - 20, qy = 1444 + mod * 4;
  ctx.fillStyle = paper; ctx.fillRect(qx - mod * 4, qy - mod * 4, box, box);
  ctx.fillStyle = ink;
  m.forEach((row, y) => row.forEach((on, x) => { if (on) ctx.fillRect(qx + x * mod, qy + y * mod, mod, mod); }));
  ctx.textAlign = "center"; ctx.fillStyle = muted; ctx.font = `400 38px ${sans}`;
  ctx.fillText("Escanea para verificar", qx + (m.length * mod) / 2, qy + m.length * mod + mod * 4 + 2);
  return c;
}

/** Genera el certificado y lo descarga como imagen. Devuelve el nombre del archivo. */
export async function saveCertificate(doc) {
  const canvas = draw(doc);
  const blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("No se pudo crear la imagen"))), "image/png"));
  const slug = doc.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "alumno";
  const file = `${doc.type === "certificado" ? "certificado" : "constancia"}-pentesting-etico-${slug}.png`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return file;
}

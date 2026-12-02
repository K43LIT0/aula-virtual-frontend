// Cliente HTTP único del frontend. Todas las páginas hablan con la API a través de aquí.
export class ApiError extends Error {
  constructor(message, { status, code }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

let onUnauthorized = () => {};
/** El proveedor de sesión registra aquí qué hacer cuando una petición responde "sin sesión". */
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function api(method, url, body) {
  const opts = { method, credentials: "same-origin", headers: {} };
  if (body !== undefined) { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
  let res;
  try { res = await fetch(url, opts); }
  catch { throw new ApiError("No hay conexión con el servidor", { status: 0 }); }
  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo */ }
  if (!res.ok) {
    const err = new ApiError((data && data.error) || "Ocurrió un error", { status: res.status, code: data && data.code });
    if (res.status === 401 && err.code === "unauthenticated") onUnauthorized();
    throw err;
  }
  return data;
}

export const get = (url) => api("GET", url);
export const post = (url, body) => api("POST", url, body ?? {});
export const put = (url, body) => api("PUT", url, body);
export const patch = (url, body) => api("PATCH", url, body);
export const del = (url) => api("DELETE", url);

// App Store Connect client with Node built-ins only.
// Env: ASC_APP_ID (numeric Apple ID of the app), ASC_API_KEY_ID, ASC_API_ISSUER_ID and ASC_API_KEY_PATH (the .p8).

import { sign } from "node:crypto";
import { readFileSync } from "node:fs";

const { ASC_APP_ID, ASC_API_KEY_ID, ASC_API_ISSUER_ID, ASC_API_KEY_PATH } = process.env;
if (!ASC_APP_ID || !ASC_API_KEY_ID || !ASC_API_ISSUER_ID || !ASC_API_KEY_PATH) {
  console.error("Missing ASC_APP_ID, ASC_API_KEY_ID, ASC_API_ISSUER_ID or ASC_API_KEY_PATH");
  process.exit(1);
}
export const appId = ASC_APP_ID;

function token() {
  const parte = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const ahora = Math.floor(Date.now() / 1000);
  const datos = `${parte({ alg: "ES256", kid: ASC_API_KEY_ID, typ: "JWT" })}.${parte({
    iss: ASC_API_ISSUER_ID,
    iat: ahora,
    exp: ahora + 600,
    aud: "appstoreconnect-v1",
  })}`;
  const firma = sign("sha256", Buffer.from(datos), {
    key: readFileSync(ASC_API_KEY_PATH, "utf8"),
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  return `${datos}.${firma}`;
}

/** Every resource of a collection, following its pages. */
export async function listar(ruta) {
  const todo = [];
  let url = `https://api.appstoreconnect.apple.com/v1/${ruta}`;
  while (url) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token()}` } });
    if (!r.ok) throw new Error(`App Store Connect answered ${r.status}: ${await r.text()}`);
    const cuerpo = await r.json();
    todo.push(...cuerpo.data);
    url = cuerpo.links?.next;
  }
  return todo;
}

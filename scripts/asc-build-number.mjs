// Prints the next free iOS build number (CFBundleVersion) for the app in App Store Connect:
// the highest build number already uploaded, from any pipeline (EAS or GitHub Actions), plus one.
// Uses only Node built-ins. Env: ASC_API_KEY_ID, ASC_API_ISSUER_ID and ASC_API_KEY_PATH (the .p8).
// Env: ASC_APP_ID, the numeric Apple ID of the app.

import { sign } from "node:crypto";
import { readFileSync } from "node:fs";

const appId = process.env.ASC_APP_ID;
const keyId = process.env.ASC_API_KEY_ID;
const issuer = process.env.ASC_API_ISSUER_ID;
const keyPath = process.env.ASC_API_KEY_PATH;
if (!appId || !keyId || !issuer || !keyPath) {
  console.error("Missing ASC_APP_ID, ASC_API_KEY_ID, ASC_API_ISSUER_ID or ASC_API_KEY_PATH");
  process.exit(1);
}

const b64url = (value) => Buffer.from(value).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }))}.${b64url(
  JSON.stringify({ iss: issuer, iat: now, exp: now + 600, aud: "appstoreconnect-v1" }),
)}`;
const signature = sign("sha256", Buffer.from(unsigned), {
  key: readFileSync(keyPath, "utf8"),
  dsaEncoding: "ieee-p1363",
}).toString("base64url");
const token = `${unsigned}.${signature}`;

let url = `https://api.appstoreconnect.apple.com/v1/builds?filter[app]=${appId}&fields[builds]=version&limit=200`;
let highest = 0;
while (url) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    console.error(`App Store Connect answered ${response.status}: ${await response.text()}`);
    process.exit(1);
  }
  const body = await response.json();
  for (const build of body.data) {
    const number = Number.parseInt(build.attributes.version, 10);
    if (Number.isFinite(number) && number > highest) highest = number;
  }
  url = body.links?.next;
}

console.log(highest + 1);

/**
 * Run once to get your Google OAuth refresh token:
 *   node scripts/get-refresh-token.mjs
 *
 * You need GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET set in .env.local first.
 */

import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { google } from "googleapis";

// Load .env.local manually
const envLines = readFileSync(".env.local", "utf8").split("\n");
const env = {};
for (const line of envLines) {
  const [key, ...rest] = line.split("=");
  if (key && rest.length)
    env[key.trim()] = rest
      .join("=")
      .trim()
      .replace(/^["']|["']$/g, "");
}

const CLIENT_ID = env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = "http://localhost:4242/oauth2callback";
const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Seteaza GOOGLE_CLIENT_ID si GOOGLE_CLIENT_SECRET in .env.local",
  );
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI,
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
  prompt: "consent",
});

console.log("\n1. Deschide acest URL in browser:\n");
console.log(authUrl);
console.log("\n2. Autorizeaza aplicatia cu contul tau Google");
console.log("3. Vei fi redirectionat automat si vei primi refresh token-ul\n");

const server = createServer(async (req, res) => {
  if (!req.url?.startsWith("/oauth2callback")) return;

  const url = new URL(req.url, "http://localhost:4242");
  const code = url.searchParams.get("code");

  if (!code) {
    res.end("Eroare: nu s-a primit codul de autorizare.");
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    res.end(`
      <html><body style="font-family:sans-serif;padding:2rem">
        <h2>Refresh token obtinut!</h2>
        <p>Copiaza valoarea de mai jos in <code>.env.local</code> la <code>GOOGLE_REFRESH_TOKEN</code>:</p>
        <pre style="background:#f0f0f0;padding:1rem;word-break:break-all">${tokens.refresh_token}</pre>
        <p>Poti inchide aceasta pagina.</p>
      </body></html>
    `);
    console.log("\nREFRESH TOKEN:", tokens.refresh_token);
    console.log(
      "\nAdauga in .env.local:\nGOOGLE_REFRESH_TOKEN=" + tokens.refresh_token,
    );
    server.close();
  } catch (err) {
    res.end("Eroare la obtinerea token-ului: " + err.message);
    server.close();
  }
});

server.listen(4242, () => {
  console.log("Astept autorizarea pe http://localhost:4242 ...\n");
});

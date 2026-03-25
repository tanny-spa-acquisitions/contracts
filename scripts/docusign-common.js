const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
require("dotenv").config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function loadEnv() {
  return {
    clientId: required("DS_CLIENT_ID"),
    userId: required("DS_USER_ID"),
    privateKeyPath: required("DS_PRIVATE_KEY_PATH"),
    oauthBasePath: process.env.DS_OAUTH_BASE_PATH || "account-d.docusign.com",
    redirectUri:
      process.env.DS_REDIRECT_URI ||
      "https://developers.docusign.com/platform/auth/consent",
    accountId: process.env.DS_ACCOUNT_ID || "",
    baseUri: process.env.DS_BASE_URI || "",
    emailSubject:
      process.env.DS_EMAIL_SUBJECT || "Please sign your hot tub contract",
    emailBlurb:
      process.env.DS_EMAIL_BLURB || "Please review and sign the attached contract.",
    envelopeStatus: process.env.DS_ENVELOPE_STATUS || "sent",
    defaultPdfPath: process.env.DS_PDF_PATH || "./CONTRACT.pdf",
    buyerName: required("BUYER_NAME"),
    buyerEmail: required("BUYER_EMAIL"),
    sellerName: required("SELLER_NAME"),
    sellerEmail: required("SELLER_EMAIL"),
  };
}

function buildConsentUrl(env) {
  const params = new URLSearchParams({
    response_type: "code",
    scope: "signature impersonation",
    client_id: env.clientId,
    redirect_uri: env.redirectUri,
  });

  return `https://${env.oauthBasePath}/oauth/auth?${params.toString()}`;
}

function readPrivateKey(env) {
  return fs.readFileSync(path.resolve(env.privateKeyPath), "utf8");
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const bodyText = await response.text();
  let body;

  try {
    body = bodyText ? JSON.parse(bodyText) : {};
  } catch {
    body = { raw: bodyText };
  }

  if (!response.ok) {
    const error = new Error(
      `Request failed: ${response.status} ${response.statusText}`
    );
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return body;
}

async function getAccessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  const assertion = jwt.sign(
    {
      iss: env.clientId,
      sub: env.userId,
      aud: env.oauthBasePath,
      iat: now,
      exp: now + 3600,
      scope: "signature impersonation",
    },
    readPrivateKey(env),
    { algorithm: "RS256" }
  );

  const tokenUrl = `https://${env.oauthBasePath}/oauth/token`;
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  try {
    const result = await fetchJson(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    return result.access_token;
  } catch (error) {
    if (error.body && error.body.error === "consent_required") {
      error.message =
        `${error.message}\nUser consent is missing. Open this URL once in a browser and approve access:\n${buildConsentUrl(
          env
        )}`;
    }
    throw error;
  }
}

async function getAccountContext(env, accessToken) {
  if (env.accountId && env.baseUri) {
    return {
      accountId: env.accountId,
      baseUri: env.baseUri.replace(/\/$/, ""),
    };
  }

  const userInfo = await fetchJson(`https://${env.oauthBasePath}/oauth/userinfo`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const account =
    userInfo.accounts.find((item) => item.is_default === "true") ||
    userInfo.accounts[0];

  if (!account) {
    throw new Error("No DocuSign account found for the authenticated user.");
  }

  return {
    accountId: env.accountId || account.account_id,
    baseUri: (env.baseUri || account.base_uri).replace(/\/$/, ""),
  };
}

function loadValues(valuesPath) {
  if (!valuesPath) {
    return {};
  }

  const raw = fs.readFileSync(path.resolve(valuesPath), "utf8");
  return JSON.parse(raw);
}

function encodePdf(pdfPath) {
  return fs.readFileSync(path.resolve(pdfPath)).toString("base64");
}

function pickArg(flag, args) {
  const index = args.indexOf(flag);
  if (index === -1) {
    return "";
  }
  return args[index + 1] || "";
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const pdfPath =
    pickArg("--pdf", args) || args.find((arg) => !arg.startsWith("--")) || "";

  return {
    pdfPath,
    valuesPath: pickArg("--values", args),
    envelopeId: pickArg("--envelope", args),
    outputPath: pickArg("--out", args),
    draft: args.includes("--draft"),
  };
}

module.exports = {
  buildConsentUrl,
  encodePdf,
  fetchJson,
  getAccessToken,
  getAccountContext,
  loadEnv,
  loadValues,
  parseCliArgs,
};

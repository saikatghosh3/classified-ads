import { createHmac } from "crypto";

export const FACEBOOK_STATE_COOKIE = "fb_oauth_state";

const DEFAULT_GRAPH_VERSION = "v23.0";
const STATE_TTL_SECONDS = 10 * 60;
const REQUEST_TIMEOUT_MS = 10 * 1000;

export class FacebookAuthError extends Error {
  constructor(code, message) {
    super(message || "Facebook authentication failed.");
    this.name = "FacebookAuthError";
    this.code = code;
  }
}

function normalizeGraphVersion(value) {
  const version = String(value || "").trim();
  return /^v\d+\.\d+$/.test(version) ? version : DEFAULT_GRAPH_VERSION;
}

export function getRequestOrigin(request) {
  const configured = String(
    process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || ""
  )
    .trim()
    .replace(/\/$/, "");
  if (configured) return configured;

  const fallback = new URL(request.url);
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    fallback.protocol.replace(":", "");
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    fallback.host;

  return `${proto}://${host}`;
}

export function getFacebookConfig(origin) {
  const appId = String(process.env.FACEBOOK_APP_ID || "").trim();
  const appSecret = String(process.env.FACEBOOK_APP_SECRET || "").trim();

  if (!appId || !appSecret) return null;

  const configuredRedirect = String(process.env.FACEBOOK_REDIRECT_URI || "").trim();
  const baseOrigin = String(origin || "").trim().replace(/\/$/, "");
  const redirectUri =
    configuredRedirect ||
    (baseOrigin ? `${baseOrigin}/api/auth/facebook/callback` : "");

  if (!redirectUri) return null;

  return {
    appId,
    appSecret,
    version: normalizeGraphVersion(process.env.FACEBOOK_GRAPH_VERSION),
    redirectUri,
    stateTtlSeconds: STATE_TTL_SECONDS
  };
}

export function buildFacebookAuthUrl(config, state) {
  const url = new URL(
    `https://www.facebook.com/${config.version}/dialog/oauth`
  );
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "email,public_profile");
  url.searchParams.set("auth_type", "rerequest");
  return url.toString();
}

async function readFacebookJson(url, options, failureCode) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch {
    throw new FacebookAuthError(
      failureCode,
      "We could not reach Facebook. Please try again."
    );
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok || data?.error) {
    throw new FacebookAuthError(
      failureCode,
      data?.error?.message || "Facebook returned an unexpected response."
    );
  }

  return data;
}

export async function exchangeFacebookCode(config, code) {
  const body = new URLSearchParams({
    client_id: config.appId,
    client_secret: config.appSecret,
    redirect_uri: config.redirectUri,
    code
  });

  const data = await readFacebookJson(
    `https://graph.facebook.com/${config.version}/oauth/access_token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    },
    "token_failed"
  );

  const accessToken = String(data?.access_token || "");
  if (!accessToken) {
    throw new FacebookAuthError(
      "token_failed",
      "Facebook did not return an access token."
    );
  }

  return accessToken;
}

export async function fetchFacebookProfile(config, accessToken) {
  const proof = createHmac("sha256", config.appSecret)
    .update(accessToken)
    .digest("hex");

  const url = new URL(`https://graph.facebook.com/${config.version}/me`);
  url.searchParams.set("fields", "id,name,email");
  url.searchParams.set("access_token", accessToken);
  url.searchParams.set("appsecret_proof", proof);

  const data = await readFacebookJson(url, { method: "GET" }, "profile_failed");

  return {
    id: String(data?.id || "").trim(),
    name: String(data?.name || "").trim(),
    email: String(data?.email || "").trim().toLowerCase()
  };
}

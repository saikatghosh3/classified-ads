import { createHmac, timingSafeEqual } from "crypto";

export const CAPTCHA_COOKIE = "post_ad_captcha";
export const CAPTCHA_TTL_SECONDS = 10 * 60;

const SAFE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function secret() {
  return process.env.ADMIN_SECRET || "insecure-dev-secret";
}

export function generateCaptchaCode(length = 5) {
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += SAFE_CHARS[Math.floor(Math.random() * SAFE_CHARS.length)];
  }
  return code;
}

export function signCaptcha(code) {
  return createHmac("sha256", secret())
    .update(`captcha:${String(code || "").toUpperCase()}`)
    .digest("hex");
}

export function verifyCaptcha(input, signed) {
  if (!input || !signed) return false;
  const expected = Buffer.from(signCaptcha(input));
  const actual = Buffer.from(String(signed));
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function renderCaptchaSvg(code) {
  const width = 150;
  const height = 46;
  const chars = String(code).split("");

  const lines = Array.from({ length: 5 }, () => {
    const x1 = Math.floor(Math.random() * width);
    const y1 = Math.floor(Math.random() * height);
    const x2 = Math.floor(Math.random() * width);
    const y2 = Math.floor(Math.random() * height);
    const color = `rgba(${Math.floor(Math.random() * 120)},${Math.floor(
      Math.random() * 120
    )},${Math.floor(Math.random() * 120)},0.55)`;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1" />`;
  }).join("");

  const dots = Array.from({ length: 40 }, () => {
    const cx = Math.floor(Math.random() * width);
    const cy = Math.floor(Math.random() * height);
    return `<circle cx="${cx}" cy="${cy}" r="1" fill="rgba(80,80,80,0.45)" />`;
  }).join("");

  const text = chars
    .map((char, index) => {
      const x = 16 + index * 26;
      const y = 31 + Math.floor(Math.random() * 7) - 3;
      const rotate = Math.floor(Math.random() * 34) - 17;
      const color = ["#1f2937", "#1d4ed8", "#b91c1c", "#047857"][index % 4];
      return `<text x="${x}" y="${y}" font-family="Verdana, Arial, sans-serif" font-size="26" font-weight="700" fill="${color}" transform="rotate(${rotate} ${x} ${y})">${char}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Verification code">
    <rect width="${width}" height="${height}" fill="#f3f4f6" />
    ${dots}
    ${lines}
    ${text}
  </svg>`;
}

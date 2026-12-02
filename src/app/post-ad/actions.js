"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml, htmlToText } from "@/lib/sanitizeHtml";
import { CAPTCHA_COOKIE, verifyCaptcha } from "@/lib/captcha";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function clean(formData, key, maxLength) {
  const value = String(formData.get(key) || "").trim();
  return maxLength ? value.slice(0, maxLength) : value;
}

async function saveUploadedImage(file) {
  if (!file || typeof file !== "object" || typeof file.arrayBuffer !== "function") {
    return { ok: true, url: "" };
  }
  if (!file.size) return { ok: true, url: "" };

  const extension = IMAGE_TYPES[file.type];
  if (!extension) {
    return { ok: false, error: "Please upload a JPG, PNG, WEBP or GIF image." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "The image is too large. Maximum size is 5 MB." };
  }

  try {
    const directory = path.join(process.cwd(), "public", "uploads");
    await mkdir(directory, { recursive: true });

    const filename = `${Date.now()}-${randomBytes(8).toString("hex")}${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(directory, filename), buffer);

    return { ok: true, url: `/uploads/${filename}` };
  } catch {
    return { ok: false, error: "Could not save the image. Please try again." };
  }
}

export async function submitAd(previousState, formData) {
  const title = clean(formData, "title", 255);
  const category = clean(formData, "category", 120);
  const sub = clean(formData, "sub", 120);
  const rawDescription = String(formData.get("description") || "").trim();
  const price = clean(formData, "price", 60);
  const phone = clean(formData, "phone", 60);
  const phonePublic = formData.get("keepPhonePrivate") ? false : true;
  const city = clean(formData, "city", 160);
  const zip = clean(formData, "zip", 20);
  const contactName = clean(formData, "contactName", 120);
  const email = clean(formData, "email", 190).toLowerCase();
  const emailConfirm = clean(formData, "emailConfirm", 190).toLowerCase();
  const captcha = clean(formData, "captcha", 12);
  const acceptedTerms = Boolean(formData.get("terms"));

  const plainDescription = htmlToText(rawDescription);

  if (!title || !category || !sub || !plainDescription) {
    return { error: "Please choose a category and subcategory, and fill in the ad title and description." };
  }
  if (contactName.length < 2) {
    return { error: "Please enter your name." };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (email !== emailConfirm) {
    return { error: "The two email addresses do not match." };
  }
  if (!acceptedTerms) {
    return { error: "Please accept the Terms of Use before posting." };
  }

  const store = await cookies();
  const signedCaptcha = store.get(CAPTCHA_COOKIE)?.value;
  if (!verifyCaptcha(captcha, signedCaptcha)) {
    return { error: "The verification code you entered is incorrect. Please try again." };
  }

  const imageResult = await saveUploadedImage(formData.get("image"));
  if (!imageResult.ok) {
    return { error: imageResult.error };
  }

  const max = await prisma.listing.aggregate({ _max: { priority: true } });
  const priority = (max._max.priority ?? 0) + 1;

  const monthsRaw = parseInt(formData.get("expire"), 10);
  const months = [1, 3, 6].includes(monthsRaw) ? monthsRaw : 6;

  const now = new Date();
  const expires = new Date(now);
  expires.setMonth(expires.getMonth() + months);

  const description = sanitizeHtml(rawDescription);
  const flat = plainDescription.replace(/\s+/g, " ").trim();
  const summary = flat.length > 150 ? `${flat.slice(0, 150)}...` : flat;

  const locationSlugs = [];
  if (city) {
    const first = city.split(",")[0].trim();
    if (first) {
      const match = await prisma.location.findFirst({ where: { name: first } });
      if (match) locationSlugs.push(match.slug);
    }
  }

  const id = `${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

  await prisma.listing.create({
    data: {
      id,
      title,
      sub,
      categorySlug: category,
      price,
      summary,
      description,
      city,
      zip,
      phone,
      phonePublic,
      contactName,
      email,
      image: imageResult.url,
      postedIn: "",
      created: formatDate(now),
      updated: formatDate(now),
      expires: formatDate(expires),
      views: "0",
      status: "PENDING",
      priority,
      orderIndex: 0,
      locationLinks: locationSlugs.length
        ? { create: locationSlugs.map((slug) => ({ locationSlug: slug })) }
        : undefined
    }
  });

  store.delete(CAPTCHA_COOKIE);
  revalidatePath("/");
  redirect("/");
}

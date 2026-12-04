"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { publishLiveUpdate } from "@/lib/live";

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function str(formData, key, fallback = "") {
  const value = formData.get(key);
  return value === null || value === undefined ? fallback : String(value).trim();
}

function num(formData, key, fallback = 0) {
  const value = parseInt(formData.get(key), 10);
  return Number.isFinite(value) ? value : fallback;
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function parseSub(value) {
  const [categorySlug, subSlug] = String(value || "").split("::");
  return { categorySlug: categorySlug || "", subSlug: subSlug || "" };
}

function returnPath(formData, fallback) {
  const to = str(formData, "returnTo");
  return to.startsWith("/admin") ? to : fallback;
}

function withFlag(path, flag) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}ok=${flag}`;
}

function withError(path, code) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}error=${encodeURIComponent(code)}`;
}

function refreshPublic(reason = "admin:change") {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/locations");
  revalidatePath("/category/[categorySlug]", "page");
  revalidatePath("/category/[categorySlug]/[subCategorySlug]", "page");
  revalidatePath("/location/[locationSlug]", "page");
  revalidatePath("/ad/[adId]", "page");
  publishLiveUpdate(reason);
}

async function knownLocationSlugs(slugs) {
  if (!slugs.length) return [];
  const rows = await prisma.location.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true }
  });
  return rows.map((row) => row.slug);
}

async function syncLocationLinks(listingId, slugs) {
  const valid = await knownLocationSlugs(Array.from(new Set(slugs)));
  await prisma.listingLocation.deleteMany({ where: { listingId } });
  if (valid.length) {
    await prisma.listingLocation.createMany({
      data: valid.map((slug) => ({ listingId, locationSlug: slug }))
    });
  }
}

// ---------------------------------------------------------------------------
// Listings
// ---------------------------------------------------------------------------
export async function createListingAction(formData) {
  await requireAdmin();
  const { categorySlug, subSlug } = parseSub(str(formData, "sub"));
  if (!categorySlug || !subSlug) redirect("/admin/listings/new?error=sub");

  const title = str(formData, "title");
  if (!title) redirect("/admin/listings/new?error=title");

  const max = await prisma.listing.aggregate({ _max: { priority: true } });
  const now = new Date();
  const expires = new Date(now);
  expires.setMonth(expires.getMonth() + 6);

  const id = str(formData, "id") || `${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

  await prisma.listing.create({
    data: {
      id,
      title,
      sub: subSlug,
      categorySlug,
      price: str(formData, "price"),
      summary: str(formData, "summary"),
      description: str(formData, "description"),
      city: str(formData, "city"),
      zip: str(formData, "zip"),
      phone: str(formData, "phone"),
      phonePublic: formData.get("phonePublic") === "1",
      contactName: str(formData, "contactName"),
      email: str(formData, "email"),
      image: str(formData, "image"),
      postedIn: str(formData, "postedIn"),
      created: str(formData, "created") || formatDate(now),
      updated: str(formData, "updated") || formatDate(now),
      expires: str(formData, "expires") || formatDate(expires),
      views: str(formData, "views") || "0",
      status: str(formData, "status") || "APPROVED",
      priority: (max._max.priority ?? 0) + 1,
      orderIndex: 0
    }
  });

  await syncLocationLinks(id, formData.getAll("locations").map(String));

  refreshPublic("admin:change");
  redirect(withFlag("/admin/listings", "created"));
}

export async function updateListingAction(formData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) redirect("/admin/listings?error=missing");

  const { categorySlug, subSlug } = parseSub(str(formData, "sub"));
  const data = {
    title: str(formData, "title"),
    sub: subSlug,
    categorySlug,
    price: str(formData, "price"),
    summary: str(formData, "summary"),
    description: str(formData, "description"),
    city: str(formData, "city"),
    zip: str(formData, "zip"),
    phone: str(formData, "phone"),
    phonePublic: formData.get("phonePublic") === "1",
    contactName: str(formData, "contactName"),
    email: str(formData, "email"),
    image: str(formData, "image"),
    postedIn: str(formData, "postedIn"),
    created: str(formData, "created"),
    updated: str(formData, "updated"),
    expires: str(formData, "expires"),
    views: str(formData, "views") || "0",
    status: str(formData, "status") || "APPROVED"
  };

  await prisma.listing.update({ where: { id }, data });
  await syncLocationLinks(id, formData.getAll("locations").map(String));

  refreshPublic("admin:change");
  redirect(withFlag("/admin/listings", "updated"));
}

export async function deleteListingAction(formData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    await prisma.listing.delete({ where: { id } }).catch(() => {});
  }
  refreshPublic("admin:change");
  redirect(returnPath(formData, "/admin/listings"));
}

export async function approveListingAction(formData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const max = await prisma.listing.aggregate({ _max: { priority: true } });
    await prisma.listing.update({
      where: { id },
      data: { status: "APPROVED", priority: (max._max.priority ?? 0) + 1 }
    });
  }
  refreshPublic("admin:change");
  redirect(returnPath(formData, "/admin/listings"));
}

export async function rejectListingAction(formData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    await prisma.listing.update({ where: { id }, data: { status: "REJECTED" } });
  }
  refreshPublic("admin:change");
  redirect(returnPath(formData, "/admin/listings"));
}

export async function setListingPriorityAction(formData) {
  await requireAdmin();
  const id = str(formData, "id");
  const priority = num(formData, "priority", 0);
  if (id) {
    await prisma.listing.update({ where: { id }, data: { priority } });
  }
  refreshPublic("admin:change");
  redirect(returnPath(formData, "/admin/listings"));
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export async function createCategoryAction(formData) {
  await requireAdmin();
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);
  if (!name || !slug) redirect("/admin/categories?error=missing");

  await prisma.category.create({
    data: {
      name,
      slug,
      icon: str(formData, "icon") || "car",
      color: str(formData, "color") || "green",
      orderIndex: num(formData, "orderIndex", 0)
    }
  });

  refreshPublic("admin:change");
  redirect(withFlag("/admin/categories", "created"));
}

export async function updateCategoryAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (!id) redirect("/admin/categories");
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);

  await prisma.category.update({
    where: { id },
    data: {
      name,
      slug,
      icon: str(formData, "icon") || "car",
      color: str(formData, "color") || "green",
      orderIndex: num(formData, "orderIndex", 0)
    }
  });

  refreshPublic("admin:change");
  redirect(withFlag("/admin/categories", "updated"));
}

export async function deleteCategoryAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (id) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (category) {
      await prisma.listing.deleteMany({ where: { categorySlug: category.slug } });
      await prisma.category.delete({ where: { id } });
    }
  }
  refreshPublic("admin:change");
  redirect(withFlag("/admin/categories", "deleted"));
}

export async function createSubcategoryAction(formData) {
  await requireAdmin();
  const categoryId = num(formData, "categoryId", 0);
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);
  if (!categoryId || !name || !slug) redirect("/admin/categories?error=missing");

  await prisma.subcategory.create({
    data: { categoryId, name, slug, orderIndex: num(formData, "orderIndex", 0) }
  });

  refreshPublic("admin:change");
  redirect(withFlag(`/admin/categories/${categoryId}`, "sub-created"));
}

export async function updateSubcategoryAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (!id) redirect("/admin/categories");
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);

  const sub = await prisma.subcategory.update({
    where: { id },
    data: { name, slug, orderIndex: num(formData, "orderIndex", 0) }
  });

  refreshPublic("admin:change");
  redirect(withFlag(`/admin/categories/${sub.categoryId}`, "sub-updated"));
}

export async function deleteSubcategoryAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  const categoryId = num(formData, "categoryId", 0);
  if (id) {
    await prisma.subcategory.delete({ where: { id } }).catch(() => {});
  }
  refreshPublic("admin:change");
  redirect(withFlag(`/admin/categories/${categoryId}`, "sub-deleted"));
}

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------
export async function createLocationAction(formData) {
  await requireAdmin();
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);
  if (!name || !slug) redirect("/admin/locations?error=missing");

  const groupName = str(formData, "groupName") || "Popular US Cities";
  const groupOrderMap = {
    "Popular US Cities": 0,
    "US States": 1,
    "Canadian Cities": 2,
    Worldwide: 3
  };

  await prisma.location.create({
    data: {
      name,
      slug,
      groupName,
      groupOrder: groupOrderMap[groupName] ?? num(formData, "groupOrder", 9),
      orderIndex: num(formData, "orderIndex", 0)
    }
  });

  refreshPublic("admin:change");
  redirect(withFlag("/admin/locations", "created"));
}

export async function updateLocationAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (!id) redirect("/admin/locations");
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);
  const groupName = str(formData, "groupName") || "Popular US Cities";
  const groupOrderMap = {
    "Popular US Cities": 0,
    "US States": 1,
    "Canadian Cities": 2,
    Worldwide: 3
  };

  await prisma.location.update({
    where: { id },
    data: {
      name,
      slug,
      groupName,
      groupOrder: groupOrderMap[groupName] ?? num(formData, "groupOrder", 9),
      orderIndex: num(formData, "orderIndex", 0)
    }
  });

  refreshPublic("admin:change");
  redirect(withFlag("/admin/locations", "updated"));
}

export async function deleteLocationAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (id) {
    await prisma.location.delete({ where: { id } }).catch(() => {});
  }
  refreshPublic("admin:change");
  redirect(withFlag("/admin/locations", "deleted"));
}

export async function createCityStateAction(formData) {
  await requireAdmin();
  const state = str(formData, "state");
  const city = str(formData, "city");
  if (!state || !city) redirect("/admin/locations?error=missing");

  await prisma.cityState.create({
    data: {
      state,
      city,
      stateOrder: num(formData, "stateOrder", 0),
      cityOrder: num(formData, "cityOrder", 0)
    }
  }).catch(() => {});

  refreshPublic("admin:change");
  redirect(withFlag("/admin/locations", "city-created"));
}

export async function deleteCityStateAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  if (id) {
    await prisma.cityState.delete({ where: { id } }).catch(() => {});
  }
  refreshPublic("admin:change");
  redirect(withFlag("/admin/locations", "city-deleted"));
}

// ---------------------------------------------------------------------------
// Registered customers
// ---------------------------------------------------------------------------
const USER_STATUSES = ["PENDING", "APPROVED", "REJECTED", "BLOCKED"];
const USER_STATUS_FLAGS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  BLOCKED: "blocked"
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function applyUserStatus(formData, forcedStatus) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  const status = forcedStatus || str(formData, "status");
  const fallback = "/admin/users";

  if (!id || !USER_STATUSES.includes(status)) {
    redirect(withError(returnPath(formData, fallback), "invalid-status"));
  }

  const updated = await prisma.user
    .update({ where: { id }, data: { status } })
    .catch(() => null);

  if (!updated) {
    redirect(withError(returnPath(formData, fallback), "missing"));
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
  redirect(
    withFlag(returnPath(formData, fallback), USER_STATUS_FLAGS[status] || "updated")
  );
}

export async function updateUserAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  const fallback = id ? `/admin/users/${id}` : "/admin/users";
  const returnTo = returnPath(formData, fallback);

  if (!id) redirect(withError(returnTo, "missing"));

  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const password = String(formData.get("password") || "");

  if (name.length < 2 || name.length > 120) {
    redirect(withError(returnTo, "invalid-name"));
  }
  if (email.length > 190 || !EMAIL_RE.test(email)) {
    redirect(withError(returnTo, "invalid-email"));
  }
  if (
    password &&
    (password.length < 8 || Buffer.byteLength(password, "utf8") > 72)
  ) {
    redirect(withError(returnTo, "invalid-password"));
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!existing) redirect(withError(returnTo, "missing"));

  const emailOwner = await prisma.user.findUnique({
    where: { email },
    select: { id: true }
  });
  if (emailOwner && emailOwner.id !== id) {
    redirect(withError(returnTo, "email-taken"));
  }

  const data = { name, email };
  if (password) data.passwordHash = await hashPassword(password);

  let failure = "";
  try {
    await prisma.user.update({ where: { id }, data });
  } catch (error) {
    failure = error?.code === "P2002" ? "email-taken" : "update-failed";
  }

  if (failure) redirect(withError(returnTo, failure));

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
  redirect(withFlag(returnTo, "updated"));
}

export async function deleteUserAction(formData) {
  await requireAdmin();
  const id = num(formData, "id", 0);
  const fallback = "/admin/users";
  const returnTo = returnPath(formData, fallback);

  if (!id) redirect(withError(returnTo, "missing"));

  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!existing) redirect(withError(returnTo, "missing"));

  let failure = false;
  try {
    await prisma.user.delete({ where: { id } });
  } catch {
    failure = true;
  }

  if (failure) redirect(withError(returnTo, "delete-failed"));

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
  redirect(withFlag(returnTo, "deleted"));
}

export async function approveUserAction(formData) {
  return applyUserStatus(formData, "APPROVED");
}

export async function rejectUserAction(formData) {
  return applyUserStatus(formData, "REJECTED");
}

export async function pendingUserAction(formData) {
  return applyUserStatus(formData, "PENDING");
}

export async function blockUserAction(formData) {
  return applyUserStatus(formData, "BLOCKED");
}

export async function updateUserStatusAction(formData) {
  return applyUserStatus(formData);
}

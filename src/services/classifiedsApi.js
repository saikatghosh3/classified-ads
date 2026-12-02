import { prisma } from "@/lib/prisma";
import siteData from "../json/classifieds.json";

const ITEMS_PER_PAGE = 10;

const fallbackCategory = {
  name: "Vehicles",
  slug: "vehicles",
  icon: "car",
  color: "green",
  subcategories: []
};

function toListingDTO(listing) {
  if (!listing) return null;
  return {
    id: listing.id,
    sub: listing.sub,
    title: listing.title,
    price: listing.price,
    summary: listing.summary,
    description: listing.description,
    city: listing.city,
    zip: listing.zip,
    phone: listing.phone,
    phonePublic: listing.phonePublic,
    image: listing.image,
    postedIn: listing.postedIn,
    created: listing.created,
    updated: listing.updated,
    expires: listing.expires,
    views: listing.views,
    locations: (listing.locationLinks ?? []).map((link) => link.locationSlug)
  };
}

function mapCategory(category) {
  return {
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    color: category.color,
    orderIndex: category.orderIndex,
    subcategories: (category.subcategories ?? []).map((sub) => ({
      name: sub.name,
      slug: sub.slug
    }))
  };
}

const listingOrder = [
  { priority: "desc" },
  { orderIndex: "asc" },
  { createdAt: "asc" }
];

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    include: {
      subcategories: { orderBy: [{ orderIndex: "asc" }, { id: "asc" }] }
    }
  });
  return categories.map(mapCategory);
}

export async function getCategory(slug) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      subcategories: { orderBy: [{ orderIndex: "asc" }, { id: "asc" }] }
    }
  });
  if (category) return mapCategory(category);

  const first = await prisma.category.findFirst({
    orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    include: {
      subcategories: { orderBy: [{ orderIndex: "asc" }, { id: "asc" }] }
    }
  });
  return first ? mapCategory(first) : fallbackCategory;
}

// ---------------------------------------------------------------------------
// Listings
// ---------------------------------------------------------------------------
export async function getListings(categorySlug = "vehicles", subCategorySlug = "", page = 1) {
  const category = await getCategory(categorySlug);
  const subcategories = Array.isArray(category.subcategories) ? category.subcategories : [];
  const subCategory =
    subcategories.find((item) => item.slug === subCategorySlug) ??
    subcategories[0] ??
    { name: category.name, slug: category.slug };

  const isAllSubcategory =
    !subCategorySlug ||
    subCategorySlug.startsWith("all-") ||
    subCategorySlug === categorySlug;

  const where = { categorySlug, status: "APPROVED" };
  if (!isAllSubcategory) where.sub = subCategorySlug;

  const totalListings = await prisma.listing.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalListings / ITEMS_PER_PAGE));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const rows = await prisma.listing.findMany({
    where,
    orderBy: listingOrder,
    skip: startIndex,
    take: ITEMS_PER_PAGE,
    include: { locationLinks: true }
  });

  return {
    category,
    subCategory,
    listings: rows.map(toListingDTO),
    currentPage,
    totalPages,
    totalListings
  };
}

export async function getAdById(adId) {
  const listing = await prisma.listing.findFirst({
    where: { id: adId, status: "APPROVED" },
    include: { locationLinks: true }
  });
  return toListingDTO(listing);
}

export async function getAllAdIds() {
  const rows = await prisma.listing.findMany({
    where: { status: "APPROVED" },
    select: { id: true }
  });
  return Array.from(new Set(rows.map((row) => String(row.id))));
}

export async function searchListings(query, categorySlug = "", subCategorySlug = "", page = 1) {
  const q = (query || "").trim();
  const cat = (categorySlug || "").trim();
  const sub = (subCategorySlug || "").trim();

  const where = { status: "APPROVED" };
  if (cat) where.categorySlug = cat;
  if (sub && sub !== `all-${cat}`) where.sub = sub;

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length) {
    where.AND = words.map((word) => ({
      OR: [
        { title: { contains: word } },
        { summary: { contains: word } },
        { description: { contains: word } },
        { city: { contains: word } },
        { sub: { contains: word } }
      ]
    }));
  }

  const totalListings = await prisma.listing.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalListings / ITEMS_PER_PAGE));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const rows = await prisma.listing.findMany({
    where,
    orderBy: listingOrder,
    skip: startIndex,
    take: ITEMS_PER_PAGE,
    include: { locationLinks: true }
  });

  return {
    query,
    categorySlug: cat,
    subCategorySlug: sub,
    listings: rows.map(toListingDTO),
    currentPage,
    totalPages,
    totalListings
  };
}

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------
export async function getLocationName(slug) {
  const location = await prisma.location.findUnique({ where: { slug } });
  return location ? location.name : slug;
}

export async function getListingsByLocation(locationSlug, page = 1) {
  const where = {
    status: "APPROVED",
    locationLinks: { some: { locationSlug } }
  };

  const totalListings = await prisma.listing.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalListings / ITEMS_PER_PAGE));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const rows = await prisma.listing.findMany({
    where,
    orderBy: listingOrder,
    skip: startIndex,
    take: ITEMS_PER_PAGE,
    include: { locationLinks: true }
  });

  return {
    locationName: await getLocationName(locationSlug),
    locationSlug,
    listings: rows.map(toListingDTO),
    currentPage,
    totalPages,
    totalListings
  };
}

export async function getNearbyLocations(locationSlug) {
  const rows = await prisma.nearbyLink.findMany({
    where: { locationSlug },
    orderBy: [{ orderIndex: "asc" }, { id: "asc" }]
  });
  return rows.map((row) => ({ name: row.name, slug: row.slug, state: row.state }));
}

// Returns the same shape as the old locations.json so the existing
// SearchBar / ChooseCity / Locations page keep working unchanged.
export async function getLocationsData() {
  const locations = await prisma.location.findMany({
    orderBy: [{ groupOrder: "asc" }, { orderIndex: "asc" }, { id: "asc" }]
  });

  const allLocations = {};
  for (const location of locations) {
    if (!allLocations[location.groupName]) allLocations[location.groupName] = [];
    allLocations[location.groupName].push({ name: location.name, slug: location.slug });
  }

  const popularGroup = allLocations["Popular US Cities"] ?? [];
  const popular = popularGroup.slice(0, 10).map((item) => item.name);

  const cityStates = await prisma.cityState.findMany({
    orderBy: [{ stateOrder: "asc" }, { cityOrder: "asc" }, { id: "asc" }]
  });
  const cityStateMap = {};
  for (const row of cityStates) {
    if (!cityStateMap[row.state]) cityStateMap[row.state] = [];
    cityStateMap[row.state].push(row.city);
  }

  return {
    popular,
    cityStateMap,
    usStates: Object.keys(cityStateMap),
    canadianCities: (allLocations["Canadian Cities"] ?? []).map((item) => item.name),
    worldwide: (allLocations["Worldwide"] ?? []).map((item) => item.name),
    allLocations
  };
}

// Help content is still served from the original JSON file.
export function getHelpSections() {
  return Array.isArray(siteData.helpSections) ? siteData.helpSections : [];
}

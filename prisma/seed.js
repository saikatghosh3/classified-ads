// Seeds the classifiedAds database from the existing JSON files.
// Run with: npm run db:seed
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const jsonDir = path.join(__dirname, "..", "src", "json");

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(jsonDir, name), "utf8"));
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function s(v) {
  if (v === null || v === undefined) return "";
  return typeof v === "string" ? v : String(v);
}

const categoryFiles = {
  vehicles: "vehicles.json",
  services: "services.json",
  "for-rent": "for-rent.json",
  "real-estate": "real-estate.json",
  community: "community.json",
  pets: "pets.json",
  jobs: "jobs.json",
  "items-for-sale": "items-for-sale.json"
};

const groupOrder = {
  "Popular US Cities": 0,
  "US States": 1,
  "Canadian Cities": 2,
  Worldwide: 3
};

async function seedCategories(site) {
  for (let ci = 0; ci < site.categories.length; ci++) {
    const cat = site.categories[ci];
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        icon: cat.icon || "car",
        color: cat.color || "green",
        orderIndex: ci
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon || "car",
        color: cat.color || "green",
        orderIndex: ci
      }
    });

    for (let si = 0; si < (cat.subcategories || []).length; si++) {
      const sub = cat.subcategories[si];
      await prisma.subcategory.upsert({
        where: { categoryId_slug: { categoryId: row.id, slug: sub.slug } },
        update: { name: sub.name, orderIndex: si },
        create: {
          name: sub.name,
          slug: sub.slug,
          orderIndex: si,
          categoryId: row.id
        }
      });
    }
  }
  console.log("Seeded categories & subcategories");
}

async function seedLocations(loc) {
  const all = loc.allLocations || {};
  for (const [groupName, items] of Object.entries(all)) {
    const gOrder = groupOrder[groupName] ?? 9;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await prisma.location.upsert({
        where: { slug: item.slug },
        update: {
          name: item.name,
          groupName,
          groupOrder: gOrder,
          orderIndex: i
        },
        create: {
          name: item.name,
          slug: item.slug,
          groupName,
          groupOrder: gOrder,
          orderIndex: i
        }
      });
    }
  }
  console.log("Seeded locations");

  const stateMap = loc.cityStateMap || {};
  const states = Object.keys(stateMap);
  for (let s = 0; s < states.length; s++) {
    const state = states[s];
    const cities = stateMap[state] || [];
    for (let c = 0; c < cities.length; c++) {
      await prisma.cityState.upsert({
        where: { state_city: { state, city: cities[c] } },
        update: { stateOrder: s, cityOrder: c },
        create: { state, city: cities[c], stateOrder: s, cityOrder: c }
      });
    }
  }
  console.log("Seeded city/state map");

  const nearby = readJson("nearby-locations.json");
  await prisma.nearbyLink.deleteMany({});
  const nearbyRows = [];
  for (const [locSlug, items] of Object.entries(nearby)) {
    items.forEach((item, i) => {
      nearbyRows.push({
        locationSlug: locSlug,
        name: item.name,
        slug: item.slug,
        state: item.state || "",
        orderIndex: i
      });
    });
  }
  for (const batch of chunk(nearbyRows, 500)) {
    await prisma.nearbyLink.createMany({ data: batch });
  }
  console.log("Seeded nearby locations");
}

async function seedListings() {
  const known = new Set(
    (await prisma.location.findMany({ select: { slug: true } })).map((l) => l.slug)
  );

  let listingRows = [];
  const linkRows = [];

  for (const [categorySlug, file] of Object.entries(categoryFiles)) {
    const data = readJson(file);
    const listings = data.listings || [];
    listings.forEach((l, index) => {
      listingRows.push({
        id: String(l.id),
        sub: s(l.sub),
        title: s(l.title),
        price: s(l.price),
        summary: s(l.summary),
        description: s(l.description),
        city: s(l.city),
        phone: s(l.phone),
        postedIn: s(l.postedIn),
        created: s(l.created),
        updated: s(l.updated),
        expires: s(l.expires),
        views: s(l.views) || "0",
        categorySlug,
        status: "APPROVED",
        priority: 0,
        orderIndex: index
      });
      (l.locations || []).forEach((slug) => {
        if (known.has(slug)) {
          linkRows.push({ listingId: String(l.id), locationSlug: slug });
        }
      });
    });
  }

  for (const batch of chunk(listingRows, 400)) {
    await prisma.listing.createMany({ data: batch, skipDuplicates: true });
  }
  console.log(`Seeded ${listingRows.length} listings`);

  for (const batch of chunk(linkRows, 800)) {
    await prisma.listingLocation.createMany({ data: batch, skipDuplicates: true });
  }
  console.log(`Seeded ${linkRows.length} listing-location links`);
}

async function main() {
  const site = readJson("classifieds.json");
  const loc = readJson("locations.json");
  await seedCategories(site);
  await seedLocations(loc);
  await seedListings();
  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

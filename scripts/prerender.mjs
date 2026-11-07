// scripts/prerender.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, "../dist");
const TEMPLATE_PATH = path.join(DIST_DIR, "index.html");

const SITE_URL = process.env.VITE_FRONTEND_URL || "https://charlsonluxuryhotels.com";
const API_BASE_URL =
  process.env.VITE_API_BASEURL || "https://charleson-group-hotel-api.onrender.com/api/v1";

const DEFAULT_IMAGE = `${SITE_URL}/image/charleson-hotel-exterior.webp`;

// 1. Static Pages
const STATIC_ROUTES = [
  {
    path: "/",
    title: "Charleson Luxury Hotel | Where Comfort Meets Elegance",
    desc: "Experience 5-star hospitality, luxury rooms, exquisite dining, wellness spa, and bespoke events at Charleson Luxury Hotel, Nigeria.",
    image: DEFAULT_IMAGE,
    priority: "1.0",
    changefreq: "daily",
  },
  {
    path: "/all-rooms",
    title: "Luxury Rooms & Suites | Charleson Luxury Hotel",
    desc: "Explore our collection of luxury rooms, executive suites, and presidential accommodation with 5-star amenities.",
    image: `${SITE_URL}/image/deluxe-rooms.jpg`,
    priority: "0.9",
    changefreq: "daily",
  },
  {
    path: "/services",
    title: "Hotel Services & Amenities | Charleson Luxury Hotel",
    desc: "Indulge in our world-class services: Eunice Restaurant, Lounge & Bar, Serenity Spa, Fitness Club, and Infinity Pool.",
    image: `${SITE_URL}/image/chillingroom1.jpg`,
    priority: "0.8",
    changefreq: "weekly",
  },
  {
    path: "/events",
    title: "Curated Events & Private Celebrations | Charleson Luxury Hotel",
    desc: "Host unforgettable weddings, executive summits, and private celebrations in our bespoke event venues.",
    image: `${SITE_URL}/image/hotel-swimming-areas.jpg`,
    priority: "0.8",
    changefreq: "weekly",
  },
  {
    path: "/about",
    title: "About Us | Charleson Luxury Hotel",
    desc: "Discover the heritage, standard of excellence, and warm hospitality that define Charleson Luxury Hotel.",
    image: DEFAULT_IMAGE,
    priority: "0.7",
    changefreq: "monthly",
  },
  {
    path: "/contact",
    title: "Contact Us & Concierge | Charleson Luxury Hotel",
    desc: "Get in touch with our front desk and reservation concierge. We are here to assist with bookings and inquiries 24/7.",
    image: DEFAULT_IMAGE,
    priority: "0.7",
    changefreq: "monthly",
  },
  {
    path: "/term-of-use",
    title: "Terms of Use & Privacy Policy | Charleson Luxury Hotel",
    desc: "Read our guest terms of service, reservation guidelines, and privacy policy.",
    image: DEFAULT_IMAGE,
    priority: "0.5",
    changefreq: "yearly",
  },
];

// 2. Hotel Services
const SERVICE_PAGES = [
  {
    slug: "lounge-and-bar",
    title: "Charleson Lounge & Bar | Premium Cocktails & Spirits",
    desc: "Unwind at Charleson Lounge & Bar with signature cocktails, fine spirits, ambient music, and plush seating.",
    image: `${SITE_URL}/image/charlesonbar.jpg`,
  },
  {
    slug: "restaurant",
    title: "Eunice Restaurant & Fine Dining | Charleson Luxury Hotel",
    desc: "Savor exquisite local Nigerian delicacies and continental fine dining crafted fresh by our master chefs.",
    image: `${SITE_URL}/image/restaurantImg.png`,
  },
  {
    slug: "fitness-center",
    title: "Modern Fitness Center & Gym | Charleson Luxury Hotel",
    desc: "Stay fit in our state-of-the-art gym with modern cardio equipment, free weights, and certified personal trainers.",
    image: `${SITE_URL}/image/gympic.jpg`,
  },
  {
    slug: "spa-and-wellness",
    title: "Serenity Spa & Wellness Sanctuary | Charleson Luxury Hotel",
    desc: "Rejuvenate mind and body with Swedish massage, organic facials, hydrotherapy, and holistic wellness rituals.",
    image: `${SITE_URL}/image/spaImg.png`,
  },
  {
    slug: "board-room",
    title: "Executive Board Room | Corporate Meetings & AV Suites",
    desc: "Host high-stakes board meetings and presentations with high-speed fiber internet, HD displays, and concierge catering.",
    image: `${SITE_URL}/image/boardroom.png`,
  },
  {
    slug: "swimming-pool",
    title: "Infinity Swimming Pool & Cabanas | Charleson Luxury Hotel",
    desc: "Relax by our crystal-clear infinity pool with private sun cabanas and poolside refreshments.",
    image: `${SITE_URL}/image/poolpic.png`,
  },
];

// 3. Editorial Events
const EVENT_PAGES = [
  {
    id: "royal-garden-wedding",
    title: "Royal Garden Wedding by the Infinity Pool | Charleson Luxury Hotel",
    desc: "A timeless garden wedding set against the infinity pool and tropical lawns of Charleson Luxury Hotel.",
    image: `${SITE_URL}/image/hotel-swimming-areas.jpg`,
  },
  {
    id: "port-harcourt-leadership-summit",
    title: "The Port Harcourt Leadership Summit | Charleson Luxury Hotel",
    desc: "A day of ideas and influence in the Charleson boardroom wing — where business meets hospitality.",
    image: `${SITE_URL}/image/boardroom.png`,
  },
  {
    id: "birthday-under-the-stars",
    title: "Birthday Under the Stars | Charleson Luxury Hotel",
    desc: "An intimate milestone celebration in the rooftop lounge, with city lights below and gold above.",
    image: `${SITE_URL}/image/imperial-room.jpg`,
  },
  {
    id: "candlelit-private-dinner",
    title: "A Candlelit Private Dinner | Eunice Restaurant",
    desc: "An eight-course tasting menu in a candlelit alcove — the most personal table in the house.",
    image: `${SITE_URL}/image/restaurantImg.png`,
  },
  {
    id: "spa-wellness-retreat",
    title: "The Midnight Spa Retreat | Charleson Luxury Hotel",
    desc: "An immersive wellness evening across the spa and fitness wing — reset, restore, renew.",
    image: `${SITE_URL}/image/spaImg.png`,
  },
];

// Fallback rooms in case API is offline during build
const FALLBACK_ROOMS = [
  {
    _id: "6a04424cd95f9af33eb156cb",
    slug: "presidential-suite",
    name: "Presidential Suite",
    description:
      "Experience elevated luxury in our spacious 3-bedroom Presidential Suite with private terrace and dedicated butler service.",
    basePrice: 400000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1778663818/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-7PDUKPTPR4.jpg",
      },
    ],
  },
  {
    _id: "6a05c3394d4a402999fada41",
    slug: "executive-suite",
    name: "Executive Suite",
    description:
      "Experience comfort and elegance in the Charleson Executive Suite, featuring a king bed, living area, and premium amenities.",
    basePrice: 200000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1788905057/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-BBRAS7NOUZ.jpg",
      },
    ],
  },
  {
    _id: "6a0669495e5f057904dc0135",
    slug: "imperial-room",
    name: "Imperial Room",
    description: "Enjoy a blend of comfort, style, and relaxation in our signature Imperial Room.",
    basePrice: 120000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1778804884/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-LDS6VQ8VTQ.jpg",
      },
    ],
  },
  {
    _id: "6a066ea35e5f057904dc0179",
    slug: "diplomatic-suite",
    name: "Diplomatic Suite",
    description:
      "The Charleson Diplomatic Suite offers a refined blend of executive workspace, luxury bedding, and city views.",
    basePrice: 150000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1778806181/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-AOMBTXFESI.jpg",
      },
    ],
  },
  {
    _id: "6a079eac89804947b40e030c",
    slug: "charleson-twin-room",
    name: "Charleson Twin Room",
    description:
      "The Charleson Twin Room combines comfort, simplicity, and premium twin beds for friends or colleagues.",
    basePrice: 70000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1778884082/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-OOLZQS4C69.jpg",
      },
    ],
  },
  {
    _id: "6a07a23089804947b40e0371",
    slug: "charleson-super-deluxe",
    name: "Charleson Super Deluxe",
    description:
      "A stylish and comfortable deluxe room designed for ultimate relaxation and business convenience.",
    basePrice: 70000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1785626086/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-NZDSAA8426.jpg",
      },
    ],
  },
  {
    _id: "6a07a4d989804947b40e03d2",
    slug: "charleson-deluxe",
    name: "Charleson Deluxe",
    description:
      "A cosy and refined deluxe room offering modern comforts, fast Wi-Fi, and plush bedding.",
    basePrice: 60000,
    images: [
      {
        url: "https://res.cloudinary.com/dafy8klmo/image/upload/v1785626626/charleson-hotel/room-types/images/692a0dd30acae1c8f92840fd/room-image-V6U3CD6T9K.jpg",
      },
    ],
  },
];

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function setMetaTag(html, attr, val, content) {
  const safeContent = escapeHtml(content);
  const regex = new RegExp(`<meta\\s+[^>]*?${attr}="${val}"[^>]*?\\/?>`, "i");
  const newTag = `<meta ${attr}="${val}" content="${safeContent}" />`;
  if (regex.test(html)) {
    return html.replace(regex, newTag);
  }
  return html.replace("</head>", `  ${newTag}\n</head>`);
}

function injectMeta(html, { title, desc, image, url }) {
  let output = html;

  // 1. Replace <title>
  output = output.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // 2. Replace or inject Canonical Link
  const canonicalRegex = /<link\s+[^>]*?rel="canonical"[^>]*?\/?>/i;
  const canonicalTag = `<link rel="canonical" href="${url}" />`;
  if (canonicalRegex.test(output)) {
    output = output.replace(canonicalRegex, canonicalTag);
  } else {
    output = output.replace("</head>", `  ${canonicalTag}\n</head>`);
  }

  // 3. Standard and Open Graph / Twitter Tags
  const finalImage = image || DEFAULT_IMAGE;
  const metaMappings = [
    { attr: "name", val: "title", content: title },
    { attr: "name", val: "description", content: desc },
    { attr: "property", val: "og:title", content: title },
    { attr: "property", val: "og:description", content: desc },
    { attr: "property", val: "og:image", content: finalImage },
    { attr: "property", val: "og:url", content: url },
    { attr: "property", val: "og:type", content: "website" },
    { attr: "property", val: "og:site_name", content: "Charleson Luxury Hotel" },
    { attr: "name", val: "twitter:card", content: "summary_large_image" },
    { attr: "name", val: "twitter:title", content: title },
    { attr: "name", val: "twitter:description", content: desc },
    { attr: "name", val: "twitter:image", content: finalImage },
    { attr: "name", val: "twitter:url", content: url },
  ];

  for (const { attr, val, content } of metaMappings) {
    output = setMetaTag(output, attr, val, content);
  }

  return output;
}

async function writeRouteFile(routePath, htmlContent) {
  const cleanPath = routePath.replace(/^\//, "");
  const targetDir = cleanPath === "" ? DIST_DIR : path.join(DIST_DIR, cleanPath);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, "index.html"), htmlContent, "utf-8");
}

async function fetchRooms() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${API_BASE_URL}/room-types/all`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.data) && data.data.length > 0) {
        return data.data;
      }
    }
  } catch (err) {
    console.warn("⚠️ API fetch timed out or failed. Using fallback room catalogue.");
  }
  return FALLBACK_ROOMS;
}

async function runPrerender() {
  console.log("🚀 Starting Charleson Hotel SEO Pre-render...");

  let templateHtml;
  try {
    templateHtml = await fs.readFile(TEMPLATE_PATH, "utf-8");
  } catch (err) {
    console.error('❌ Could not find dist/index.html. Please run "vite build" first.');
    process.exit(1);
  }

  const sitemapEntries = [];

  // 1. Static Pages
  for (const route of STATIC_ROUTES) {
    const fullUrl = `${SITE_URL}${route.path === "/" ? "" : route.path}`;
    const html = injectMeta(templateHtml, {
      title: route.title,
      desc: route.desc,
      image: route.image,
      url: fullUrl,
    });
    await writeRouteFile(route.path, html);
    sitemapEntries.push({
      url: fullUrl,
      priority: route.priority || "0.8",
      changefreq: route.changefreq || "weekly",
    });
    console.log(`  ✓ Static: ${route.path}`);
  }

  // 2. Services
  for (const service of SERVICE_PAGES) {
    const routePath = `/services/${service.slug}`;
    const fullUrl = `${SITE_URL}${routePath}`;
    const html = injectMeta(templateHtml, {
      title: service.title,
      desc: service.desc,
      image: service.image,
      url: fullUrl,
    });
    await writeRouteFile(routePath, html);
    sitemapEntries.push({
      url: fullUrl,
      priority: "0.7",
      changefreq: "weekly",
    });
    console.log(`  ✓ Service: ${routePath}`);
  }

  // 3. Events
  for (const ev of EVENT_PAGES) {
    const routePath = `/events/${ev.id}`;
    const fullUrl = `${SITE_URL}${routePath}`;
    const html = injectMeta(templateHtml, {
      title: ev.title,
      desc: ev.desc,
      image: ev.image,
      url: fullUrl,
    });
    await writeRouteFile(routePath, html);
    sitemapEntries.push({
      url: fullUrl,
      priority: "0.7",
      changefreq: "weekly",
    });
    console.log(`  ✓ Event: ${routePath}`);
  }

  // 4. Dynamic Rooms
  console.log("📦 Fetching room types for Open Graph metadata...");
  const rooms = await fetchRooms();
  for (const room of rooms) {
    const primaryPath = `/all-rooms/${room._id}`;
    const primaryUrl = `${SITE_URL}${primaryPath}`;
    const roomImage = room.images?.[0]?.url || `${SITE_URL}/image/deluxe-rooms.jpg`;
    const roomDesc =
      room.description ||
      `Book the ${room.name} at Charleson Luxury Hotel starting at ₦${Number(room.basePrice || 0).toLocaleString()} per night.`;
    const roomTitle = `${room.name} | Charleson Luxury Hotel`;

    const roomHtml = injectMeta(templateHtml, {
      title: roomTitle,
      desc: roomDesc,
      image: roomImage,
      url: primaryUrl,
    });

    // Write primary canonical route
    await writeRouteFile(primaryPath, roomHtml);
    sitemapEntries.push({
      url: primaryUrl,
      priority: "0.8",
      changefreq: "daily",
    });

    // Write slug route & legacy room-details routes so social preview cards work regardless of URL used
    if (room.slug) {
      await writeRouteFile(`/all-rooms/${room.slug}`, roomHtml);
      await writeRouteFile(`/room-details/${room.slug}`, roomHtml);
    }
    await writeRouteFile(`/room-details/${room._id}`, roomHtml);

    console.log(`  ✓ Room: ${primaryPath} (${room.name})`);
  }

  // 5. Generate dist/sitemap.xml
  const today = new Date().toISOString().split("T")[0];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (item) => `  <url>
    <loc>${item.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  await fs.writeFile(path.join(DIST_DIR, "sitemap.xml"), sitemapXml, "utf-8");
  console.log("  ✓ Generated: dist/sitemap.xml");

  console.log("✨ Build-time SEO Pre-rendering successfully completed!");
}

runPrerender();

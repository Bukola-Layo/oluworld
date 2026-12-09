import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "next-sanity";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^"|"$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}
loadEnvLocal();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-02-19";
if (!projectId || projectId === "placeholder" || !token) {
  console.error("Missing Sanity env/token");
  process.exit(1);
}
const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

function normalizeItem(item, index) {
  const key = item._key ?? `gallery-${index}-${randomUUID().slice(0, 8)}`;

  if (item._type === "galleryVideo" || item.mediaType === "video") {
    return {
      _type: "galleryVideo",
      _key: key,
      video: item.video,
      poster: item.poster,
      ...(item.caption ? { caption: item.caption } : {}),
    };
  }

  if (item._type === "image") {
    return { ...item, _key: key };
  }

  const image = item.image ?? {};
  return {
    ...image,
    _type: "image",
    _key: key,
    alt: item.imageAlt ?? image.alt ?? "",
    isDecorative: item.isDecorative ?? false,
    ...(item.caption ? { caption: item.caption } : {}),
  };
}

const docs = await client.fetch(
  `*[_type in ["project", "service"]]{_id, gallery, galleryVideos}`,
  {},
  { perspective: "raw" },
);

const mutations = [];

for (const doc of docs) {
  const items = [...(doc.gallery ?? []), ...(doc.galleryVideos ?? [])];
  if (items.length === 0) continue;

  const gallery = [];
  const galleryVideos = [];

  items.forEach((item, index) => {
    const normalized = normalizeItem(item, index);
    if (normalized._type === "galleryVideo") {
      galleryVideos.push(normalized);
    } else {
      gallery.push(normalized);
    }
  });

  const unchanged =
    JSON.stringify(doc.gallery ?? []) === JSON.stringify(gallery) &&
    JSON.stringify(doc.galleryVideos ?? []) === JSON.stringify(galleryVideos);
  if (unchanged) continue;

  mutations.push({
    patch: {
      id: doc._id,
      set: { gallery, galleryVideos },
    },
  });

  console.log(
    `${doc._id}: ${gallery.length} images, ${galleryVideos.length} videos`,
  );
}

if (mutations.length === 0) {
  console.log("Nothing to migrate.");
} else {
  await client.transaction(mutations).commit();
  console.log(`Migrated ${mutations.length} document(s).`);
}

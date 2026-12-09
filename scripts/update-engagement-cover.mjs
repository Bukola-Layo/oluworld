import fs from "node:fs";
import path from "node:path";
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
if (!projectId || projectId === "placeholder" || !token) { console.error("Missing Sanity env/token"); process.exit(1); }

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });
const imagePath = path.resolve(process.cwd(), "seed-assets", "engagement", "OAPL7234-fab2e362 (1).jpg");
if (!fs.existsSync(imagePath)) { console.error(`Image not found: ${imagePath}`); process.exit(1); }

const asset = await client.assets.upload("image", fs.createReadStream(imagePath), { filename: "engagement-cover.jpg" });
const image = { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt: "Engagement photography cover image" };

for (const id of ["category-engagement", "service-engagement", "drafts.category-engagement", "drafts.service-engagement"]) {
  const exists = await client.getDocument(id);
  if (!exists) { console.log(`skip ${id} (not found)`); continue; }
  await client.patch(id).set({ coverImage: image }).commit();
  console.log(`updated ${id}`);
}
console.log("done");

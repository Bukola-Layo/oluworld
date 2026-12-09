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
if (!projectId || projectId === "placeholder" || !token) {
  console.error("Missing Sanity env/token");
  process.exit(1);
}
const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });

function block(text, key, style = "normal") {
  return { _type: "block", _key: key, style, markDefs: [], children: [{ _type: "span", _key: `${key}-s`, text, marks: [] }] };
}

async function upload(file, alt) {
  const filePath = path.resolve(process.cwd(), "seed-assets", "about", file);
  const asset = await client.assets.upload("image", fs.createReadStream(filePath), { filename: file });
  return { _type: "image", _key: file.replace(/[^a-zA-Z0-9]/g, "").slice(-12), asset: { _type: "reference", _ref: asset._id }, alt };
}

const [img1, img2, img3, img4] = await Promise.all([
  upload("IMG_5790.JPG.jpeg", "Adesina Olumide - Oluworld Photography"),
  upload("IMG_6581.JPG.jpeg", "Oluworld Photography portrait"),
  upload("IMG_9227.JPG.jpeg", "Oluworld Photography session"),
  upload("IMG_9231.JPG.jpeg", "Oluworld Photography behind the scenes"),
]);

const doc = {
  _id: "aboutPage",
  _type: "aboutPage",
  name: "Adesina Olumide",
  introHeadline: "Hi, I am Adesina Olumide",
  portrait: { ...img1, _key: undefined },
  gallery: [img2, img3, img4],
  introBody: [
    block("Lead Photographer at Oluworld Photography", "i1"),
    block("(Adesina Olumide .A) popularly known as Oluworld Photography is a Nigerian creative photographer who hails from Awe in Oyo State. He is a young and vibrant man in his late 30s.", "i2"),
  ],
  story: [
    block("Oluworld Photography is a premium Nigerian-based event photography company. We are a team of passionate, talented and professional photographers dedicated to documenting your special day with a touch of perfection.", "s1"),
    block("We capture your best moments and help you create long-lasting memories through our art of storytelling. With Oluworld Photography, you can be sure to get the best with 101% service delivery and much more value for money. Client satisfaction is our priority.", "s2"),
    block("We are located in Ibadan at No 4 Adegoke Street, Oremeji Akala Way, Mokola, Ibadan, Oyo State. We also have a branch in Lagos at 26, Abeokuta Street, Ogba, Lagos.", "s3"),
  ],
  philosophy: [
    block("To create the best moments that can't be seen again.", "p1"),
    block("We create long-lasting memories from your events with ease.", "p2"),
  ],
  highlights: [
    { _type: "highlight", _key: "h1", title: "2021", description: "Awarded The Iconic Documentary Photographer of the Year under the Oluworld Photography brand." },
    { _type: "highlight", _key: "h2", title: "Nationwide", description: "Oluworld Photography has rendered services in not less than one-third of states across Nigeria." },
    { _type: "highlight", _key: "h3", title: "2022", description: "Nominated as Prominent Photographer of the Year by O2ace." },
    { _type: "highlight", _key: "h4", title: "2024", description: "Outstanding Event Photography Award, Ibadan Market Square." },
  ],
  finalCta: { _type: "cta", label: "Book a Session", href: "/contact", visible: true },
};

await client.createOrReplace(doc);
const draftId = `drafts.${doc._id}`;
const existingDraft = await client.getDocument(draftId);
if (existingDraft) {
  await client.createOrReplace({ ...doc, _id: draftId });
  console.log("updated draft too");
}
console.log("about page seeded");

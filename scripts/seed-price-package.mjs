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

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

const sourcePath = path.resolve(
  process.cwd(),
  "docs/Wedding_Website_NGN_USD.html",
);
const html = fs.readFileSync(sourcePath, "utf8");

function extractImages(markup) {
  const images = [];

  for (const match of markup.matchAll(/<img\b([^>]*)>/gi)) {
    const attributes = match[1] ?? "";
    const src = attributes.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    if (!src?.startsWith("data:image/")) continue;

    const mimeType = src.match(/^data:(image\/[a-z]+);base64,/i)?.[1];
    if (!mimeType) continue;

    images.push({
      buffer: Buffer.from(src.slice(src.indexOf(",") + 1), "base64"),
      mimeType,
      alt: attributes.match(/\balt=["']([^"']*)["']/i)?.[1] ?? "",
    });
  }

  return images;
}

function imageRef(asset, alt, key) {
  return {
    _type: "image",
    ...(key ? { _key: key } : {}),
    asset: { _type: "reference", _ref: asset._id },
    alt,
  };
}

function cta(label, href, key) {
  return {
    _type: "cta",
    ...(key ? { _key: key } : {}),
    label,
    href,
    visible: true,
  };
}

function whatsappUrl(message) {
  return `https://wa.me/2348120494445?text=${encodeURIComponent(message)}`;
}

const sourceImages = extractImages(html);
if (sourceImages.length < 11) {
  console.error(
    `Expected 11 embedded images in the source document, found ${sourceImages.length}`,
  );
  process.exit(1);
}

async function uploadWithRetry(image, index, attempts = 3) {
  const extension = image.mimeType === "image/png" ? "png" : "jpg";
  const filename = `price-package-${String(index + 1).padStart(2, "0")}.${extension}`;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const asset = await client.assets.upload("image", image.buffer, {
        filename,
        contentType: image.mimeType,
      });
      console.log(`Uploaded ${filename} -> ${asset._id}`);
      return asset;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.warn(
        `Retry ${attempt}/${attempts} for ${filename}: ${error instanceof Error ? error.message : String(error)}`,
      );
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }
}

const uploadedImages = [];
for (const [index, image] of sourceImages.entries()) {
  uploadedImages.push(await uploadWithRetry(image, index));
}

const [
  ,
  heroImage,
  timelessImage,
  signatureImage,
  royalImage,
  ...galleryAssets
] = uploadedImages;

const doc = {
  _id: "pricePackagePage",
  _type: "pricePackagePage",
  title: "Price Package",
  eyebrow: "The 2027 wedding collections",
  heading: "Luxury Wedding Investment Guide",
  intro:
    "The art of timeless storytelling. Refined editorial portraiture and honest documentary storytelling, celebrating emotion, heritage and connection.",
  location: "Ibadan / Lagos / Nigeria / Worldwide",
  heroImage: imageRef(heroImage, "OLUWORLD wedding portrait"),
  heroCta: cta(
    "Enquire about your wedding collections",
    whatsappUrl(
      "Hello OLUWORLD, I would like to enquire about your wedding collections for my wedding.",
    ),
  ),
  collectionsEyebrow: "Choose your experience",
  collectionsHeading: "Three ways to tell your story.",
  collectionsIntro:
    "All collections include signature editing, professional guidance and a private gallery.",
  collections: [
    {
      _type: "priceCollection",
      _key: "timeless",
      label: "Wedding photography",
      name: "The Timeless Collection",
      priceNgn: "₦1,500,000",
      priceUsd: "US$1,095",
      note: "Photography only · Excludes 7.5% VAT and out-of-station logistics",
      features: [
        "Up to 10 hours of wedding coverage",
        "2 professional photographers",
        "Bridal and groom preparation",
        "Editorial couple portraits",
        "Traditional and/or white wedding",
        "Reception and after-party within booked hours",
        "Private downloadable online gallery",
        "400+ professionally edited images",
      ],
      image: imageRef(timelessImage, "Timeless wedding portrait"),
      cta: cta(
        "Enquire about Timeless",
        whatsappUrl(
          "Hello OLUWORLD, I would like to enquire about Timeless for my wedding.",
        ),
      ),
    },
    {
      _type: "priceCollection",
      _key: "signature",
      label: "Recommended collection",
      name: "The Signature Collection",
      priceNgn: "₦2,500,000",
      priceUsd: "US$1,825",
      note: "Photography only · Excludes 7.5% VAT and out-of-station logistics",
      features: [
        "Up to 12 hours of wedding coverage",
        "3 professional photographers",
        "Complete wedding storytelling",
        "Private online gallery",
        "Pre-wedding: 2 outfits, 2 hours, up to 15 images",
        "12 × 12 luxury album with 150 selected photographs",
        "1 framed wall portrait",
        "600+ professionally edited images",
        "Highlights within 5–7 days",
      ],
      image: imageRef(signatureImage, "Signature wedding portrait"),
      cta: cta(
        "Enquire about Signature",
        whatsappUrl(
          "Hello OLUWORLD, I would like to enquire about Signature for my wedding.",
        ),
      ),
    },
    {
      _type: "priceCollection",
      _key: "royal-legacy",
      label: "Wedding photography",
      name: "The Royal Legacy Collection",
      priceNgn: "₦4,500,000",
      priceUsd: "US$3,290",
      note: "Photography only · Excludes 7.5% VAT and out-of-station logistics",
      features: [
        "Up to 16 hours of wedding coverage",
        "4 professional photographers",
        "Dedicated coverage for both families",
        "Private online gallery",
        "Pre-wedding: 3 outfits, 3 hours, 25 images",
        "Luxury folio box with 10 matte prints",
        "2 luxury 12 × 12 wedding albums",
        "2 framed wall portraits",
        "Highlights within 3–5 days",
        "Lifetime 5% discount on future photography sessions",
        "800+ professionally edited images",
        "Priority gallery delivery",
      ],
      image: imageRef(royalImage, "Royal Legacy wedding portrait"),
      cta: cta(
        "Enquire about Royal Legacy",
        whatsappUrl(
          "Hello OLUWORLD, I would like to enquire about Royal Legacy for my wedding.",
        ),
      ),
    },
  ],
  motionEyebrow: "Motion & memory",
  motionHeading: "Let your story move.",
  motionItems: [
    {
      _type: "priceDetail",
      _key: "cinematic-highlight",
      title: "Cinematic Highlight",
      description:
        "3–5 minute cinematic highlight film, selected key moments and digital delivery. By quotation.",
    },
    {
      _type: "priceDetail",
      _key: "full-cinematography",
      title: "Full Cinematography",
      description:
        "Documentary-style coverage, edited full-length wedding film and digital delivery. By quotation.",
    },
  ],
  motionNote:
    "Drone aerial coverage by quotation, subject to safe flight conditions, permissions and operator availability.",
  motionCta: cta(
    "Enquire about cinematography",
    whatsappUrl(
      "Hello OLUWORLD, I would like to enquire about cinematography for my wedding.",
    ),
  ),
  enhancementsEyebrow: "Personalize your collection",
  enhancementsHeading: "Make it uniquely yours.",
  enhancements: [
    {
      _type: "priceRow",
      _key: "additional-wedding-day",
      service: "Additional wedding day",
      priceNgn: "₦1,500,000",
      priceUsd: "US$1,095",
    },
    {
      _type: "priceRow",
      _key: "additional-coverage-hour",
      service: "Additional coverage hour",
      priceNgn: "₦100,000",
      priceUsd: "US$75",
    },
    {
      _type: "priceRow",
      _key: "additional-photographer",
      service: "Additional photographer",
      priceNgn: "₦200,000",
      priceUsd: "US$145",
    },
    {
      _type: "priceRow",
      _key: "pre-wedding-session",
      service: "Pre-wedding session per outfit",
      priceNgn: "₦250,000",
      priceUsd: "US$185",
    },
    {
      _type: "priceRow",
      _key: "additional-pre-wedding-image",
      service: "Additional pre-wedding image",
      priceNgn: "₦20,000",
      priceUsd: "US$15",
    },
    {
      _type: "priceRow",
      _key: "express-gallery-delivery",
      service: "Express gallery delivery",
      priceNgn: "₦350,000",
      priceUsd: "US$255",
    },
    {
      _type: "priceRow",
      _key: "exclusive-wedding-portrait-session",
      service: "Exclusive wedding portrait session",
      priceNgn: "₦750,000",
      priceUsd: "US$550",
    },
    {
      _type: "priceRow",
      _key: "backdrop-setup",
      service: "Backdrop setup",
      priceNgn: "₦200,000",
      priceUsd: "US$145",
    },
    {
      _type: "priceRow",
      _key: "non-publication-fee",
      service: "Non-publication fee",
      priceNgn: "₦500,000",
      priceUsd: "US$365",
    },
    {
      _type: "priceRow",
      _key: "civil-wedding",
      service: "Civil wedding",
      priceNgn: "₦500,000",
      priceUsd: "US$365",
    },
    {
      _type: "priceRow",
      _key: "civil-wedding-with-luncheon",
      service: "Civil wedding with luncheon",
      priceNgn: "₦800,000",
      priceUsd: "US$585",
    },
    {
      _type: "priceRow",
      _key: "introduction-ceremony",
      service: "Introduction ceremony",
      priceNgn: "₦650,000",
      priceUsd: "US$475",
    },
  ],
  printsHeading: "Memories you can hold.",
  prints: [
    {
      _type: "priceRow",
      _key: "wedding-album",
      service: "12 × 12 wedding album",
      priceNgn: "₦300,000",
      priceUsd: "US$220",
    },
    {
      _type: "priceRow",
      _key: "wall-print-16x20",
      service: "16 × 20 mounted wall print",
      priceNgn: "₦150,000",
      priceUsd: "US$110",
    },
    {
      _type: "priceRow",
      _key: "wall-print-24x36",
      service: "24 × 36 mounted wall print",
      priceNgn: "₦250,000",
      priceUsd: "US$185",
    },
    {
      _type: "priceRow",
      _key: "folio-box",
      service: "8 × 10 luxury folio box",
      priceNgn: "₦250,000",
      priceUsd: "US$185",
    },
  ],
  enhancementsNote:
    "Rates exclude VAT. Print specifications and album designs are approved before production. Additional logistics and bespoke requirements are quoted separately.",
  galleryHeading: "Moments that stay with us.",
  galleryImages: galleryAssets.map((asset, index) =>
    imageRef(asset, "Selected OLUWORLD wedding photograph", `gallery-${index + 1}`),
  ),
  termsEyebrow: "Reserve your date",
  termsHeading: "A simple, transparent process.",
  bookingProcess:
    "Enquire with your date, venue and preferred collection. We consult with you, issue a personalized quotation and confirm your booking after a signed agreement and 50% initial payment.",
  bookingTerms:
    "Outstanding fees and confirmed travel expenses are due 14 days before the event unless agreed in writing. Quotations are valid for 14 days; payment is in naira or agreed US dollar equivalent. Out-of-station transport, flights and suitable crew accommodation are quoted separately. Changes, cancellations and rescheduling are governed by the signed agreement. Publication permission and confidentiality are agreed separately; RAW files are excluded unless agreed. Applicable VAT and withholding treatment appear on the final invoice.",
  deliveryHeading: "When your memories arrive.",
  deliveryRows: [
    {
      _type: "priceDetail",
      _key: "royal-legacy-sneak-peek",
      title: "Royal Legacy sneak peek",
      description: "3–5 days",
    },
    {
      _type: "priceDetail",
      _key: "pre-wedding-gallery",
      title: "Pre-wedding gallery",
      description: "7–14 days",
    },
    {
      _type: "priceDetail",
      _key: "full-wedding-gallery",
      title: "Full wedding gallery",
      description: "4–6 weeks",
    },
    {
      _type: "priceDetail",
      _key: "priority-full-gallery",
      title: "Priority full-gallery delivery",
      description: "2–3 weeks",
    },
    {
      _type: "priceDetail",
      _key: "cinematic-highlight-delivery",
      title: "Cinematic highlight",
      description: "2–3 weeks",
    },
    {
      _type: "priceDetail",
      _key: "full-documentary-film",
      title: "Full documentary film",
      description: "4–8 weeks",
    },
    {
      _type: "priceDetail",
      _key: "album-prints",
      title: "Album / prints",
      description: "2–3 weeks after design approval",
    },
  ],
  deliveryNote:
    "All delivery targets require confirmation and depend on agreed scope and editing capacity.",
  faqHeading: "Frequently asked questions",
  faqs: [
    {
      _type: "faqItem",
      _key: "travel",
      question: "Do you travel for weddings?",
      answer:
        "Yes. Destination bookings are quoted with transport, crew accommodation and logistics.",
    },
    {
      _type: "faqItem",
      _key: "customize",
      question: "Can I customize a collection?",
      answer: "Yes. We tailor coverage, films, albums and additional services.",
    },
    {
      _type: "faqItem",
      _key: "raw-photographs",
      question: "Will I receive RAW photographs?",
      answer: "No, unless separately agreed.",
    },
    {
      _type: "faqItem",
      _key: "privacy",
      question: "Can our wedding remain private?",
      answer:
        "Yes. Discuss publication preferences before booking is finalized.",
    },
  ],
  finalEyebrow: "Let’s create something timeless",
  finalHeading: "Your story begins here.",
  finalCta: cta(
    "Enquire about a wedding consultation",
    whatsappUrl(
      "Hello OLUWORLD, I would like to enquire about a wedding consultation for my wedding.",
    ),
  ),
  contactLinks: [
    cta(
      "oluworldphotography@gmail.com",
      "mailto:oluworldphotography@gmail.com",
      "email",
    ),
    cta(
      "WhatsApp: +234 812 049 4445",
      "https://wa.me/2348120494445",
      "whatsapp",
    ),
    cta("Alternative: 08059242649", "tel:+2348059242649", "phone"),
    cta(
      "@oluworldphotography",
      "https://instagram.com/oluworldphotography",
      "instagram",
    ),
  ],
  currencyNote:
    "USD equivalents indicative at NGN 1,368.25 per US$1 (11 December 2026). Invoice rate confirmed when quoting.",
  seo: {
    _type: "seo",
    title: "2027 Wedding Investment | OLUWORLD Photography",
    description:
      "The art of timeless storytelling. Refined editorial portraiture and honest documentary storytelling, celebrating emotion, heritage and connection.",
    image: imageRef(heroImage, "OLUWORLD wedding portrait"),
  },
};

await client.createOrReplace(doc);

const draftId = `drafts.${doc._id}`;
const existingDraft = await client.getDocument(draftId);
if (existingDraft) {
  await client.createOrReplace({ ...doc, _id: draftId });
  console.log("Updated draft copy too");
}

console.log("Price package page seeded");
